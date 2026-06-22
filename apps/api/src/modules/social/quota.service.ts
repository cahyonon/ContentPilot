import { Injectable, BadRequestException } from "@nestjs/common";
import { PrismaService } from "../../database/prisma.service";

@Injectable()
export class QuotaService {
  constructor(private readonly prisma: PrismaService) {}

  async validateQuota(userId: string, platform: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { plan: true },
    });

    if (!user || !user.plan) {
      throw new BadRequestException("User or subscription plan not found");
    }

    const planName = user.plan.name.toUpperCase();
    let quotaLimit = 1; // Default fallback

    if (planName.includes("FREE")) {
      quotaLimit = 1;
    } else if (planName.includes("CREATOR")) {
      quotaLimit = 2;
    } else if (planName.includes("PRO")) {
      quotaLimit = 5;
    } else if (planName.includes("AGENCY") || planName.includes("BUSINESS")) {
      quotaLimit = 10;
    }

    // Count how many social accounts this user already has connected for this platform
    const count = await this.prisma.socialAccount.count({
      where: {
        userId,
        platform: {
          equals: platform,
          mode: "insensitive", // case-insensitive lookup
        },
        status: "ACTIVE",
      },
    });

    if (count >= quotaLimit) {
      throw new BadRequestException(
        `Quota exceeded. Your ${user.plan.name} plan allows a maximum of ${quotaLimit} accounts for ${platform}.`
      );
    }

    return { allowed: true, current: count, limit: quotaLimit };
  }
}
