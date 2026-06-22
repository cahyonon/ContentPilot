import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../database/prisma.service";

@Injectable()
export class DashboardRepository {
  constructor(private readonly prisma: PrismaService) {}

  async getPostCounts(userId: string) {
    const counts = await this.prisma.post.groupBy({
      by: ["status"],
      where: { userId },
      _count: { id: true },
    });

    return counts.reduce((acc, current) => {
      acc[current.status.toLowerCase()] = current._count.id;
      return acc;
    }, {
      draft: 0,
      ready: 0,
      scheduled: 0,
      queued: 0,
      publishing: 0,
      published: 0,
      partial_failed: 0,
      failed: 0,
      cancelled: 0,
    });
  }

  async getSocialAccountCount(userId: string) {
    return this.prisma.socialAccount.count({
      where: { userId, status: "ACTIVE" },
    });
  }

  async getSocialAccounts(userId: string) {
    return this.prisma.socialAccount.findMany({
      where: { userId },
    });
  }

  async getStorageUsageBytes(userId: string) {
    const aggregation = await this.prisma.gallery.aggregate({
      where: { userId, status: { not: "DELETED" }, deletedAt: null },
      _sum: { sizeBytes: true },
    });
    return Number(aggregation._sum.sizeBytes || 0n);
  }

  async getUpcomingPosts(userId: string, limit = 5) {
    return this.prisma.post.findMany({
      where: {
        userId,
        status: { in: ["SCHEDULED", "QUEUED"] },
      },
      orderBy: { scheduledAt: "asc" },
      take: limit,
      include: {
        postDestinations: true,
        postComments: true,
      },
    });
  }

  async getCalendarPosts(userId: string, start: Date, end: Date) {
    return this.prisma.post.findMany({
      where: {
        userId,
        scheduledAt: {
          gte: start,
          lte: end,
        },
      },
      orderBy: { scheduledAt: "asc" },
      include: {
        postDestinations: true,
      },
    });
  }

  async getUserPlan(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { plan: true },
    });
    return user?.plan || null;
  }

  async getGalleryCount(userId: string) {
    return this.prisma.gallery.count({
      where: { userId, status: { not: "DELETED" }, deletedAt: null },
    });
  }

  async getQueueStats(userId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const counts = await this.prisma.queueJob.groupBy({
      by: ["status"],
      where: { userId },
      _count: { id: true },
    });

    const statusCounts = counts.reduce((acc, curr) => {
      acc[curr.status.toLowerCase()] = curr._count.id;
      return acc;
    }, {
      pending: 0,
      processing: 0,
      success: 0,
      failed: 0,
      retrying: 0,
      cancelled: 0,
    });

    const publishedToday = await this.prisma.queueJob.count({
      where: {
        userId,
        type: "PUBLISH_POST",
        status: "SUCCESS",
        finishedAt: { gte: today },
      },
    });

    return {
      pending: statusCounts.pending,
      failed: statusCounts.failed,
      publishedToday,
      retrying: statusCounts.retrying,
    };
  }
}
