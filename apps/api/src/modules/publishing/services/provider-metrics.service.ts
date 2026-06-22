import { Injectable, Logger } from "@nestjs/common";
import { PrismaService } from "../../../database/prisma.service";

export interface PlatformMetrics {
  platform: string;
  totalPublished: number;
  totalFailed: number;
  successRate: number;
  failureRate: number;
  avgLatency: number;
  retryRate: number;
  tokenExpiredCount: number;
  rateLimitCount: number;
}

@Injectable()
export class ProviderMetricsService {
  private readonly logger = new Logger(ProviderMetricsService.name);

  constructor(private readonly prisma: PrismaService) {}

  async getAllPlatformMetrics(): Promise<PlatformMetrics[]> {
    this.logger.log("Aggregating provider metrics across all platforms");

    // Fetch all post destinations
    const destinations = await this.prisma.postDestination.findMany();

    // Group by platform
    const platforms = Array.from(new Set(destinations.map((d) => d.platform)));

    const metricsList: PlatformMetrics[] = [];

    for (const platform of platforms) {
      const platformDests = destinations.filter((d) => d.platform === platform);
      
      const totalPublished = platformDests.filter((d) => d.status === "PUBLISHED").length;
      const totalFailed = platformDests.filter((d) => d.status === "FAILED").length;
      
      const totalRuns = totalPublished + totalFailed;
      const successRate = totalRuns > 0 ? totalPublished / totalRuns : 0;
      const failureRate = totalRuns > 0 ? totalFailed / totalRuns : 0;

      // Latency calculation
      const latencies = platformDests
        .map((d) => d.providerLatencyMs)
        .filter((l): l is number => l !== null && l !== undefined);
      
      const avgLatency = latencies.length > 0
        ? latencies.reduce((sum, val) => sum + val, 0) / latencies.length
        : 0;

      // Retry Rate calculation
      const totalAttempts = platformDests.reduce((sum, d) => sum + d.publishAttempt, 0);
      const totalRetries = platformDests.reduce((sum, d) => sum + d.retryCount, 0);
      const retryRate = totalAttempts > 0 ? totalRetries / totalAttempts : 0;

      // Token Expired / Rate Limited count (from destinations or timeline events)
      const tokenExpiredCount = platformDests.filter(
        (d) => d.errorCode === "TOKEN_EXPIRED" || d.errorCode === "TOKEN_REVOKED"
      ).length;

      const rateLimitCount = platformDests.filter(
        (d) => d.errorCode === "RATE_LIMIT" || d.errorCode === "RATE_LIMITED"
      ).length;

      metricsList.push({
        platform,
        totalPublished,
        totalFailed,
        successRate,
        failureRate,
        avgLatency: Math.round(avgLatency),
        retryRate,
        tokenExpiredCount,
        rateLimitCount,
      });
    }

    return metricsList;
  }

  async getPlatformMetrics(platform: string): Promise<PlatformMetrics | null> {
    const all = await this.getAllPlatformMetrics();
    return all.find((m) => m.platform.toUpperCase() === platform.toUpperCase()) || null;
  }
}
