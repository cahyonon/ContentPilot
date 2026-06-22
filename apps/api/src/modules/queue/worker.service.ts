import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from "@nestjs/common";
import { QueueRepository } from "./queue.repository";
import { RetryService } from "./retry.service";
import { PublishingService } from "../publishing/publishing.service";
import { PrismaService } from "../../database/prisma.service";
import { QueueJob, QueueStatus, QueueType, PostStatus, DestinationStatus, GalleryStatus } from "@prisma/client";
import { SubscriptionTransitionWorker } from "../payment/subscription-transition.worker";
import { PublishingJobException } from "../publishing/interfaces/publish-result.interface";

@Injectable()
export class WorkerService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(WorkerService.name);
  private pollTimeout: NodeJS.Timeout | null = null;
  private lastPollingInterval = 30000;
  private isProcessing = false;
  private isRunning = false;
  private lastWorkerRun: Date | null = null;
  private lastSuccessfulPublish: Date | null = null;

  constructor(
    private readonly queueRepository: QueueRepository,
    private readonly retryService: RetryService,
    private readonly publishingService: PublishingService,
    private readonly prisma: PrismaService,
    private readonly subscriptionTransitionWorker: SubscriptionTransitionWorker
  ) {}

  onModuleInit() {
    this.logger.log("Starting Adaptive Queue Worker poller...");
    this.isRunning = true;
    this.scheduleNextPoll(1000);
  }

  onModuleDestroy() {
    this.isRunning = false;
    if (this.pollTimeout) {
      clearTimeout(this.pollTimeout);
      this.pollTimeout = null;
    }
  }

  private scheduleNextPoll(delayMs: number) {
    if (!this.isRunning) return;
    if (this.pollTimeout) {
      clearTimeout(this.pollTimeout);
    }
    this.lastPollingInterval = delayMs;
    this.pollTimeout = setTimeout(() => {
      this.pollAndProcessJobs();
    }, delayMs);
  }

  async getHealthStatus() {
    const failedJobsCount = await this.prisma.queueJob.count({
      where: { status: QueueStatus.FAILED },
    });
    const totalJobsCount = await this.prisma.queueJob.count();
    const failedJobRate = totalJobsCount > 0 ? (failedJobsCount / totalJobsCount) * 100 : 0;

    let health: "HEALTHY" | "DEGRADED" | "FAILED" = "HEALTHY";
    if (failedJobRate > 25) {
      health = "DEGRADED";
    }
    if (failedJobRate > 50) {
      health = "FAILED";
    }

    return {
      status: health,
      lastWorkerRun: this.lastWorkerRun,
      lastSuccessfulPublish: this.lastSuccessfulPublish,
      failedJobRate,
      lastPollingInterval: this.lastPollingInterval,
    };
  }

  async pollAndProcessJobs() {
    if (this.isProcessing) {
      return;
    }
    this.isProcessing = true;
    this.lastWorkerRun = new Date();
    let jobsCount = 0;

    try {
      // 1. Fetch pending jobs ready to execute
      const jobs = await this.queueRepository.findPendingJobsToProcess(50);
      jobsCount = jobs.length;
      if (jobs.length > 0) {
        this.logger.log(`Queue Worker found ${jobs.length} jobs to process.`);
      }

      for (const job of jobs) {
        try {
          await this.processJobSafely(job);
        } catch (jobErr) {
          this.logger.error(`Error processing job ${job.id}: ${jobErr.message}`, jobErr.stack);
        }
      }
    } catch (err) {
      this.logger.error(`Queue worker polling loop failed: ${err.message}`, err.stack);
    } finally {
      this.isProcessing = false;
      const nextDelay = jobsCount > 0 ? 5000 : 30000;
      this.scheduleNextPoll(nextDelay);
    }
  }

  private async processJobSafely(job: QueueJob) {
    // 2. Lock job to PROCESSING status using optimistic locking update
    let lockedJob: QueueJob;
    try {
      lockedJob = await this.prisma.queueJob.update({
        where: {
          id: job.id,
          status: QueueStatus.PENDING, // Enforce state lock
        },
        data: {
          status: QueueStatus.PROCESSING,
          startedAt: new Date(),
        },
      });
    } catch (lockErr) {
      // If the row update fails, it means another thread picked it up
      this.logger.warn(`Job ${job.id} already picked up by another worker instance.`);
      return;
    }

    // 3. Process according to type
    try {
      switch (lockedJob.type) {
        case QueueType.PUBLISH_POST:
          await this.handlePublishPost(lockedJob);
          break;
        case QueueType.REFRESH_TOKEN:
          await this.handleRefreshToken(lockedJob);
          break;
        case QueueType.GENERATE_THUMBNAIL:
          await this.handleGenerateThumbnail(lockedJob);
          break;
        case QueueType.GARBAGE_CLEANUP:
          await this.handleGarbageCleanup(lockedJob);
          break;
        case QueueType.SUBSCRIPTION_TRANSITION:
          await this.subscriptionTransitionWorker.process(lockedJob);
          break;
        default:
          throw new Error(`Unsupported job type: ${lockedJob.type}`);
      }
    } catch (execErr: any) {
      this.logger.error(`Job ${lockedJob.id} execution failed: ${execErr.message}`);
      if (execErr && execErr.result) {
        await this.retryService.handlePublishJobFailure(lockedJob, execErr.result);
      } else {
        await this.retryService.handleJobFailure(lockedJob, execErr.message);
      }
    }
  }

  private async handlePublishPost(job: QueueJob) {
    const payload = job.payload as { postId: string; destinationId: string; scheduleVersion: number };

    // Fetch the post
    const post = await this.prisma.post.findUnique({
      where: { id: payload.postId },
    });

    if (!post) {
      throw new Error("Post record no longer exists");
    }

    // TD-014: Check schedule versioning. If version changed, cancel this stale job!
    if (post.scheduleVersion !== payload.scheduleVersion) {
      await this.prisma.queueJob.update({
        where: { id: job.id },
        data: {
          status: QueueStatus.CANCELLED,
          finishedAt: new Date(),
          lastError: `Stale schedule version (job v${payload.scheduleVersion} vs post v${post.scheduleVersion})`,
        },
      });
      return;
    }

    // Check if post was cancelled
    if (post.status === PostStatus.CANCELLED) {
      await this.prisma.queueJob.update({
        where: { id: job.id },
        data: {
          status: QueueStatus.CANCELLED,
          finishedAt: new Date(),
          lastError: "Publish job skipped: Post schedule has been cancelled",
        },
      });
      return;
    }

    // Update status to PUBLISHING
    await this.prisma.$transaction(async (tx) => {
      await tx.post.update({
        where: { id: post.id },
        data: { status: PostStatus.PUBLISHING },
      });
    });

    // Execute mock publish
    const result = await this.publishingService.publishPost(payload.postId, payload.destinationId);

    if (result.success) {
      const finishedAt = new Date();
      this.lastSuccessfulPublish = finishedAt;

      await this.prisma.$transaction(async (tx) => {
        // Update job to SUCCESS
        await tx.queueJob.update({
          where: { id: job.id },
          data: {
            status: QueueStatus.SUCCESS,
            finishedAt,
          },
        });

        // Update post destination
        await tx.postDestination.update({
          where: { id: payload.destinationId },
          data: {
            status: DestinationStatus.PUBLISHED,
            publishedAt: finishedAt,
          },
        });

        // Check if all destinations are published/finished
        const allDests = await tx.postDestination.findMany({
          where: { postId: post.id },
        });

        const anyQueuedOrPublishing = allDests.some(
          (d) => d.status === DestinationStatus.QUEUED || d.status === DestinationStatus.PUBLISHING || d.status === DestinationStatus.PENDING || d.status === DestinationStatus.RETRYING
        );

        if (!anyQueuedOrPublishing) {
          const allSucceeded = allDests.every((d) => d.status === DestinationStatus.PUBLISHED);
          const anySucceeded = allDests.some((d) => d.status === DestinationStatus.PUBLISHED || d.status === DestinationStatus.PARTIALLY_PUBLISHED);
          const nextPostStatus = allSucceeded ? PostStatus.PUBLISHED : (anySucceeded ? PostStatus.PARTIALLY_PUBLISHED : PostStatus.FAILED);

          await tx.post.update({
            where: { id: post.id },
            data: { status: nextPostStatus },
          });

          // Trigger first comments posting if post published successfully
          if (allSucceeded) {
            await this.enqueueCommentsForPost(tx, post.id, job.userId);
          }
        }
      });
    } else {
      throw new PublishingJobException(result);
    }
  }

  private async enqueueCommentsForPost(tx: any, postId: string, userId: string) {
    const comments = await tx.postComment.findMany({
      where: { postId, status: "PENDING" },
      orderBy: { commentOrder: "asc" },
    });

    for (const comment of comments) {
      // Simulate comment post directly or queue it (for MVP, we simulate comments immediately)
      await tx.postComment.update({
        where: { id: comment.id },
        data: { status: "POSTED", updatedAt: new Date() },
      });
    }
  }

  private async handleRefreshToken(job: QueueJob) {
    const payload = job.payload as { accountId: string };
    this.logger.log(`Refreshing OAuth token credentials for account ${payload.accountId}...`);

    // Simulated network processing latency
    await new Promise((r) => setTimeout(r, 1000));

    // Update social account status/timestamps
    await this.prisma.socialAccount.update({
      where: { id: payload.accountId },
      data: {
        lastSyncAt: new Date(),
        status: "ACTIVE",
      },
    });

    await this.prisma.queueJob.update({
      where: { id: job.id },
      data: {
        status: QueueStatus.SUCCESS,
        finishedAt: new Date(),
      },
    });
  }

  private async handleGenerateThumbnail(job: QueueJob) {
    const payload = job.payload as { galleryId: string };
    this.logger.log(`Generating image thumbnail for gallery asset ${payload.galleryId}...`);

    // Simulate thumbnail rendering
    await new Promise((r) => setTimeout(r, 1500));

    const gallery = await this.prisma.gallery.findUnique({
      where: { id: payload.galleryId },
    });

    if (gallery) {
      await this.prisma.gallery.update({
        where: { id: gallery.id },
        data: {
          thumbnailPath: gallery.storagePath.replace(/\.[^/.]+$/, "") + "_thumb.jpg",
          status: GalleryStatus.ACTIVE,
        },
      });
    }

    await this.prisma.queueJob.update({
      where: { id: job.id },
      data: {
        status: QueueStatus.SUCCESS,
        finishedAt: new Date(),
      },
    });
  }

  private async handleGarbageCleanup(job: QueueJob) {
    const payload = job.payload as { galleryId: string };
    this.logger.log(`Performing soft-delete physical garbage cleanup for gallery asset ${payload.galleryId}...`);

    // Fetch and remove database record
    const gallery = await this.prisma.gallery.findUnique({
      where: { id: payload.galleryId },
    });

    if (gallery) {
      // In production, we'd delete the file from the filesystem. Here we clean up the db row.
      await this.prisma.gallery.delete({
        where: { id: gallery.id },
      });
    }

    await this.prisma.queueJob.update({
      where: { id: job.id },
      data: {
        status: QueueStatus.SUCCESS,
        finishedAt: new Date(),
      },
    });
  }
}
