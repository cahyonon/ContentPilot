import { Injectable } from "@nestjs/common";
import { QueueJob, QueueStatus, DestinationStatus, PostStatus } from "@prisma/client";
import { PrismaService } from "../../database/prisma.service";
import { PublishResult } from "../publishing/interfaces/publish-result.interface";

@Injectable()
export class RetryService {
  constructor(private readonly prisma: PrismaService) {}

  getRetryDelayMs(retryCount: number): number {
    switch (retryCount) {
      case 1:
        return 5 * 60 * 1000; // 5 minutes
      case 2:
        return 30 * 60 * 1000; // 30 minutes
      case 3:
        return 2 * 60 * 60 * 1000; // 2 hours
      case 4:
        return 24 * 60 * 60 * 1000; // 24 hours
      default:
        return 24 * 60 * 60 * 1000;
    }
  }

  categorizeError(errorMsg: string): { category: string; code: string } {
    const msg = errorMsg.toLowerCase();
    
    if (msg.includes("token") || msg.includes("auth") || msg.includes("unauthorized") || msg.includes("expired")) {
      return { category: "TOKEN_EXPIRED", code: "ERR_AUTH_TOKEN_EXPIRED" };
    }
    if (msg.includes("rate limit") || msg.includes("too many requests") || msg.includes("429")) {
      return { category: "RATE_LIMIT", code: "ERR_PLATFORM_RATE_LIMIT" };
    }
    if (msg.includes("network") || msg.includes("timeout") || msg.includes("fetch") || msg.includes("connect")) {
      return { category: "NETWORK_ERROR", code: "ERR_NETWORK_FAILURE" };
    }
    if (msg.includes("validation") || msg.includes("invalid") || msg.includes("bad request") || msg.includes("format")) {
      return { category: "VALIDATION_ERROR", code: "ERR_PAYLOAD_VALIDATION" };
    }
    if (msg.includes("platform") || msg.includes("provider") || msg.includes("facebook") || msg.includes("tiktok") || msg.includes("instagram")) {
      return { category: "PLATFORM_ERROR", code: "ERR_SOCIAL_PLATFORM" };
    }
    return { category: "UNKNOWN", code: "ERR_UNKNOWN_EXCEPTION" };
  }

  async handleJobFailure(job: QueueJob, errorMsg: string) {
    const nextRetryCount = job.retryCount + 1;
    const isRetryable = nextRetryCount <= job.maxRetry;

    const finishedAt = new Date();
    const lastError = errorMsg.substring(0, 1000); // Truncate to fit
    const { category, code } = this.categorizeError(errorMsg);

    if (isRetryable) {
      const delayMs = this.getRetryDelayMs(nextRetryCount);
      const nextRunUtc = new Date(Date.now() + delayMs);

      await this.prisma.$transaction(async (tx) => {
        // Update job
        await tx.queueJob.update({
          where: { id: job.id },
          data: {
            status: QueueStatus.RETRYING,
            retryCount: nextRetryCount,
            lastError,
            errorCode: code,
            errorCategory: category,
            scheduledAtUtc: nextRunUtc,
            finishedAt,
          },
        });

        // If it is a publish job, update destination status to RETRYING
        if (job.destinationId) {
          await tx.postDestination.update({
            where: { id: job.destinationId },
            data: {
              status: DestinationStatus.RETRYING,
              errorMessage: lastError,
              retryCount: nextRetryCount,
            },
          });
        }
      });
    } else {
      await this.prisma.$transaction(async (tx) => {
        // Max retries exhausted -> FAILED
        await tx.queueJob.update({
          where: { id: job.id },
          data: {
            status: QueueStatus.FAILED,
            retryCount: nextRetryCount,
            lastError,
            errorCode: code,
            errorCategory: category,
            finishedAt,
          },
        });

        // Update post destination
        if (job.destinationId) {
          await tx.postDestination.update({
            where: { id: job.destinationId },
            data: {
              status: DestinationStatus.FAILED,
              errorMessage: lastError,
              retryCount: nextRetryCount,
            },
          });
        }

        // Check if all other destinations for this post are also failed/finished
        if (job.postId) {
          const allDests = await tx.postDestination.findMany({
            where: { postId: job.postId },
          });

          const anyQueuedOrPublishing = allDests.some(
            (d) => d.status === DestinationStatus.QUEUED || d.status === DestinationStatus.PUBLISHING || d.status === DestinationStatus.PENDING || d.status === DestinationStatus.RETRYING
          );

          if (!anyQueuedOrPublishing) {
            // Check if some succeeded and some failed
            const anySucceeded = allDests.some((d) => d.status === DestinationStatus.PUBLISHED || d.status === DestinationStatus.PARTIALLY_PUBLISHED);
            const nextPostStatus = anySucceeded ? "PARTIALLY_PUBLISHED" : "FAILED";
            await tx.post.update({
              where: { id: job.postId },
              data: { status: nextPostStatus as any },
            });
          }
        }
      });
    }
  }

  async handlePublishJobFailure(job: QueueJob, result: PublishResult) {
    const nextRetryCount = job.retryCount + 1;
    const isRetryable = result.retryable !== false && nextRetryCount <= job.maxRetry;

    const finishedAt = new Date();
    const lastError = result.errorMessage || "Publishing failed";
    const category = result.errorCode || "UNKNOWN";
    const code = result.errorCode || "ERR_PUBLISHING_FAILURE";

    if (isRetryable) {
      const delayMs = result.retryAfterSeconds ? result.retryAfterSeconds * 1000 : this.getRetryDelayMs(nextRetryCount);
      const nextRunUtc = new Date(Date.now() + delayMs);

      await this.prisma.$transaction(async (tx) => {
        // Update job
        await tx.queueJob.update({
          where: { id: job.id },
          data: {
            status: QueueStatus.RETRYING,
            retryCount: nextRetryCount,
            lastError,
            errorCode: code,
            errorCategory: category,
            scheduledAtUtc: nextRunUtc,
            finishedAt,
          },
        });

        // Update post destination
        if (job.destinationId) {
          await tx.postDestination.update({
            where: { id: job.destinationId },
            data: {
              status: DestinationStatus.RETRYING,
              errorCode: code,
              errorMessage: lastError,
              retryCount: nextRetryCount,
            },
          });

          // Create RETRY_SCHEDULED event
          await tx.publishTimelineEvent.create({
            data: {
              destinationId: job.destinationId,
              eventType: "RETRY_SCHEDULED",
              message: `Publish attempt failed. Retry #${nextRetryCount} scheduled in ${Math.round(delayMs / 1000)}s. Error: ${lastError}`,
              metadata: {
                retryCount: nextRetryCount,
                errorCode: code,
                errorMessage: lastError,
                scheduledAt: nextRunUtc,
              },
            },
          });

          // Create RATE_LIMITED event if applicable
          if (category === "RATE_LIMIT" || code === "RATE_LIMIT") {
            await tx.publishTimelineEvent.create({
              data: {
                destinationId: job.destinationId,
                eventType: "RATE_LIMITED",
                message: `Platform rate limit hit. Applying backoff.`,
                metadata: { error: lastError },
              },
            });
          }
        }
      });
    } else {
      await this.prisma.$transaction(async (tx) => {
        // Update job to FAILED
        await tx.queueJob.update({
          where: { id: job.id },
          data: {
            status: QueueStatus.FAILED,
            retryCount: nextRetryCount,
            lastError,
            errorCode: code,
            errorCategory: category,
            finishedAt,
          },
        });

        // Update post destination to FAILED
        if (job.destinationId) {
          await tx.postDestination.update({
            where: { id: job.destinationId },
            data: {
              status: DestinationStatus.FAILED,
              errorCode: code,
              errorMessage: lastError,
              retryCount: nextRetryCount,
            },
          });

          // Create PUBLISH_FAILED event
          await tx.publishTimelineEvent.create({
            data: {
              destinationId: job.destinationId,
              eventType: "PUBLISH_FAILED",
              message: `Publishing failed permanently: ${lastError}`,
              metadata: {
                errorCode: code,
                errorMessage: lastError,
                retryCount: nextRetryCount,
              },
            },
          });

          // Create DLQ_MOVED event
          await tx.publishTimelineEvent.create({
            data: {
              destinationId: job.destinationId,
              eventType: "DLQ_MOVED",
              message: `Moved destination to Dead Letter Queue (DLQ). Retries exhausted or non-retryable error.`,
              metadata: {
                errorCode: code,
                errorMessage: lastError,
                retryCount: nextRetryCount,
              },
            },
          });

          // Create TOKEN_EXPIRED event if applicable
          if (category === "TOKEN_EXPIRED" || code === "TOKEN_EXPIRED" || category === "TOKEN_REVOKED" || code === "TOKEN_REVOKED") {
            await tx.publishTimelineEvent.create({
              data: {
                destinationId: job.destinationId,
                eventType: "TOKEN_EXPIRED",
                message: `OAuth token is expired or revoked. User action required to re-authenticate.`,
                metadata: { error: lastError },
              },
            });
          }
        }

        // Aggregate check
        if (job.postId) {
          const allDests = await tx.postDestination.findMany({
            where: { postId: job.postId },
          });

          const anyQueuedOrPublishing = allDests.some(
            (d) => d.status === DestinationStatus.QUEUED || d.status === DestinationStatus.PUBLISHING || d.status === DestinationStatus.PENDING || d.status === DestinationStatus.RETRYING
          );

          if (!anyQueuedOrPublishing) {
            const anySucceeded = allDests.some((d) => d.status === DestinationStatus.PUBLISHED || d.status === DestinationStatus.PARTIALLY_PUBLISHED);
            const nextPostStatus = anySucceeded ? PostStatus.PARTIALLY_PUBLISHED : PostStatus.FAILED;
            await tx.post.update({
              where: { id: job.postId },
              data: { status: nextPostStatus },
            });
          }
        }
      });
    }
  }
}
