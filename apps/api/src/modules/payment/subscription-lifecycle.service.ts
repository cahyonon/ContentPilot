import { Injectable, Logger, OnModuleInit, OnModuleDestroy } from "@nestjs/common";
import { PrismaService } from "../../database/prisma.service";
import { QueueService } from "../queue/queue.service";
import { SubscriptionStatus, QueueType } from "@prisma/client";

@Injectable()
export class SubscriptionLifecycleService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(SubscriptionLifecycleService.name);
  private scanInterval: NodeJS.Timeout | null = null;

  constructor(
    private readonly prisma: PrismaService,
    private readonly queueService: QueueService
  ) {}

  onModuleInit() {
    this.logger.log("Starting Subscription Lifecycle scan scheduler...");
    // Execute a scan shortly after bootstrap
    setTimeout(() => {
      this.scanAndEnqueueTransitions().catch((err) => {
        this.logger.error("Initial startup subscription scan failed: " + err.message);
      });
    }, 5000);

    // Schedule scan to execute hourly
    this.scanInterval = setInterval(() => {
      this.scanAndEnqueueTransitions().catch((err) => {
        this.logger.error("Periodic subscription scan failed: " + err.message);
      });
    }, 60 * 60 * 1000);
  }

  onModuleDestroy() {
    if (this.scanInterval) {
      clearInterval(this.scanInterval);
      this.scanInterval = null;
    }
  }

  /**
   * Scans for subscriptions that have expired trial, grace, or period bounds,
   * and enqueues SUBSCRIPTION_TRANSITION jobs.
   */
  async scanAndEnqueueTransitions() {
    this.logger.log("Scanning subscriptions for lifecycle transitions...");
    const now = new Date();

    // 1. TRIAL -> GRACE
    const trialExpired = await this.prisma.subscription.findMany({
      where: {
        status: SubscriptionStatus.TRIAL,
        trialEndsAt: { lt: now },
      },
    });
    for (const sub of trialExpired) {
      const key = `sub-transition-trial-grace-${sub.id}-${this.getUnixTime(sub.trialEndsAt)}`;
      const correlationId = `corr_trial_grace_${sub.id}_${Date.now()}`;
      await this.enqueueJob(sub.userId, sub.id, "TRIAL_TO_GRACE", key, correlationId);
    }

    // 2. GRACE_PERIOD -> EXPIRED
    const graceExpired = await this.prisma.subscription.findMany({
      where: {
        status: SubscriptionStatus.GRACE_PERIOD,
        graceEndsAt: { lt: now },
      },
    });
    for (const sub of graceExpired) {
      const key = `sub-transition-grace-expired-${sub.id}-${this.getUnixTime(sub.graceEndsAt)}`;
      const correlationId = `corr_grace_expired_${sub.id}_${Date.now()}`;
      await this.enqueueJob(sub.userId, sub.id, "GRACE_TO_EXPIRED", key, correlationId);
    }

    // 3. ACTIVE/CANCELLED period ended
    const activeOrCancelledExpired = await this.prisma.subscription.findMany({
      where: {
        status: { in: [SubscriptionStatus.ACTIVE, SubscriptionStatus.CANCELLED] },
        expiresAt: { lt: now },
      },
    });
    for (const sub of activeOrCancelledExpired) {
      const transitionType = sub.pendingPlanId
        ? "APPLY_DOWNGRADE"
        : sub.status === SubscriptionStatus.CANCELLED
        ? "CANCEL_TO_EXPIRED"
        : "RENEWAL_EXPIRED_TO_GRACE";
      const key = `sub-transition-expiry-${sub.id}-${this.getUnixTime(sub.expiresAt)}`;
      const correlationId = `corr_expiry_${sub.id}_${Date.now()}`;
      await this.enqueueJob(sub.userId, sub.id, transitionType, key, correlationId);
    }
  }

  private getUnixTime(date: Date | null): string {
    return date ? String(Math.floor(date.getTime() / 1000)) : "0";
  }

  private async enqueueJob(
    userId: string,
    subscriptionId: string,
    transition: string,
    idempotencyKey: string,
    correlationId: string
  ) {
    try {
      await this.queueService.createJob(
        userId,
        QueueType.SUBSCRIPTION_TRANSITION,
        new Date(),
        { subscriptionId, transition, correlationId },
        idempotencyKey
      );
      this.logger.log(`Enqueued subscription transition job: ${transition} for sub ${subscriptionId} (Corr: ${correlationId})`);
    } catch (err: any) {
      this.logger.error(`Failed to enqueue subscription transition job: ${err.message}`);
    }
  }

  /**
   * Processes the SUBSCRIPTION_TRANSITION job enqueued in the background queue.
   */
  async processTransitionJob(payload: { subscriptionId: string; transition: string; correlationId?: string }) {
    const { subscriptionId, transition, correlationId } = payload;
    const corrId = correlationId || `corr_lifecycle_${Date.now()}`;
    this.logger.log(`Processing subscription transition: ${transition} for subscription ${subscriptionId} (Corr: ${corrId})`);

    const sub = await this.prisma.subscription.findUnique({
      where: { id: subscriptionId },
      include: { plan: true },
    });

    if (!sub) {
      throw new Error(`Subscription ${subscriptionId} not found`);
    }

    const now = new Date();

    // 1. TRIAL -> GRACE
    if (transition === "TRIAL_TO_GRACE") {
      // Idempotency: Skip if not TRIAL
      if (sub.status !== SubscriptionStatus.TRIAL) {
        this.logger.warn(`Subscription ${subscriptionId} is not in TRIAL state. Skipping TRIAL_TO_GRACE transition.`);
        return;
      }

      await this.prisma.$transaction(async (tx) => {
        await tx.subscription.update({
          where: { id: sub.id },
          data: {
            status: SubscriptionStatus.GRACE_PERIOD,
            graceEndsAt: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000), // 3 days grace
            lastTransitionAt: now,
            lastTransitionType: "TRIAL_TO_GRACE",
          },
        });

        // Insert SubscriptionEvent ledger
        await tx.subscriptionEvent.create({
          data: {
            subscriptionId: sub.id,
            eventType: "GRACE_STARTED",
            oldStatus: "TRIAL",
            newStatus: "GRACE_PERIOD",
            payload: { correlationId: corrId, reason: "Trial expired" },
          },
        });
      });
      this.logger.log(`Subscription ${sub.id} transitioned TRIAL -> GRACE_PERIOD`);
    }

    // 2. GRACE -> EXPIRED
    else if (transition === "GRACE_TO_EXPIRED") {
      // Idempotency: Skip if not GRACE_PERIOD
      if (sub.status !== SubscriptionStatus.GRACE_PERIOD) {
        this.logger.warn(`Subscription ${subscriptionId} is not in GRACE_PERIOD state. Skipping GRACE_TO_EXPIRED transition.`);
        return;
      }

      const freePlan = await this.prisma.plan.findUnique({ where: { name: "FREE" } });
      const freePlanId = freePlan?.id || "00000000-0000-0000-0000-000000000001";

      await this.prisma.$transaction(async (tx) => {
        await tx.subscription.update({
          where: { id: sub.id },
          data: {
            status: SubscriptionStatus.EXPIRED,
            planId: freePlanId,
            lastTransitionAt: now,
            lastTransitionType: "GRACE_TO_EXPIRED",
          },
        });

        await tx.user.update({
          where: { id: sub.userId },
          data: { planId: freePlanId },
        });

        // Insert SubscriptionEvent ledger
        await tx.subscriptionEvent.create({
          data: {
            subscriptionId: sub.id,
            eventType: "EXPIRED",
            oldStatus: "GRACE_PERIOD",
            newStatus: "EXPIRED",
            payload: { correlationId: corrId, reason: "Grace period expired" },
          },
        });
      });
      this.logger.log(`Subscription ${sub.id} transitioned GRACE_PERIOD -> EXPIRED. Downgraded user ${sub.userId} to FREE.`);
    }

    // 3. APPLY_DOWNGRADE
    else if (transition === "APPLY_DOWNGRADE") {
      // Idempotency: Skip if no pending plan id
      if (!sub.pendingPlanId) {
        this.logger.warn(`Subscription ${subscriptionId} has no pendingPlanId. Skipping APPLY_DOWNGRADE transition.`);
        return;
      }

      const newPlanId = sub.pendingPlanId;
      const nextCycleDate = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

      await this.prisma.$transaction(async (tx) => {
        await tx.subscription.update({
          where: { id: sub.id },
          data: {
            planId: newPlanId,
            pendingPlanId: null,
            status: SubscriptionStatus.ACTIVE,
            expiresAt: nextCycleDate,
            lastTransitionAt: now,
            lastTransitionType: "DOWNGRADE_TO_FREE",
          },
        });

        await tx.user.update({
          where: { id: sub.userId },
          data: { planId: newPlanId },
        });

        // Insert SubscriptionEvent ledger
        await tx.subscriptionEvent.create({
          data: {
            subscriptionId: sub.id,
            eventType: "DOWNGRADE",
            oldStatus: sub.status.toString(),
            newStatus: "ACTIVE",
            payload: { correlationId: corrId, targetPlanId: newPlanId },
          },
        });
      });
      this.logger.log(`Applied pending downgrade for subscription ${sub.id} to plan ${newPlanId}`);
    }

    // 4. CANCEL_TO_EXPIRED
    else if (transition === "CANCEL_TO_EXPIRED") {
      // Idempotency: Skip if not CANCELLED
      if (sub.status !== SubscriptionStatus.CANCELLED) {
        this.logger.warn(`Subscription ${subscriptionId} is not in CANCELLED state. Skipping CANCEL_TO_EXPIRED transition.`);
        return;
      }

      const freePlan = await this.prisma.plan.findUnique({ where: { name: "FREE" } });
      const freePlanId = freePlan?.id || "00000000-0000-0000-0000-000000000001";

      await this.prisma.$transaction(async (tx) => {
        await tx.subscription.update({
          where: { id: sub.id },
          data: {
            status: SubscriptionStatus.EXPIRED,
            planId: freePlanId,
            lastTransitionAt: now,
            lastTransitionType: "CANCELLED_TO_EXPIRED",
          },
        });

        await tx.user.update({
          where: { id: sub.userId },
          data: { planId: freePlanId },
        });

        // Insert SubscriptionEvent ledger
        await tx.subscriptionEvent.create({
          data: {
            subscriptionId: sub.id,
            eventType: "EXPIRED",
            oldStatus: "CANCELLED",
            newStatus: "EXPIRED",
            payload: { correlationId: corrId, reason: "Cancelled subscription ended" },
          },
        });
      });
      this.logger.log(`Subscription ${sub.id} expired after cancellation. Downgraded user ${sub.userId} to FREE.`);
    }

    // 5. RENEWAL_EXPIRED_TO_GRACE
    else if (transition === "RENEWAL_EXPIRED_TO_GRACE") {
      // Idempotency: Skip if not ACTIVE
      if (sub.status !== SubscriptionStatus.ACTIVE) {
        this.logger.warn(`Subscription ${subscriptionId} is not in ACTIVE state. Skipping RENEWAL_EXPIRED_TO_GRACE transition.`);
        return;
      }

      await this.prisma.$transaction(async (tx) => {
        await tx.subscription.update({
          where: { id: sub.id },
          data: {
            status: SubscriptionStatus.GRACE_PERIOD,
            graceEndsAt: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000), // 3 days grace
            lastTransitionAt: now,
            lastTransitionType: "RENEWAL_EXPIRED_TO_GRACE",
          },
        });

        // Insert SubscriptionEvent ledger
        await tx.subscriptionEvent.create({
          data: {
            subscriptionId: sub.id,
            eventType: "GRACE_STARTED",
            oldStatus: "ACTIVE",
            newStatus: "GRACE_PERIOD",
            payload: { correlationId: corrId, reason: "Billing cycle end without payment" },
          },
        });
      });
      this.logger.log(`Subscription ${sub.id} expired at cycle end without renewal payment -> GRACE_PERIOD`);
    }

    else {
      this.logger.warn(`Unknown transition action: ${transition}`);
    }
  }
}
