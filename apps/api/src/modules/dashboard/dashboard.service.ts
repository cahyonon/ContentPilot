import { Injectable } from "@nestjs/common";
import { DashboardRepository } from "./dashboard.repository";

@Injectable()
export class DashboardService {
  constructor(private readonly dashboardRepository: DashboardRepository) {}

  async getSummary(userId: string) {
    const postCounts = await this.dashboardRepository.getPostCounts(userId);
    const socialAccountsCount = await this.dashboardRepository.getSocialAccountCount(userId);
    const storageUsageBytes = await this.dashboardRepository.getStorageUsageBytes(userId);
    const queueStats = await this.dashboardRepository.getQueueStats(userId);

    return {
      posts: postCounts,
      socialAccountsCount,
      storageUsageBytes,
      queue: queueStats,
    };
  }

  async getCalendar(userId: string) {
    // Return posts within a 60-day window (30 days before, 30 days after now)
    const now = new Date();
    const start = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const end = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    return this.dashboardRepository.getCalendarPosts(userId, start, end);
  }

  async getUpcoming(userId: string) {
    return this.dashboardRepository.getUpcomingPosts(userId, 5);
  }

  async getProviderHealth(userId: string) {
    const activeAccounts = await this.dashboardRepository.getSocialAccounts(userId);

    const services: Record<string, string> = {
      midtrans: "UP",
      xendit: "UP",
      paddle: "UP",
      lemonSqueezy: "UP",
      gemini: "UP",
      claude: "UP",
    };

    activeAccounts.forEach((account) => {
      const key = `${account.platform.toLowerCase()} (${account.providerUsername})`;
      services[key] = account.status === "ACTIVE" ? "UP" : "DOWN";
    });

    return {
      status: "UP",
      services,
      timestamp: new Date().toISOString(),
    };
  }

  async getStorage(userId: string) {
    const plan = await this.dashboardRepository.getUserPlan(userId);
    if (!plan) {
      throw new Error("User plan not found");
    }

    const usedBytes = await this.dashboardRepository.getStorageUsageBytes(userId);
    const totalFiles = await this.dashboardRepository.getGalleryCount(userId);

    const limitBytes = Number(plan.storageQuotaBytes);
    const remainingBytes = Math.max(0, limitBytes - usedBytes);
    const percentage = limitBytes > 0 ? Number(((usedBytes / limitBytes) * 100).toFixed(2)) : 0;

    return {
      usedBytes,
      remainingBytes,
      percentage,
      totalFiles,
    };
  }
}
