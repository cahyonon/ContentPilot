import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../database/prisma.service";

@Injectable()
export class PostValidationService {
  constructor(private readonly prisma: PrismaService) {}

  async validatePost(
    userId: string,
    postData: {
      caption: string;
      destinations: { socialAccountId: string; platform: string }[];
      mediaUrls?: string[];
      scheduleAtUtc?: string | Date;
      timezone?: string;
    }
  ) {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Fetch user and plan details (ADR-008 compliance)
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { plan: true },
    });
    if (!user) {
      errors.push("User not found");
      return { errors, warnings, canSchedule: false };
    }

    const planName = user.plan.name.toUpperCase();

    // 1. Social destination check
    if (!postData.destinations || postData.destinations.length === 0) {
      errors.push("At least one destination social channel must be selected.");
    } else {
      // Verify destination credentials exist in DB
      for (const dest of postData.destinations) {
        const account = await this.prisma.socialAccount.findFirst({
          where: { id: dest.socialAccountId, userId, status: "ACTIVE" }
        });
        if (!account) {
          errors.push(`Selected social account ${dest.socialAccountId} is not active or connected.`);
        }
      }
    }

    // 2. Media warning
    const hasMedia = postData.mediaUrls && postData.mediaUrls.length > 0;
    if (!hasMedia) {
      warnings.push("No media assets selected. Platforms like Instagram and TikTok require media attachment to publish.");
    }

    // 3. Caption validation
    if (!postData.caption || postData.caption.trim().length === 0) {
      errors.push("Caption text cannot be empty.");
    }

    // 4. Schedule time validation
    if (postData.scheduleAtUtc) {
      const scheduleTime = new Date(postData.scheduleAtUtc);
      const now = new Date();
      const minTime = new Date(now.getTime() + 5 * 60 * 1000);
      const maxTime = new Date(now.getTime() + 180 * 24 * 60 * 60 * 1000);

      if (scheduleTime.getTime() < minTime.getTime()) {
        errors.push("Scheduled time must be at least 5 minutes in the future.");
      }
      if (scheduleTime.getTime() > maxTime.getTime()) {
        errors.push("Scheduled time cannot exceed 180 days in the future.");
      }
    } else {
      errors.push("Schedule date and time are required.");
    }

    // 5. Monthly plan post quota validation
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const postCountThisMonth = await this.prisma.post.count({
      where: {
        userId,
        createdAt: { gte: startOfMonth },
        status: { not: "CANCELLED" },
      },
    });

    let maxPosts = 50;
    if (planName === "CREATOR") {
      maxPosts = 500;
    } else if (planName === "PRO") {
      maxPosts = 2000;
    } else if (planName === "AGENCY") {
      maxPosts = Infinity;
    }

    if (postCountThisMonth >= maxPosts) {
      errors.push(`Monthly post quota limit reached. Your plan (${user.plan.name}) allows a maximum of ${maxPosts === Infinity ? "Unlimited" : maxPosts} posts/month.`);
    }

    const canSchedule = errors.length === 0;

    return {
      errors,
      warnings,
      canSchedule,
    };
  }
}
