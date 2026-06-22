import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../database/prisma.service";

@Injectable()
export class StorageQuotaService {
  constructor(private readonly prisma: PrismaService) {}

  async calculateUsage(userId: string): Promise<number> {
    const agg = await this.prisma.gallery.aggregate({
      where: {
        userId,
        status: { not: "DELETED" },
      },
      _sum: {
        sizeBytes: true,
      },
    });
    return Number(agg._sum.sizeBytes || 0n);
  }

  async calculateRemaining(userId: string): Promise<number> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { plan: true },
    });
    if (!user) {
      return 0;
    }
    const limit = Number(user.plan.storageQuotaBytes);
    const usage = await this.calculateUsage(userId);
    return Math.max(0, limit - usage);
  }

  async canUpload(userId: string, newFileSize: number): Promise<boolean> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { plan: true },
    });
    if (!user) {
      return false;
    }
    const limit = Number(user.plan.storageQuotaBytes);
    const usage = await this.calculateUsage(userId);
    return usage + newFileSize <= limit;
  }

  validateMaxFileSize(planName: string, fileSize: number): boolean {
    const name = planName.toUpperCase();
    let maxBytes = 100 * 1024 * 1024; // Default FREE: 100 MB
    if (name.includes("CREATOR")) {
      maxBytes = 250 * 1024 * 1024; // 250 MB
    } else if (name.includes("PRO")) {
      maxBytes = 500 * 1024 * 1024; // 500 MB
    } else if (name.includes("AGENCY")) {
      maxBytes = 1024 * 1024 * 1024; // 1 GB
    }
    return fileSize <= maxBytes;
  }

  getMaxFileSizeText(planName: string): string {
    const name = planName.toUpperCase();
    if (name.includes("CREATOR")) return "250 MB";
    if (name.includes("PRO")) return "500 MB";
    if (name.includes("AGENCY")) return "1 GB";
    return "100 MB";
  }
}
