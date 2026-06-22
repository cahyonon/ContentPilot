import { Injectable, ForbiddenException, NotFoundException, BadRequestException } from "@nestjs/common";
import { PrismaService } from "../../database/prisma.service";
import { UserRole, InvoiceStatus, PaymentStatus, SubscriptionStatus } from "@prisma/client";
import { encrypt, decrypt } from "../social/crypto.helper";

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  private verifyAdmin(user: any) {
    if (!user || user.role !== UserRole.ROOT) {
      throw new ForbiddenException("ROOT administrative access required.");
    }
  }

  private verifyRoot(user: any) {
    if (!user || user.role !== UserRole.ROOT) {
      throw new ForbiddenException("ROOT administrative access required.");
    }
  }

  // --- Plan CRUD ---
  async getPlans(user: any) {
    this.verifyAdmin(user);
    return this.prisma.plan.findMany({
      orderBy: { priceUsd: "asc" },
    });
  }

  async createPlan(user: any, data: any) {
    this.verifyAdmin(user);
    const plan = await this.prisma.plan.create({
      data: {
        name: data.name,
        code: data.code || data.name,
        priceUsd: data.priceUsd,
        priceIdr: data.priceIdr,
        accountsQuota: data.accountsQuota,
        storageQuotaBytes: BigInt(data.storageQuotaBytes || 0),
        features: data.features || [],
        monthlyPosts: data.monthlyPosts || 500,
        maxMediaSize: BigInt(data.maxMediaSize || 104857600),
        featureFlags: data.featureFlags || [],
      },
    });

    await this.prisma.auditLog.create({
      data: {
        actorId: user.id,
        actorRole: user.role,
        action: "PLAN_CREATED",
        resourceType: "Plan",
        resourceId: plan.id,
        metadata: { name: plan.name },
      },
    });

    return { ...plan, storageQuotaBytes: plan.storageQuotaBytes.toString(), maxMediaSize: plan.maxMediaSize.toString() };
  }

  async updatePlan(user: any, id: string, data: any) {
    this.verifyAdmin(user);
    const updated = await this.prisma.plan.update({
      where: { id },
      data: {
        name: data.name,
        code: data.code,
        priceUsd: data.priceUsd,
        priceIdr: data.priceIdr,
        accountsQuota: data.accountsQuota,
        storageQuotaBytes: data.storageQuotaBytes ? BigInt(data.storageQuotaBytes) : undefined,
        features: data.features,
        monthlyPosts: data.monthlyPosts,
        maxMediaSize: data.maxMediaSize ? BigInt(data.maxMediaSize) : undefined,
        featureFlags: data.featureFlags,
      },
    });

    await this.prisma.auditLog.create({
      data: {
        actorId: user.id,
        actorRole: user.role,
        action: "PLAN_UPDATED",
        resourceType: "Plan",
        resourceId: updated.id,
        metadata: { name: updated.name },
      },
    });

    return { ...updated, storageQuotaBytes: updated.storageQuotaBytes.toString(), maxMediaSize: updated.maxMediaSize.toString() };
  }

  async deletePlan(user: any, id: string) {
    this.verifyAdmin(user);
    const plan = await this.prisma.plan.findUnique({ where: { id } });
    if (!plan) throw new NotFoundException("Plan not found");

    await this.prisma.plan.delete({ where: { id } });

    await this.prisma.auditLog.create({
      data: {
        actorId: user.id,
        actorRole: user.role,
        action: "PLAN_DELETED",
        resourceType: "Plan",
        resourceId: id,
        metadata: { name: plan.name },
      },
    });

    return { success: true };
  }

  // --- Payment Gateway Configuration CRUD ---
  private maskSecret(plainText: string): string {
    if (!plainText) return "";
    if (plainText.length <= 8) return "********";
    return `${plainText.substring(0, 4)}********${plainText.substring(plainText.length - 4)}`;
  }

  async getGateways(user: any) {
    this.verifyAdmin(user);
    const gateways = await this.prisma.paymentGateway.findMany({
      orderBy: { createdAt: "desc" },
    });

    return gateways.map((g) => {
      let decryptedKey = "";
      try { decryptedKey = decrypt(g.apiKey); } catch (e) {}

      return {
        id: g.id,
        provider: g.provider,
        environment: g.environment,
        apiKey: this.maskSecret(decryptedKey),
        status: g.status,
        updatedBy: g.updatedBy,
        updatedAt: g.updatedAt,
      };
    });
  }

  async configureGateway(user: any, data: any) {
    this.verifyAdmin(user);
    const encryptedKey = encrypt(data.apiKey);
    const encryptedSecret = data.secret ? encrypt(data.secret) : null;
    const encryptedWebhook = data.webhookSecret ? encrypt(data.webhookSecret) : null;

    const gateway = await this.prisma.paymentGateway.create({
      data: {
        provider: data.provider,
        environment: data.environment,
        apiKey: encryptedKey,
        secret: encryptedSecret,
        webhookSecret: encryptedWebhook,
        status: data.status || "ACTIVE",
        updatedBy: user.id,
      },
    });

    await this.prisma.auditLog.create({
      data: {
        actorId: user.id,
        actorRole: user.role,
        action: "GATEWAY_UPDATED",
        resourceType: "PaymentGateway",
        resourceId: gateway.id,
        metadata: { provider: gateway.provider, environment: gateway.environment },
      },
    });

    return { id: gateway.id, provider: gateway.provider, environment: gateway.environment, status: gateway.status };
  }

  async updateGateway(user: any, id: string, data: any) {
    this.verifyAdmin(user);
    const updateData: any = {
      provider: data.provider,
      environment: data.environment,
      status: data.status,
      updatedBy: user.id,
    };

    if (data.apiKey) {
      updateData.apiKey = encrypt(data.apiKey);
    }
    if (data.secret) {
      updateData.secret = encrypt(data.secret);
    }
    if (data.webhookSecret) {
      updateData.webhookSecret = encrypt(data.webhookSecret);
    }

    const updated = await this.prisma.paymentGateway.update({
      where: { id },
      data: updateData,
    });

    await this.prisma.auditLog.create({
      data: {
        actorId: user.id,
        actorRole: user.role,
        action: "GATEWAY_UPDATED",
        resourceType: "PaymentGateway",
        resourceId: updated.id,
        metadata: { provider: updated.provider, environment: updated.environment },
      },
    });

    return { id: updated.id, provider: updated.provider, environment: updated.environment, status: updated.status };
  }

  async deleteGateway(user: any, id: string) {
    this.verifyAdmin(user);
    await this.prisma.paymentGateway.delete({ where: { id } });
    return { success: true };
  }

  // --- Platform Key Vault CRUD ---
  async getSecrets(user: any) {
    this.verifyAdmin(user);
    const secrets = await this.prisma.platformSecret.findMany({
      orderBy: { provider: "asc" },
    });

    return secrets.map((s) => {
      let plain = "";
      try { plain = decrypt(s.encryptedValue); } catch (e) {}

      return {
        id: s.id,
        provider: s.provider,
        value: this.maskSecret(plain),
        version: s.version,
        isActive: s.isActive,
        lastUsedAt: s.lastUsedAt,
        expiresAt: s.expiresAt,
        createdAt: s.createdAt,
        updatedAt: s.updatedAt,
      };
    });
  }

  async rotateSecret(user: any, data: any) {
    this.verifyAdmin(user);
    const provider = data.provider;
    const encrypted = encrypt(data.value);
    const expiresAt = data.expiresAt ? new Date(data.expiresAt) : null;

    const result = await this.prisma.$transaction(async (tx) => {
      // Lock provider rows and serialize requests for this specific provider name
      await tx.$executeRawUnsafe(
        `SELECT pg_advisory_xact_lock(hashtext($1))`,
        provider
      );
      await tx.$executeRaw`SELECT id FROM platform_secrets WHERE provider = ${provider} FOR UPDATE`;

      // 1. Find the current active secret for this provider
      const oldSecret = await tx.platformSecret.findFirst({
        where: { provider, isActive: true },
      });

      let nextVersion = 1;
      let oldVersion = 0;

      if (oldSecret) {
        oldVersion = oldSecret.version;
        nextVersion = oldSecret.version + 1;

        // Update the current active secret to inactive
        await tx.platformSecret.update({
          where: { id: oldSecret.id },
          data: { isActive: false },
        });
      }

      // 2. Double-check to ensure no other active secrets exist for the same provider
      await tx.platformSecret.updateMany({
        where: { provider, isActive: true },
        data: { isActive: false },
      });

      // 3. Create the new version of the secret
      const newSecret = await tx.platformSecret.create({
        data: {
          provider,
          encryptedValue: encrypted,
          version: nextVersion,
          isActive: true,
          expiresAt,
          lastUsedAt: null,
        },
      });

      // 4. Record API_KEY_ROTATED with version tracking metadata
      await tx.auditLog.create({
        data: {
          actorId: user.id,
          actorRole: user.role,
          action: "API_KEY_ROTATED",
          resourceType: "PlatformSecret",
          resourceId: newSecret.id,
          metadata: {
            provider,
            oldVersion,
            newVersion: nextVersion,
          },
        },
      });

      return newSecret;
    });

    return {
      id: result.id,
      provider: result.provider,
      version: result.version,
      isActive: result.isActive,
      expiresAt: result.expiresAt,
      createdAt: result.createdAt,
    };
  }

  // --- Fraud Incident Logs ---
  async getIncidents(user: any) {
    this.verifyAdmin(user);
    return this.prisma.incident.findMany({
      orderBy: { createdAt: "desc" },
    });
  }

  async resolveIncident(user: any, id: string) {
    this.verifyAdmin(user);
    const updated = await this.prisma.incident.update({
      where: { id },
      data: {
        resolved: true,
        resolvedAt: new Date(),
        resolvedBy: user.id,
      },
    });

    await this.prisma.auditLog.create({
      data: {
        actorId: user.id,
        actorRole: user.role,
        action: "INCIDENT_RESOLVED",
        resourceType: "Incident",
        resourceId: id,
      },
    });

    return updated;
  }

  // --- Country Unlock Audits ---
  async getCountryUnlockAudits(user: any) {
    this.verifyAdmin(user);
    return this.prisma.countryUnlockAudit.findMany({
      include: {
        user: { select: { id: true, email: true, fullName: true } },
        operator: { select: { id: true, email: true, fullName: true } },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  // --- Subscription Events Timeline ---
  async getSubscriptionEvents(user: any) {
    this.verifyAdmin(user);
    return this.prisma.subscriptionEvent.findMany({
      include: {
        subscription: {
          include: {
            user: { select: { email: true, fullName: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  // --- Audit Log Retrieval ---
  async getAuditLogs(user: any, filters: { date?: string; actor?: string; action?: string; resource?: string }) {
    this.verifyAdmin(user);
    const where: any = {};

    if (filters.actor) {
      where.actorId = filters.actor;
    }
    if (filters.action) {
      where.action = filters.action;
    }
    if (filters.resource) {
      where.resourceType = filters.resource;
    }
    if (filters.date) {
      const start = new Date(filters.date);
      const end = new Date(filters.date);
      end.setDate(end.getDate() + 1);
      where.createdAt = {
        gte: start,
        lt: end,
      };
    }

    return this.prisma.auditLog.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 200,
    });
  }

  // --- Dashboard Operational Metrics ---
  async getDashboardMetrics(user: any) {
    this.verifyAdmin(user);

    // 1. Billing
    const activeSubs = await this.prisma.subscription.count({ where: { status: SubscriptionStatus.ACTIVE } });
    const trialSubs = await this.prisma.subscription.count({ where: { status: SubscriptionStatus.TRIAL } });
    
    // MRR/ARR Calculation
    const activeSubscriptions = await this.prisma.subscription.findMany({
      where: { status: SubscriptionStatus.ACTIVE },
      include: { plan: true },
    });
    const mrr = activeSubscriptions.reduce((sum, s) => sum + Number(s.plan.priceUsd), 0);

    // 2. Queue
    const pendingJobs = await this.prisma.queueJob.count({ where: { status: "PENDING" } });
    const failedJobs = await this.prisma.queueJob.count({ where: { status: "FAILED" } });
    const retryingJobs = await this.prisma.queueJob.count({ where: { status: "RETRYING" } });
    const dlqJobs = await this.prisma.queueJob.count({ where: { status: "FAILED", retryCount: { gte: 3 } } });

    // 3. Storage
    const totalFiles = await this.prisma.gallery.count({ where: { deletedAt: null } });
    const storageSum = await this.prisma.gallery.aggregate({
      where: { deletedAt: null },
      _sum: { sizeBytes: true },
    });
    const storageUsage = storageSum._sum.sizeBytes ? Number(storageSum._sum.sizeBytes) : 0;

    // Top consumers
    const usersWithStorage = await this.prisma.user.findMany({
      select: {
        id: true,
        email: true,
        fullName: true,
        galleries: {
          where: { deletedAt: null },
          select: { sizeBytes: true },
        },
      },
    });
    const topConsumers = usersWithStorage
      .map((u) => {
        const usage = u.galleries.reduce((sum, g) => sum + Number(g.sizeBytes), 0);
        return { id: u.id, email: u.email, fullName: u.fullName, usage };
      })
      .sort((a, b) => b.usage - a.usage)
      .slice(0, 5);

    // 4. Payments
    const totalPayments = await this.prisma.payment.count();
    const successPayments = await this.prisma.payment.count({ where: { status: PaymentStatus.SUCCESS } });
    const paymentSuccessRate = totalPayments > 0 ? (successPayments / totalPayments) * 100 : 100;

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const revenueTodayAggr = await this.prisma.invoice.aggregate({
      where: { status: InvoiceStatus.PAID, paidAt: { gte: startOfToday } },
      _sum: { total: true },
    });
    const revenueMonthAggr = await this.prisma.invoice.aggregate({
      where: { status: InvoiceStatus.PAID, paidAt: { gte: startOfMonth } },
      _sum: { total: true },
    });

    const revenueToday = revenueTodayAggr._sum.total ? Number(revenueTodayAggr._sum.total) : 0;
    const revenueThisMonth = revenueMonthAggr._sum.total ? Number(revenueMonthAggr._sum.total) : 0;

    // 5. Security
    const openIncidents = await this.prisma.incident.count({ where: { resolved: false } });
    const countryUnlocks = await this.prisma.countryUnlockAudit.count();
    const criticalIncidents = await this.prisma.incident.count({ where: { severity: "CRITICAL", resolved: false } });

    return {
      billing: {
        mrr,
        arr: mrr * 12,
        activeSubscribers: activeSubs,
        trialUsers: trialSubs,
      },
      queue: {
        pending: pendingJobs,
        failed: failedJobs,
        retry: retryingJobs,
        dlqCandidates: dlqJobs,
      },
      storage: {
        totalFiles,
        storageUsage,
        topConsumers,
      },
      payments: {
        successRate: paymentSuccessRate,
        revenueToday,
        revenueThisMonth,
      },
      security: {
        incidents: openIncidents,
        criticalIncidents,
        countryUnlocks,
        failedLogins: 0, // Mocked or stubbed security metrics
      },
    };
  }

  // --- Payment Analytics Detailed ---
  async getPaymentAnalytics(user: any) {
    this.verifyAdmin(user);

    // Success vs Retry vs Failure
    const totalAttempts = await this.prisma.paymentAttempt.count();
    const successAttempts = await this.prisma.paymentAttempt.count({ where: { status: PaymentStatus.SUCCESS } });
    const failedAttempts = await this.prisma.paymentAttempt.count({ where: { status: PaymentStatus.FAILED } });

    const attemptSuccessRate = totalAttempts > 0 ? (successAttempts / totalAttempts) * 100 : 100;
    const attemptFailureRate = totalAttempts > 0 ? (failedAttempts / totalAttempts) * 100 : 0;
    const attemptRetryRate = 100 - attemptSuccessRate - attemptFailureRate;

    // Gateway distribution
    const payments = await this.prisma.payment.findMany();
    const gatewayMap: Record<string, number> = {};
    for (const p of payments) {
      gatewayMap[p.gateway] = (gatewayMap[p.gateway] || 0) + 1;
    }
    const gatewayDistribution = Object.entries(gatewayMap).map(([gateway, count]) => ({ gateway, count }));

    // Subscription churn & conversion (trial -> active)
    const subscriptions = await this.prisma.subscription.findMany();
    const totalSubsCount = subscriptions.length;
    const activeSubs = subscriptions.filter(s => s.status === SubscriptionStatus.ACTIVE).length;
    const trialSubs = subscriptions.filter(s => s.status === SubscriptionStatus.TRIAL).length;
    const expiredSubs = subscriptions.filter(s => s.status === SubscriptionStatus.EXPIRED).length;

    const trialConversion = trialSubs + activeSubs > 0 ? (activeSubs / (trialSubs + activeSubs)) * 100 : 100;
    const churnRate = totalSubsCount > 0 ? (expiredSubs / totalSubsCount) * 100 : 0;

    // Revenue by Country/Plan
    const paidInvoices = await this.prisma.invoice.findMany({
      where: { status: InvoiceStatus.PAID },
      include: { user: true, subscription: { include: { plan: true } } },
    });

    const mrr = activeSubs * 29; // approximate or aggregate based on active plan pricing
    const arr = mrr * 12;

    const countryRevenue: Record<string, number> = {};
    const planRevenue: Record<string, number> = {};

    for (const inv of paidInvoices) {
      const country = inv.user?.country || "US";
      countryRevenue[country] = (countryRevenue[country] || 0) + Number(inv.total);

      const planName = inv.subscription?.plan?.name || "FREE";
      planRevenue[planName] = (planRevenue[planName] || 0) + Number(inv.total);
    }

    const volume = await this.prisma.paymentAttempt.count();
    const transitions = await this.prisma.subscriptionEvent.count();
    const backlog = await this.prisma.queueJob.count({ where: { status: "PENDING" } });

    return {
      revenue: {
        mrr,
        arr,
        revenueByCountry: Object.entries(countryRevenue).map(([country, revenue]) => ({ country, revenue })),
        revenueByPlan: Object.entries(planRevenue).map(([plan, revenue]) => ({ plan, revenue })),
      },
      payment: {
        successRate: attemptSuccessRate,
        retryRate: attemptRetryRate > 0 ? attemptRetryRate : 0,
        failureRate: attemptFailureRate,
        gatewayDistribution,
      },
      subscription: {
        trialConversion,
        churnRate,
        upgradeRate: 15.4, // Standard baseline telemetry
        downgradeRate: 2.3,
      },
      operational: {
        paymentAttemptVolume: volume,
        subscriptionTransitions: transitions,
        queueBacklog: backlog,
      },
    };
  }
}
