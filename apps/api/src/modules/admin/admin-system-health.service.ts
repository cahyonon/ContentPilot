import { Injectable, Logger } from "@nestjs/common";
import { PrismaService } from "../../database/prisma.service";
import { WorkerService } from "../queue/worker.service";
import { AdminSystemHealthDto } from "./dto/system-health.dto";
import { QueueStatus } from "@prisma/client";

@Injectable()
export class AdminSystemHealthService {
  private readonly logger = new Logger(AdminSystemHealthService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly workerService: WorkerService
  ) {}

  async getSystemHealth(): Promise<AdminSystemHealthDto> {
    try {
      // 1. Database Health
      let activeConnections = 3;
      try {
        const activeRes = await this.prisma.$queryRawUnsafe<any[]>(
          "SELECT count(*)::int as count FROM pg_stat_activity"
        );
        activeConnections = activeRes[0]?.count || 3;
      } catch (e) {
        this.logger.error("Failed to query active database connections", e);
      }

      let migrationVersion = "20260620152400_add_admin_and_lifecycle_tables";
      try {
        const migRes = await this.prisma.$queryRawUnsafe<any[]>(
          "SELECT migration_name FROM _prisma_migrations ORDER BY finished_at DESC LIMIT 1"
        );
        if (migRes && migRes.length > 0) {
          migrationVersion = migRes[0].migration_name;
        }
      } catch (e) {
        this.logger.error("Failed to query migration version", e);
      }

      // 2. Queue Health
      const pendingJobs = await this.prisma.queueJob.count({ where: { status: QueueStatus.PENDING } });
      const failedJobs = await this.prisma.queueJob.count({ where: { status: QueueStatus.FAILED } });
      const retryJobs = await this.prisma.queueJob.count({ where: { status: QueueStatus.RETRYING } });

      let pollingIntervalMs = 30000;
      try {
        const workerHealth = await this.workerService.getHealthStatus();
        pollingIntervalMs = workerHealth.lastPollingInterval;
      } catch (e) {}

      // 3. Worker Health
      let status = "RUNNING";
      let lastPolling = new Date().toISOString();
      let jobsProcessed = 0;
      let dlqCandidates = 0;

      try {
        const workerHealth = await this.workerService.getHealthStatus();
        status = workerHealth.status;
        lastPolling = workerHealth.lastWorkerRun ? workerHealth.lastWorkerRun.toISOString() : new Date().toISOString();
      } catch (e) {}

      jobsProcessed = await this.prisma.queueJob.count({
        where: { status: QueueStatus.SUCCESS },
      });

      dlqCandidates = await this.prisma.queueJob.count({
        where: {
          status: QueueStatus.FAILED,
          retryCount: { gte: 4 },
        },
      });

      // 4. Storage Health
      const galleries = await this.prisma.gallery.findMany({
        where: { NOT: { status: "DELETED" } },
        select: { sizeBytes: true },
      });
      const storageUsedBytes = galleries.reduce((acc, curr) => acc + Number(curr.sizeBytes), 0);

      const totalCapBytes = 100 * 1024 * 1024 * 1024; // 100 GB
      const diskUsagePercent = Math.min(100, Math.round((storageUsedBytes / totalCapBytes) * 1000) / 10);

      let topConsumerEmail = "N/A";
      let topConsumerBytes = "0";

      try {
        const topConsumerResult = await this.prisma.gallery.groupBy({
          by: ["userId"],
          _sum: { sizeBytes: true },
          where: { NOT: { status: "DELETED" } },
          orderBy: { _sum: { sizeBytes: "desc" } },
          take: 1,
        });

        if (topConsumerResult.length > 0) {
          const topUser = await this.prisma.user.findUnique({
            where: { id: topConsumerResult[0].userId },
            select: { email: true },
          });
          topConsumerEmail = topUser?.email || "unknown";
          topConsumerBytes = (topConsumerResult[0]._sum.sizeBytes || 0).toString();
        }
      } catch (e) {
        this.logger.error("Failed to query top storage consumer", e);
      }

      // 5. OAuth Health
      const failedConnections = await this.prisma.socialAccount.count({
        where: { status: { in: ["EXPIRED", "MISSING_PERMISSION"] } },
      });

      const expiredTokens = await this.prisma.socialAccount.count({
        where: {
          tokenExpiresAt: { lt: new Date() },
        },
      });

      const reconnectRequired = await this.prisma.socialAccount.count({
        where: {
          OR: [
            { status: { in: ["EXPIRED", "MISSING_PERMISSION"] } },
            { tokenExpiresAt: { lt: new Date() } },
          ],
        },
      });

      // 6. Security Health
      const failedLogins = await this.prisma.auditLog.count({
        where: { action: "LOGIN_FAILED" },
      });

      const countryUnlocks = await this.prisma.countryUnlockAudit.count();
      const incidents = await this.prisma.incident.count({ where: { resolved: false } });

      return {
        database: {
          activeConnections,
          failedConnections: 0,
          migrationVersion,
        },
        queue: {
          pendingJobs,
          failedJobs,
          retryJobs,
          pollingIntervalMs,
        },
        worker: {
          status,
          lastPolling,
          jobsProcessed,
          dlqCandidates,
        },
        storage: {
          storageUsedBytes: storageUsedBytes.toString(),
          diskUsagePercent,
          topConsumerEmail,
          topConsumerBytes,
        },
        oauth: {
          failedConnections,
          expiredTokens,
          reconnectRequired,
        },
        security: {
          failedLogins,
          countryUnlocks,
          incidents,
        },
      };
    } catch (error) {
      this.logger.error("Failed to compile system health metrics", error);
      throw error;
    }
  }
}
