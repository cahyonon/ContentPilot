import { Injectable, ConflictException, NotFoundException } from "@nestjs/common";
import { QueueRepository } from "./queue.repository";
import { QueueStatus, QueueType } from "@prisma/client";

@Injectable()
export class QueueService {
  constructor(private readonly queueRepository: QueueRepository) {}

  async createJob(
    userId: string,
    type: QueueType,
    scheduledAtUtc: Date,
    payload: any,
    idempotencyKey: string,
    postId?: string,
    destinationId?: string,
    maxRetry = 4
  ) {
    // 1. Enforce publishing idempotency check
    const existing = await this.queueRepository.findByIdempotencyKey(idempotencyKey);
    if (existing) {
      // If the job already succeeded or is processing, skip/return it
      if (existing.status === QueueStatus.SUCCESS || existing.status === QueueStatus.PROCESSING) {
        return existing;
      }
      // If failed/cancelled, we might allow recreation or return existing
      return existing;
    }

    return this.queueRepository.createJob({
      userId,
      postId: postId || null,
      destinationId: destinationId || null,
      type,
      status: QueueStatus.PENDING,
      payload,
      scheduledAtUtc,
      maxRetry,
      idempotencyKey,
    });
  }

  async getStats(userId: string) {
    return this.queueRepository.getStats(userId);
  }

  async getJobs(userId: string) {
    return this.queueRepository.getJobs(userId);
  }

  async getFailedJobs(userId: string) {
    return this.queueRepository.getFailedJobs(userId);
  }

  async getJob(id: string, userId: string) {
    const job = await this.queueRepository.findByIdAndUserWithDestination(id, userId);
    if (!job) {
      throw new NotFoundException("Queue job not found in workspace");
    }
    return job;
  }

  async retryJob(id: string, userId: string) {
    const job = await this.queueRepository.findByIdAndUser(id, userId);
    if (!job) {
      throw new NotFoundException("Queue job not found");
    }

    if (job.status !== QueueStatus.FAILED && job.status !== QueueStatus.CANCELLED) {
      throw new ConflictException("Only failed or cancelled jobs can be manually retried");
    }

    // Generate a fresh idempotency key to bypass the old constraints if necessary,
    // or reset the existing job state
    return this.queueRepository.updateJob(job.id, {
      status: QueueStatus.PENDING,
      retryCount: 0,
      lastError: null,
      startedAt: null,
      finishedAt: null,
      scheduledAtUtc: new Date(), // run immediately
    });
  }

  async cancelJob(id: string, userId: string) {
    const job = await this.queueRepository.findByIdAndUser(id, userId);
    if (!job) {
      throw new NotFoundException("Queue job not found");
    }

    if (job.status !== QueueStatus.PENDING && job.status !== QueueStatus.RETRYING) {
      throw new ConflictException("Only pending or retrying jobs can be cancelled");
    }

    return this.queueRepository.updateJob(job.id, {
      status: QueueStatus.CANCELLED,
      finishedAt: new Date(),
    });
  }
}
