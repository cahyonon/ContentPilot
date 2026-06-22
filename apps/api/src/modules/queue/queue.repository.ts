import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../database/prisma.service";
import { Prisma, QueueStatus, QueueType, QueueJob } from "@prisma/client";

@Injectable()
export class QueueRepository {
  constructor(private readonly prisma: PrismaService) {}

  async createJob(data: Prisma.QueueJobUncheckedCreateInput) {
    const payload = (data.payload as any) || {};
        if (typeof payload === "object" && !Array.isArray(payload)) {
      payload.version = payload.version || 1;
      payload.schemaVersion = payload.schemaVersion || payload.version || 1;
      payload.publishingVersion = payload.publishingVersion || payload.version || 1;
    }
    return this.prisma.queueJob.create({
      data: {
        ...data,
        payload: payload as Prisma.InputJsonValue,
      },
    });
  }

  async findById(id: string) {
    return this.prisma.queueJob.findUnique({
      where: { id },
    });
  }

  async findByIdAndUser(id: string, userId: string) {
    return this.prisma.queueJob.findFirst({
      where: { id, userId },
    });
  }

  async findByIdAndUserWithDestination(id: string, userId: string) {
    const job = await this.prisma.queueJob.findFirst({
      where: { id, userId },
    });
    if (!job) return null;

    if (job.destinationId) {
      const destination = await this.prisma.postDestination.findUnique({
        where: { id: job.destinationId },
        include: {
          publishTimelineEvents: {
            orderBy: { createdAt: "asc" },
          },
        },
      });
      return {
        ...job,
        destination,
      };
    }

    return job;
  }

  async updateJob(id: string, data: Prisma.QueueJobUpdateInput) {
    return this.prisma.queueJob.update({
      where: { id },
      data,
    });
  }

  async findByIdempotencyKey(key: string) {
    return this.prisma.queueJob.findUnique({
      where: { idempotencyKey: key },
    });
  }

  async findPendingJobsToProcess(limit = 50): Promise<QueueJob[]> {
    // Return pending jobs scheduled for now or in the past using FOR UPDATE SKIP LOCKED
    const rawJobs = await this.prisma.$queryRaw<any[]>`
      SELECT id, "userId", "postId", "destinationId", type::text, status::text, payload, "scheduledAtUtc", "startedAt", "finishedAt", "retryCount", "maxRetry", "lastError", "errorCode", "errorCategory", "idempotencyKey", "createdAt", "updatedAt"
      FROM queue_jobs
      WHERE status = 'PENDING'
        AND "scheduledAtUtc" <= NOW()
      ORDER BY "scheduledAtUtc" ASC
      LIMIT ${limit}
      FOR UPDATE SKIP LOCKED;
    `;

    return rawJobs.map((j) => ({
      id: j.id,
      userId: j.userId,
      postId: j.postId,
      destinationId: j.destinationId,
      type: j.type as QueueType,
      status: j.status as QueueStatus,
      payload: j.payload,
      scheduledAtUtc: new Date(j.scheduledAtUtc),
      startedAt: j.startedAt ? new Date(j.startedAt) : null,
      finishedAt: j.finishedAt ? new Date(j.finishedAt) : null,
      retryCount: Number(j.retryCount),
      maxRetry: Number(j.maxRetry),
      lastError: j.lastError,
      errorCode: j.errorCode,
      errorCategory: j.errorCategory,
      idempotencyKey: j.idempotencyKey,
      createdAt: new Date(j.createdAt),
      updatedAt: new Date(j.updatedAt),
    }));
  }

  async getStats(userId: string) {
    // Run queries for counts
    const jobs = await this.prisma.queueJob.findMany({
      where: { userId },
      select: {
        status: true,
        startedAt: true,
        finishedAt: true,
        scheduledAtUtc: true,
      },
    });

    let pendingJobs = 0;
    let processingJobs = 0;
    let successJobs = 0;
    let failedJobs = 0;
    let retryingJobs = 0;
    let cancelledJobs = 0;

    const processingDurations: number[] = [];
    const queueLatencies: number[] = []; // scheduled to started

    for (const job of jobs) {
      if (job.status === QueueStatus.PENDING) pendingJobs++;
      else if (job.status === QueueStatus.PROCESSING) processingJobs++;
      else if (job.status === QueueStatus.SUCCESS) {
        successJobs++;
        if (job.startedAt && job.finishedAt) {
          const duration = (job.finishedAt.getTime() - job.startedAt.getTime()) / 1000;
          processingDurations.push(duration);
        }
        if (job.startedAt && job.scheduledAtUtc) {
          const latency = (job.startedAt.getTime() - job.scheduledAtUtc.getTime()) / 1000;
          queueLatencies.push(latency > 0 ? latency : 0);
        }
      } else if (job.status === QueueStatus.FAILED) failedJobs++;
      else if (job.status === QueueStatus.RETRYING) retryingJobs++;
      else if (job.status === QueueStatus.CANCELLED) cancelledJobs++;
    }

    processingDurations.sort((a, b) => a - b);
    queueLatencies.sort((a, b) => a - b);

    const getPercentile = (arr: number[], percentile: number): number => {
      if (arr.length === 0) return 0;
      const index = Math.ceil((percentile / 100) * arr.length) - 1;
      return arr[index];
    };

    const P50ProcessingTime = getPercentile(processingDurations, 50);
    const P95ProcessingTime = getPercentile(processingDurations, 95);
    const P99ProcessingTime = getPercentile(processingDurations, 99);

    const averageProcessingTime = processingDurations.length > 0 
      ? processingDurations.reduce((a, b) => a + b, 0) / processingDurations.length 
      : 0;

    const queueLatency = queueLatencies.length > 0 
      ? queueLatencies.reduce((a, b) => a + b, 0) / queueLatencies.length 
      : 0;

    // Additional metric: Published Today
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const publishedToday = await this.prisma.queueJob.count({
      where: {
        userId,
        type: QueueType.PUBLISH_POST,
        status: QueueStatus.SUCCESS,
        finishedAt: {
          gte: today,
        },
      },
    });

    return {
      pendingJobs,
      processingJobs,
      successJobs,
      failedJobs,
      retryingJobs,
      cancelledJobs,
      averageProcessingTime,
      P50ProcessingTime,
      P95ProcessingTime,
      P99ProcessingTime,
      queueLatency,
      publishedToday,
    };
  }

  async getJobs(userId: string, limit = 100) {
    return this.prisma.queueJob.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: limit,
    });
  }

  async getFailedJobs(userId: string, limit = 50) {
    return this.prisma.queueJob.findMany({
      where: {
        userId,
        status: QueueStatus.FAILED,
      },
      orderBy: { updatedAt: "desc" },
      take: limit,
    });
  }
}
