import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../../database/prisma.service";
import { QueueService } from "./queue.service";
import { QueueStatus, QueueType, PostStatus, DestinationStatus } from "@prisma/client";

@Injectable()
export class SchedulerService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly queueService: QueueService
  ) {}

  async syncPostJobs(postId: string, userId: string) {
    // We use a transaction to guarantee atomicity and prevent concurrency issues
    return this.prisma.$transaction(async (tx) => {
      // 1. Fetch post with destinations
      const post = await tx.post.findUnique({
        where: { id: postId },
        include: { postDestinations: true },
      });

      if (!post) {
        throw new NotFoundException("Post not found");
      }

      // 2. Cancel any existing PENDING or RETRYING publish jobs for this post
      await tx.queueJob.updateMany({
        where: {
          postId: post.id,
          status: { in: [QueueStatus.PENDING, QueueStatus.RETRYING] },
          type: QueueType.PUBLISH_POST,
        },
        data: {
          status: QueueStatus.CANCELLED,
          finishedAt: new Date(),
        },
      });

      // 3. If post status is not SCHEDULED, stop here (we just cancelled the old ones)
      if (post.status !== PostStatus.SCHEDULED) {
        // Update all destinations to PENDING/QUEUED if not published
        await tx.postDestination.updateMany({
          where: {
            postId: post.id,
            status: { not: DestinationStatus.PUBLISHED },
          },
          data: {
            status: DestinationStatus.PENDING,
          },
        });
        return;
      }

      // 4. Increment the schedule version
      const newVersion = post.scheduleVersion + 1;
      await tx.post.update({
        where: { id: post.id },
        data: { scheduleVersion: newVersion },
      });

      if (!post.scheduleAtUtc) {
        return;
      }

      // 5. Create a new PUBLISH_POST job for each destination
      for (const dest of post.postDestinations) {
        // Skip if already published
        if (dest.status === DestinationStatus.PUBLISHED) {
          continue;
        }

        const idempotencyKey = `${post.id}_${dest.id}_v${newVersion}`;
        const payload = {
          version: 1,
          schemaVersion: 1,
          publishingVersion: 1,
          postId: post.id,
          destinationId: dest.id,
          scheduleVersion: newVersion,
        };

        // Create the queue job (via transaction connection context helper)
        await tx.queueJob.create({
          data: {
            userId,
            postId: post.id,
            destinationId: dest.id,
            type: QueueType.PUBLISH_POST,
            status: QueueStatus.PENDING,
            payload: payload as any,
            scheduledAtUtc: post.scheduleAtUtc,
            maxRetry: 4,
            idempotencyKey,
          },
        });

        // Set destination status to QUEUED
        await tx.postDestination.update({
          where: { id: dest.id },
          data: { status: DestinationStatus.QUEUED },
        });
      }
    });
  }
}
