import { Injectable, CanActivate, ExecutionContext, ForbiddenException, SetMetadata } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { PrismaService } from "../../database/prisma.service";

export const RequireFeature = (feature: string) => SetMetadata("requiredFeature", feature);

@Injectable()
export class SubscriptionGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly prisma: PrismaService
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    if (!user) return true; // bypass if route is public

    // 1. Fetch user's active subscription
    let subscription = await this.prisma.subscription.findFirst({
      where: {
        userId: user.id,
      },
      include: { plan: true },
      orderBy: { createdAt: "desc" },
    });

    let plan = subscription?.plan;
    let status = subscription?.status || "ACTIVE";

    if (!subscription) {
      const userRecord = await this.prisma.user.findUnique({
        where: { id: user.id },
        include: { plan: true },
      });
      plan = userRecord?.plan;
    }

    const now = new Date();

    // 2. Perform dynamic status correction
    if (subscription) {
      let updatedStatus = subscription.status;
      if (subscription.status === "TRIAL" && subscription.trialEndsAt && now > subscription.trialEndsAt) {
        // Trial ended, check if any PAID invoice exists
        const paidInvoice = await this.prisma.invoice.findFirst({
          where: { subscriptionId: subscription.id, status: "PAID" },
        });
        updatedStatus = paidInvoice ? "ACTIVE" : "GRACE_PERIOD";
        subscription.graceEndsAt = new Date(subscription.trialEndsAt.getTime() + 3 * 24 * 60 * 60 * 1000);
      } else if (subscription.status === "GRACE_PERIOD" && subscription.graceEndsAt && now > subscription.graceEndsAt) {
        updatedStatus = "EXPIRED";
      } else if (subscription.status === "ACTIVE" && now > subscription.expiresAt) {
        updatedStatus = "GRACE_PERIOD";
        subscription.graceEndsAt = new Date(subscription.expiresAt.getTime() + 3 * 24 * 60 * 60 * 1000);
      }

      if (updatedStatus !== subscription.status) {
        await this.prisma.subscription.update({
          where: { id: subscription.id },
          data: {
            status: updatedStatus as any,
            graceEndsAt: subscription.graceEndsAt,
          },
        });
        status = updatedStatus;
      }
    }

    // 3. Enforce general Grace Period & Expiry Restrictions
    const path = request.url;
    const method = request.method;

    // Check if modifying or creating restricted entities
    const isCreatingPost = path.includes("/posts") && method === "POST";
    const isUploadingMedia = path.includes("/gallery") && method === "POST";
    const isAddingSocial = path.includes("/social") && method === "POST";

    if (status === "EXPIRED" || status === "PAST_DUE") {
      if (isCreatingPost || isUploadingMedia || isAddingSocial) {
        throw new ForbiddenException("Subscription has expired. Please update your billing details to resume publishing.");
      }
    }

    if (status === "GRACE_PERIOD") {
      if (isCreatingPost || isUploadingMedia || isAddingSocial) {
        throw new ForbiddenException("Account is in a grace period. Restricted actions are blocked until payment is settled.");
      }
    }

    // 4. Enforce quota limits
    if (isAddingSocial && plan) {
      const socialCount = await this.prisma.socialAccount.count({ where: { userId: user.id } });
      if (socialCount >= plan.accountsQuota) {
        throw new ForbiddenException(`Limit reached. Your plan allows a maximum of ${plan.accountsQuota} social accounts.`);
      }
    }

    if (isUploadingMedia && plan) {
      const galleries = await this.prisma.gallery.findMany({
        where: { userId: user.id, status: { not: "DELETED" } },
        select: { sizeBytes: true }
      });
      const currentStorageBytes = galleries.reduce((acc, curr) => acc + Number(curr.sizeBytes), 0);
      if (currentStorageBytes >= Number(plan.storageQuotaBytes)) {
        throw new ForbiddenException("Storage limit exceeded. Please upgrade your subscription plan.");
      }
    }

    // 5. Enforce specific feature checks from Reflector
    const requiredFeature = this.reflector.get<string>("requiredFeature", context.getHandler());
    if (requiredFeature) {
      if (!plan || !plan.features.includes(requiredFeature)) {
        throw new ForbiddenException(`Your subscription tier does not support the required feature: ${requiredFeature}`);
      }
    }

    return true;
  }
}
