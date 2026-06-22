import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from "@nestjs/common";
import { PrismaService } from "../../database/prisma.service";
import { MidtransProvider } from "./providers/midtrans.provider";
import { XenditProvider } from "./providers/xendit.provider";
import { PaddleProvider } from "./providers/paddle.provider";
import { LemonSqueezyProvider } from "./providers/lemonsqueezy.provider";
import { InvoiceNumberGeneratorService } from "./invoice-number-generator.service";
import { SubscriptionStatus, InvoiceStatus, PaymentStatus } from "@prisma/client";

@Injectable()
export class PaymentService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly midtransProvider: MidtransProvider,
    private readonly xenditProvider: XenditProvider,
    private readonly paddleProvider: PaddleProvider,
    private readonly lemonSqueezyProvider: LemonSqueezyProvider,
    private readonly invoiceNumberGeneratorService: InvoiceNumberGeneratorService
  ) {}

  // Resolve user country and currency pricing constraints
  private getPricingInfo(userCountry: string, priceUsd: number, priceIdr: number) {
    const isIndonesia = userCountry.toUpperCase() === "ID" || userCountry.toUpperCase() === "INDONESIA";
    return {
      currency: isIndonesia ? "IDR" : "USD",
      amount: isIndonesia ? priceIdr : priceUsd,
      gateways: isIndonesia ? ["Midtrans", "Xendit"] : ["Paddle", "Lemon Squeezy"],
    };
  }

  async getPlans(userId?: string, selectedCountry?: string) {
    const plans = await this.prisma.plan.findMany({ orderBy: { priceUsd: "asc" } });

    // Determine target country
    let country = selectedCountry || "US";
    if (userId) {
      const user = await this.prisma.user.findUnique({ where: { id: userId } });
      if (user?.country) {
        country = user.country;
      }
    }

    return plans.map((p) => {
      const pricing = this.getPricingInfo(country, Number(p.priceUsd), Number(p.priceIdr));
      return {
        id: p.id,
        name: p.name,
        currency: pricing.currency,
        price: pricing.amount,
        accountsQuota: p.accountsQuota,
        storageQuotaBytes: p.storageQuotaBytes.toString(),
        features: p.features,
        gateways: pricing.gateways,
        aiAccess: p.name === "FREE" ? "LIMITED" : p.name === "CREATOR" ? "STANDARD" : p.name === "PRO" ? "ADVANCED" : "UNLIMITED",
      };
    });
  }

  async getCurrentSubscription(userId: string) {
    let sub = await this.prisma.subscription.findFirst({
      where: { userId },
      include: { plan: true },
      orderBy: { createdAt: "desc" },
    });

    if (!sub) {
      // Lazy initialize a Trial / Active FREE plan subscription if none exists
      const freePlan = await this.prisma.plan.findFirst({ where: { name: "FREE" } });
      if (!freePlan) {
        throw new NotFoundException("FREE plan database records not found. Seed the database first.");
      }

      sub = await this.prisma.subscription.create({
        data: {
          userId,
          planId: freePlan.id,
          status: SubscriptionStatus.ACTIVE,
          startedAt: new Date(),
          expiresAt: new Date(Date.now() + 100 * 365 * 24 * 60 * 60 * 1000), // basically forever for free plan
          trialEndsAt: null,
          graceEndsAt: null,
          cancelAtPeriodEnd: false,
        },
        include: { plan: true },
      });
    }

    // Lazy correction of trial / active / grace expiration statuses
    const correctedSub = await this.validateAndCorrectSubscriptionStatus(sub);
    return correctedSub;
  }

  private async validateAndCorrectSubscriptionStatus(sub: any) {
    const now = new Date();
    let updatedStatus = sub.status;
    let graceEndsAt = sub.graceEndsAt;

    if (sub.status === SubscriptionStatus.TRIAL && sub.trialEndsAt && now > sub.trialEndsAt) {
      // Check if there is a paid invoice to activate
      const paidInvoice = await this.prisma.invoice.findFirst({
        where: { subscriptionId: sub.id, status: InvoiceStatus.PAID },
      });
      if (paidInvoice) {
        updatedStatus = SubscriptionStatus.ACTIVE;
      } else {
        updatedStatus = SubscriptionStatus.GRACE_PERIOD;
        graceEndsAt = new Date(sub.trialEndsAt.getTime() + 3 * 24 * 60 * 60 * 1000);
      }
    } else if (sub.status === SubscriptionStatus.GRACE_PERIOD && sub.graceEndsAt && now > sub.graceEndsAt) {
      updatedStatus = SubscriptionStatus.EXPIRED;
    } else if (sub.status === SubscriptionStatus.ACTIVE && now > sub.expiresAt) {
      // Check if pending downgrade is waiting to be processed
      if (sub.pendingPlanId) {
        const nextSub = await this.prisma.subscription.update({
          where: { id: sub.id },
          data: {
            planId: sub.pendingPlanId,
            pendingPlanId: null,
            startedAt: now,
            expiresAt: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000),
            status: SubscriptionStatus.ACTIVE,
          },
          include: { plan: true },
        });

        // Update the main user record plan
        await this.prisma.user.update({
          where: { id: sub.userId },
          data: { planId: sub.pendingPlanId },
        });
        return nextSub;
      }

      // Check if cancelAtPeriodEnd is true
      if (sub.cancelAtPeriodEnd) {
        updatedStatus = SubscriptionStatus.CANCELLED;
      } else {
        // Attempt auto-renew or mark as GRACE_PERIOD
        updatedStatus = SubscriptionStatus.GRACE_PERIOD;
        graceEndsAt = new Date(sub.expiresAt.getTime() + 3 * 24 * 60 * 60 * 1000);
      }
    }

    if (updatedStatus !== sub.status || graceEndsAt !== sub.graceEndsAt) {
      const updated = await this.prisma.subscription.update({
        where: { id: sub.id },
        data: { status: updatedStatus, graceEndsAt },
        include: { plan: true },
      });
      return updated;
    }

    return sub;
  }

  async checkout(userId: string, planId: string, gateway: string, selectedCountry?: string, correlationId?: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException("User not found");
    }

    const plan = await this.prisma.plan.findUnique({ where: { id: planId } });
    if (!plan) {
      throw new NotFoundException("Selected plan not found");
    }

    const corrId = correlationId || `corr_checkout_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

    // 1. Verify country locking rules
    let finalCountry = user.country;
    if (user.countryLockedAt) {
      if (selectedCountry && selectedCountry.toUpperCase() !== user.country.toUpperCase()) {
        throw new ForbiddenException(`Your billing country is locked to ${user.country} due to previous payments.`);
      }
    } else if (selectedCountry) {
      finalCountry = selectedCountry;
      await this.prisma.user.update({
        where: { id: userId },
        data: { country: selectedCountry },
      });
    }

    // 2. Validate Gateway by country currency
    const isIndonesia = finalCountry.toUpperCase() === "ID" || finalCountry.toUpperCase() === "INDONESIA";
    const allowedGateways = isIndonesia ? ["Midtrans", "Xendit"] : ["Paddle", "Lemon Squeezy"];
    if (!allowedGateways.map(g => g.toLowerCase()).includes(gateway.toLowerCase())) {
      throw new BadRequestException(`Gateway ${gateway} is not supported for country ${finalCountry}. Use one of: ${allowedGateways.join(", ")}`);
    }

    const pricing = this.getPricingInfo(finalCountry, Number(plan.priceUsd), Number(plan.priceIdr));

    // 3. Create or update subscription
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    const trialEndsAt = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000); // 7-day trial

    let sub = await this.prisma.subscription.findFirst({ where: { userId } });
    const oldStatus = sub ? sub.status.toString() : null;

    if (sub) {
      sub = await this.prisma.subscription.update({
        where: { id: sub.id },
        data: {
          planId,
          status: SubscriptionStatus.TRIAL,
          startedAt: now,
          expiresAt,
          trialEndsAt,
          graceEndsAt: null,
          cancelAtPeriodEnd: false,
          pendingPlanId: null,
        },
      });
    } else {
      sub = await this.prisma.subscription.create({
        data: {
          userId,
          planId,
          status: SubscriptionStatus.TRIAL,
          startedAt: now,
          expiresAt,
          trialEndsAt,
          graceEndsAt: null,
          cancelAtPeriodEnd: false,
        },
      });
    }

    // Write SubscriptionEvent ledger
    await this.prisma.subscriptionEvent.create({
      data: {
        subscriptionId: sub.id,
        eventType: "TRIAL_STARTED",
        oldStatus,
        newStatus: "TRIAL",
        payload: { correlationId: corrId, planId, finalCountry, gateway },
      },
    });

    // 4. Plan feature snapshot for audit/invoice
    const snapshot = await this.prisma.planFeatureSnapshot.create({
      data: {
        subscriptionId: sub.id,
        planCode: plan.name,
        currency: pricing.currency,
        price: pricing.amount,
        maxStorage: plan.storageQuotaBytes,
        maxAccounts: plan.accountsQuota,
        monthlyPosts: plan.name === "FREE" ? 50 : plan.name === "CREATOR" ? 500 : plan.name === "PRO" ? 2000 : 999999,
        features: plan.features,
      },
    });

    // 5. Generate Invoice Number with InvoiceNumberGeneratorService
    const invoiceNumber = await this.invoiceNumberGeneratorService.generateInvoiceNumber(finalCountry);
    const subtotal = pricing.amount;
    const tax = Number((subtotal * 0.11).toFixed(2)); // 11% tax representation
    const total = subtotal + tax;

    const invoice = await this.prisma.invoice.create({
      data: {
        userId,
        subscriptionId: sub.id,
        snapshotId: snapshot.id,
        currency: pricing.currency,
        subtotal,
        tax,
        discount: 0,
        total,
        status: InvoiceStatus.PENDING,
        invoiceNumber,
      },
    });

    // 6. Create base Payment record
    const payment = await this.prisma.payment.create({
      data: {
        userId,
        invoiceId: invoice.id,
        gateway,
        amount: total,
        currency: pricing.currency,
        status: PaymentStatus.PENDING,
      },
    });

    // 7. Get Provider and checkout link
    let provider;
    const gatewayLower = gateway.toLowerCase();
    if (gatewayLower === "midtrans") provider = this.midtransProvider;
    else if (gatewayLower === "xendit") provider = this.xenditProvider;
    else if (gatewayLower === "paddle") provider = this.paddleProvider;
    else if (gatewayLower === "lemonsqueezy") provider = this.lemonSqueezyProvider;
    else throw new BadRequestException("Unsupported payment provider");

    const session = await provider.createCheckoutSession({
      userId,
      planId,
      amount: total,
      currency: pricing.currency,
      invoiceId: invoice.id,
    });

    // Update payment with reference & transaction details
    const updatedPayment = await this.prisma.payment.update({
      where: { id: payment.id },
      data: {
        transactionId: session.transactionId,
        paymentReference: invoiceNumber,
      },
    });

    // Enrich: Log PaymentAttempt with correlationId
    await this.logPaymentAttempt({
      paymentId: updatedPayment.id,
      gateway,
      status: PaymentStatus.PENDING,
      requestPayload: { userId, planId, gateway, selectedCountry },
      responsePayload: session,
      correlationId: corrId,
    });

    return {
      checkoutUrl: session.checkoutUrl,
      subscriptionId: sub.id,
      invoiceId: invoice.id,
    };
  }

  async cancelSubscription(userId: string) {
    const sub = await this.prisma.subscription.findFirst({ where: { userId } });
    if (!sub) {
      throw new NotFoundException("No active subscription found to cancel");
    }

    const updatedSub = await this.prisma.subscription.update({
      where: { id: sub.id },
      data: { cancelAtPeriodEnd: true },
    });

    // Log to SubscriptionEvent
    await this.prisma.subscriptionEvent.create({
      data: {
        subscriptionId: sub.id,
        eventType: "CANCELLED",
        oldStatus: sub.status.toString(),
        newStatus: sub.status.toString(),
        payload: { reason: "User requested cancellation" },
      },
    });

    return updatedSub;
  }

  async upgradeSubscription(userId: string, planId: string, gateway: string, correlationId?: string) {
    // Immediate activation for upgrades
    const plan = await this.prisma.plan.findUnique({ where: { id: planId } });
    if (!plan) throw new NotFoundException("Plan not found");

    const sub = await this.prisma.subscription.findFirst({ where: { userId } });
    if (!sub) throw new NotFoundException("No subscription found");

    const corrId = correlationId || `corr_upgrade_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    const pricing = this.getPricingInfo(user?.country || "US", Number(plan.priceUsd), Number(plan.priceIdr));

    // Update Subscription status to ACTIVE immediately
    const updatedSub = await this.prisma.subscription.update({
      where: { id: sub.id },
      data: {
        planId,
        status: SubscriptionStatus.ACTIVE,
        startedAt: new Date(),
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        trialEndsAt: null,
        graceEndsAt: null,
        pendingPlanId: null,
        lastTransitionAt: new Date(),
        lastTransitionType: "TRIAL_TO_ACTIVE",
      },
      include: { plan: true },
    });

    // Lock country after successful payment if not already locked
    const now = new Date();
    await this.prisma.user.update({
      where: { id: userId },
      data: {
        planId,
        countryLockedAt: user?.countryLockedAt ? undefined : now,
      },
    });

    // Log Upgrade to Event Ledger
    await this.prisma.subscriptionEvent.create({
      data: {
        subscriptionId: sub.id,
        eventType: "UPGRADE",
        oldStatus: sub.status.toString(),
        newStatus: "ACTIVE",
        payload: { correlationId: corrId, planId, planCode: plan.name },
      },
    });

    // Generate Plan feature snapshot
    const snapshot = await this.prisma.planFeatureSnapshot.create({
      data: {
        subscriptionId: sub.id,
        planCode: plan.name,
        currency: pricing.currency,
        price: pricing.amount,
        maxStorage: plan.storageQuotaBytes,
        maxAccounts: plan.accountsQuota,
        monthlyPosts: plan.name === "FREE" ? 50 : plan.name === "CREATOR" ? 500 : plan.name === "PRO" ? 2000 : 999999,
        features: plan.features,
      },
    });

    // Generate Sequential Invoice
    const invoiceNumber = await this.invoiceNumberGeneratorService.generateInvoiceNumber(user?.country || "US");
    const total = pricing.amount;

    const invoice = await this.prisma.invoice.create({
      data: {
        userId,
        subscriptionId: sub.id,
        snapshotId: snapshot.id,
        currency: pricing.currency,
        subtotal: total,
        tax: 0,
        discount: 0,
        total,
        status: InvoiceStatus.PAID,
        invoiceNumber,
        paidAt: new Date(),
      },
    });

    const payment = await this.prisma.payment.create({
      data: {
        userId,
        invoiceId: invoice.id,
        gateway,
        amount: total,
        currency: pricing.currency,
        status: PaymentStatus.SUCCESS,
        paidAt: new Date(),
        transactionId: `tx-upg-${Date.now()}`,
      },
    });

    // Log attempt for upgrades
    await this.logPaymentAttempt({
      paymentId: payment.id,
      gateway,
      status: PaymentStatus.SUCCESS,
      requestPayload: { userId, planId, gateway },
      responsePayload: { status: "success", description: "Immediate upgrade complete" },
      correlationId: corrId,
    });

    return updatedSub;
  }

  async downgradeSubscription(userId: string, planId: string) {
    // Applied next billing cycle: sets pendingPlanId
    const plan = await this.prisma.plan.findUnique({ where: { id: planId } });
    if (!plan) throw new NotFoundException("Plan not found");

    const sub = await this.prisma.subscription.findFirst({ where: { userId } });
    if (!sub) throw new NotFoundException("No active subscription found to downgrade");

    const updatedSub = await this.prisma.subscription.update({
      where: { id: sub.id },
      data: {
        pendingPlanId: planId,
      },
      include: { plan: true },
    });

    // Log to Event ledger
    await this.prisma.subscriptionEvent.create({
      data: {
        subscriptionId: sub.id,
        eventType: "DOWNGRADE",
        oldStatus: sub.status.toString(),
        newStatus: sub.status.toString(),
        payload: { pendingPlanId: planId, planCode: plan.name },
      },
    });

    return updatedSub;
  }

  async getInvoices(userId: string) {
    return this.prisma.invoice.findMany({
      where: { userId },
      include: { snapshot: true },
      orderBy: { issuedAt: "desc" },
    });
  }

  async getInvoiceById(userId: string, invoiceId: string) {
    const invoice = await this.prisma.invoice.findFirst({
      where: { id: invoiceId, userId },
      include: {
        subscription: { include: { plan: true } },
        snapshot: true,
      },
    });
    if (!invoice) throw new NotFoundException("Invoice not found");
    return invoice;
  }

  async getPaymentHistory(userId: string) {
    return this.prisma.payment.findMany({
      where: { userId },
      include: { paymentAttempts: true },
      orderBy: { paidAt: "desc" },
    });
  }

  async handleWebhook(payload: any) {
    // Process mock webhook updates
    const invoiceId = payload.invoiceId || payload.data?.invoiceId;
    const status = payload.status || payload.data?.status; // "SUCCESS" or "FAILED"
    const corrId = payload.correlationId || payload.data?.correlationId || `corr_webhook_${Date.now()}`;

    if (!invoiceId) {
      throw new BadRequestException("Webhook payload missing invoiceId identifier");
    }

    const invoice = await this.prisma.invoice.findUnique({
      where: { id: invoiceId },
      include: { subscription: true },
    });

    if (!invoice) {
      throw new NotFoundException(`Invoice ${invoiceId} not found`);
    }

    const payment = await this.prisma.payment.findFirst({
      where: { invoiceId },
    });

    if (!payment) {
      throw new NotFoundException(`Payment record for invoice ${invoiceId} not found`);
    }

    const now = new Date();

    if (status === "SUCCESS") {
      await this.prisma.invoice.update({
        where: { id: invoiceId },
        data: { status: InvoiceStatus.PAID, paidAt: now },
      });

      await this.prisma.payment.update({
        where: { id: payment.id },
        data: { status: PaymentStatus.SUCCESS, paidAt: now },
      });

      // Update subscription status to ACTIVE and grant access
      const oldSubStatus = invoice.subscription.status;
      const isTrial = oldSubStatus === SubscriptionStatus.TRIAL;

      await this.prisma.subscription.update({
        where: { id: invoice.subscriptionId },
        data: {
          status: SubscriptionStatus.ACTIVE,
          expiresAt: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000),
          graceEndsAt: null,
          lastTransitionAt: isTrial ? now : undefined,
          lastTransitionType: isTrial ? "TRIAL_TO_ACTIVE" : undefined,
        },
      });

      // Lock user's country if not locked
      const user = await this.prisma.user.findUnique({ where: { id: invoice.userId } });
      await this.prisma.user.update({
        where: { id: invoice.userId },
        data: {
          planId: invoice.subscription.planId,
          countryLockedAt: user?.countryLockedAt ? undefined : now,
        },
      });

      // Log subscription success event
      await this.prisma.subscriptionEvent.create({
        data: {
          subscriptionId: invoice.subscriptionId,
          eventType: "PAYMENT_SUCCESS",
          oldStatus: oldSubStatus.toString(),
          newStatus: "ACTIVE",
          payload: { correlationId: corrId, invoiceId },
        },
      });

      // Log success payment attempt
      await this.logPaymentAttempt({
        paymentId: payment.id,
        gateway: payment.gateway,
        status: PaymentStatus.SUCCESS,
        requestPayload: payload,
        responsePayload: { status: "success", msg: "Mock Webhook Succeeded" },
        correlationId: corrId,
      });
    } else {
      await this.prisma.invoice.update({
        where: { id: invoiceId },
        data: { status: InvoiceStatus.FAILED },
      });

      await this.prisma.payment.update({
        where: { id: payment.id },
        data: { status: PaymentStatus.FAILED },
      });

      // Log failed payment attempt
      await this.logPaymentAttempt({
        paymentId: payment.id,
        gateway: payment.gateway,
        status: PaymentStatus.FAILED,
        requestPayload: payload,
        responsePayload: { status: "failed", msg: "Mock Webhook Failed" },
        errorMessage: "Payment processor rejected transaction",
        correlationId: corrId,
      });
    }

    return { status: "PROCESSED" };
  }

  // Superadmin dashboard analytical metrics
  async getSuperadminMetrics() {
    // Generate high-fidelity analytical aggregates from database records
    const allSubs = await this.prisma.subscription.findMany({ include: { plan: true } });
    const allInvoices = await this.prisma.invoice.findMany({ where: { status: InvoiceStatus.PAID } });
    const allUsers = await this.prisma.user.findMany();

    const mrrTotal = allSubs.reduce((acc, curr) => {
      if (curr.status === SubscriptionStatus.ACTIVE) {
        return acc + Number(curr.plan.priceUsd);
      }
      return acc;
    }, 0);

    const activeCount = allSubs.filter((s) => s.status === SubscriptionStatus.ACTIVE).length;
    const trialCount = allSubs.filter((s) => s.status === SubscriptionStatus.TRIAL).length;
    const pastDueCount = allSubs.filter((s) => s.status === SubscriptionStatus.PAST_DUE || s.status === SubscriptionStatus.GRACE_PERIOD).length;

    // Segment revenue by country
    const countryRevenueMap: Record<string, number> = {};
    for (const inv of allInvoices) {
      const user = allUsers.find((u) => u.id === inv.userId);
      const country = user?.country || "US";
      countryRevenueMap[country] = (countryRevenueMap[country] || 0) + Number(inv.total);
    }

    // Segment revenue by plan
    const planRevenueMap: Record<string, number> = {};
    for (const inv of allInvoices) {
      const sub = allSubs.find((s) => s.id === inv.subscriptionId);
      const planName = sub?.plan?.name || "FREE";
      planRevenueMap[planName] = (planRevenueMap[planName] || 0) + Number(inv.total);
    }

    return {
      MRR: mrrTotal,
      ARR: mrrTotal * 12,
      activeSubscribers: activeCount,
      trialUsers: trialCount,
      pastDueUsers: pastDueCount,
      revenueByCountry: Object.entries(countryRevenueMap).map(([country, revenue]) => ({ country, revenue })),
      revenueByPlan: Object.entries(planRevenueMap).map(([plan, revenue]) => ({ plan, revenue })),
    };
  }

  // Helper method to create sequentially tracked payment attempts
  private async logPaymentAttempt(params: {
    paymentId: string;
    gateway: string;
    status: PaymentStatus;
    errorCode?: string;
    errorMessage?: string;
    requestPayload?: any;
    responsePayload?: any;
    correlationId?: string;
  }) {
    const attemptsCount = await this.prisma.paymentAttempt.count({
      where: { paymentId: params.paymentId },
    });

    return this.prisma.paymentAttempt.create({
      data: {
        paymentId: params.paymentId,
        gateway: params.gateway,
        attemptNumber: attemptsCount + 1,
        status: params.status,
        errorCode: params.errorCode || null,
        errorMessage: params.errorMessage || null,
        requestPayload: params.requestPayload || null,
        responsePayload: params.responsePayload || null,
        correlationId: params.correlationId || null,
      },
    });
  }
}
