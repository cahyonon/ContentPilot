import { Injectable, Logger, BadRequestException, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../../../database/prisma.service";
import { ProviderRegistryService } from "./provider-registry.service";
import { ProviderCircuitBreakerService } from "./provider-circuit-breaker.service";
import { DestinationStatus, PostStatus } from "@prisma/client";
import { PublishRequest } from "../interfaces/publish-request.interface";
import { PublishResult } from "../interfaces/publish-result.interface";
import * as crypto from "crypto";

@Injectable()
export class PublisherService {
  private readonly logger = new Logger(PublisherService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly registry: ProviderRegistryService,
    private readonly circuitBreaker: ProviderCircuitBreakerService,
  ) {}

  async publishDestination(
    destinationId: string,
    jobScheduleVersion?: number,
    jobIdempotencyKey?: string
  ): Promise<PublishResult> {
    const overallStart = Date.now();
    this.logger.log(`Starting publishing process for destination: ${destinationId}`);
// providerLatencyMs will be calculated after provider call

    // 1. Load Destination
    const destination = await this.prisma.postDestination.findUnique({
      where: { id: destinationId },
    });
    if (!destination) {
      throw new NotFoundException(`PostDestination with ID ${destinationId} not found`);
    }

    if (destination.status === DestinationStatus.PUBLISHED) {
      this.logger.warn(`Duplicate publish attempt blocked for destination ${destination.id}`);
      // Compute idempotency data for the duplicate event
      const rawKey = `${destination.postId}_${destination.id}_${destination.platform}_${destination.socialAccountId || ""}`;
      const calculatedKey = crypto.createHash("sha256").update(rawKey).digest("hex");
      await this.prisma.publishTimelineEvent.create({
        data: {
          destinationId,
          eventType: "PUBLISH_DUPLICATE",
          message: "Duplicate publish attempt blocked – destination already published.",
          metadata: {
            providerLatencyMs: Math.max(Date.now() - overallStart, 1),
            idempotencyKey: calculatedKey,
            duplicateId: destination.id,
          },
        },
      });
      await this.prisma.postDestination.update({
        where: { id: destinationId },
        data: {
          status: DestinationStatus.PUBLISHED,
          errorCode: null,
          errorMessage: null,
          providerLatencyMs: Math.max(Date.now() - overallStart, 1),
        },
      });
      return {
        success: true,
        duplicate: true,
        skipped: true,
        reason: "DUPLICATE_PUBLISH",
      };
    }

    // Generate idempotency key
    const rawKey = `${destination.postId}_${destination.id}_${destination.platform}_${destination.socialAccountId || ""}`;
    const calculatedKey = crypto.createHash("sha256").update(rawKey).digest("hex");

    // Check if another destination has already published this payload
    const duplicate = await this.prisma.postDestination.findFirst({
      where: {
        idempotencyKey: calculatedKey,
        status: DestinationStatus.PUBLISHED,
        id: { not: destinationId },
      },
    });

    if (duplicate) {
      this.logger.warn(`Duplicate publish detected via idempotency key: ${calculatedKey}. Aborting.`);
      await this.prisma.postDestination.update({
        where: { id: destinationId },
        data: {
          status: DestinationStatus.PUBLISHED,
          errorCode: null,
          errorMessage: null,
          idempotencyKey: calculatedKey,
          providerLatencyMs: Math.max(Date.now() - overallStart, 1),
        },
      });

      await this.prisma.publishTimelineEvent.create({
        data: {
          destinationId,
          eventType: "PUBLISH_DUPLICATE",
          message: "Duplicate publish attempt blocked – destination already published.",
          metadata: { idempotencyKey: calculatedKey, duplicateId: duplicate.id, providerLatencyMs: Math.max(Date.now() - overallStart, 1) },
        },
      });

      return {
        success: false,
        errorCode: "DUPLICATE_PUBLISH",
        errorMessage: "Aborted duplicate publish to protect platform consistency",
      };
    }

    // Atomic update status to PUBLISHING only if it is currently QUEUED, PENDING, DRAFT, or RETRYING
    const lockResult = await this.prisma.postDestination.updateMany({
      where: {
        id: destinationId,
        status: { in: [DestinationStatus.QUEUED, DestinationStatus.PENDING, DestinationStatus.DRAFT, DestinationStatus.RETRYING] },
      },
      data: {
        status: DestinationStatus.PUBLISHING,
        publishAttempt: { increment: 1 },
        idempotencyKey: calculatedKey,
      },
    });

    if (lockResult.count === 0) {
      this.logger.warn(`Destination ${destinationId} is already being processed or published. Skipping.`);
      const currentDest = await this.prisma.postDestination.findUnique({
        where: { id: destinationId },
      });
      return {
        success: currentDest?.status === DestinationStatus.PUBLISHED,
        platformPostId: currentDest?.platformPostId || undefined,
        platformPostUrl: currentDest?.platformPostUrl || undefined,
        errorCode: currentDest?.errorCode || undefined,
        errorMessage: currentDest?.errorMessage || undefined,
      };
    }

    const updatedDestForAttempt = await this.prisma.postDestination.findUnique({
      where: { id: destinationId },
    });
    const currentAttempt = updatedDestForAttempt?.publishAttempt || 1;

    // Create PUBLISH_STARTED timeline event
    await this.prisma.publishTimelineEvent.create({
      data: {
        destinationId,
        eventType: "PUBLISH_STARTED",
        message: `Publishing attempt #${currentAttempt} started for platform ${destination.platform}`,
        metadata: {
          attempt: currentAttempt,
          platform: destination.platform,
          idempotencyKey: calculatedKey,
        },
      },
    });

    // 2. Load Post
    const post = await this.prisma.post.findUnique({
      where: { id: destination.postId },
    });
    if (!post) {
      const latency = Date.now() - overallStart;
      await this.markAsFailed(destinationId, "POST_NOT_FOUND", "Associated Post not found", undefined, latency);
      return { success: false, errorCode: "POST_NOT_FOUND", errorMessage: "Post not found" };
    }

    // Write start audit log
    await this.writeAuditLog(
      "POST_PUBLISH_STARTED",
      destination,
      null,
      "Publishing started",
      post.userId
    );

    // Schedule Version validation
    if (jobScheduleVersion !== undefined && post.scheduleVersion !== jobScheduleVersion) {
      this.logger.warn(`Schedule version mismatch. Job version: ${jobScheduleVersion}, Post version: ${post.scheduleVersion}. Cancelling.`);
      await this.prisma.postDestination.update({
        where: { id: destinationId },
        data: {
          status: DestinationStatus.CANCELLED,
          errorCode: "STALE_VERSION",
          errorMessage: "Version mismatch",
        },
      });
      await this.writeAuditLog(
        "POST_PUBLISH_FAILED",
        destination,
        { success: false, errorCode: "STALE_VERSION", errorMessage: "Version mismatch" },
        "Publishing cancelled due to version mismatch",
        post.userId
      );
      return { success: false, errorCode: "STALE_VERSION", errorMessage: "Version mismatch" };
    }

    // 3. Load Social Account
    let account = null;
    if (destination.socialAccountId) {
      account = await this.prisma.socialAccount.findUnique({
        where: { id: destination.socialAccountId },
      });
    } else {
      account = await this.prisma.socialAccount.findFirst({
        where: {
          userId: post.userId,
          platform: destination.platform,
          status: "ACTIVE",
        },
      });
    }

    if (!account) {
      const latency = Date.now() - overallStart;
      await this.markAsFailed(destinationId, "ACCOUNT_NOT_FOUND", "No social account found for destination platform", post.userId, latency);
      return { success: false, errorCode: "ACCOUNT_NOT_FOUND", errorMessage: "Social account not found" };
    }

    // Account Active check
    if (account.status !== "ACTIVE") {
      const latency = Date.now() - overallStart;
      await this.markAsFailed(destinationId, "ACCOUNT_INACTIVE", "Social account is inactive", post.userId, latency);
      return { success: false, errorCode: "ACCOUNT_INACTIVE", errorMessage: "Social account is inactive" };
    }

    const adapter = this.registry.get(destination.platform);

    // Check validation via adapter
    const isValid = await adapter.validateAccount(account);
    if (!isValid) {
      const latency = Date.now() - overallStart;
      await this.markAsFailed(destinationId, "TOKEN_EXPIRED", "Access token is invalid or expired", post.userId, latency);
      return { success: false, errorCode: "TOKEN_EXPIRED", errorMessage: "Access token is invalid or expired" };
    }

    // Check token expiry field if present and try to refresh
    if (account.tokenExpiresAt && account.tokenExpiresAt < new Date()) {
      try {
        await adapter.refreshToken(account);
      } catch (err) {
        const latency = Date.now() - overallStart;
        await this.markAsFailed(destinationId, "TOKEN_EXPIRED", "Token expired and refresh failed", post.userId, latency);
        return { success: false, errorCode: "TOKEN_EXPIRED", errorMessage: "Token expired and refresh failed" };
      }
    }

    // 4. Construct request
    const idempotencyKey = jobIdempotencyKey || `pub_${destinationId}_v${post.scheduleVersion}`;
    const mediaUrls = post.mediaUrl ? [post.mediaUrl] : [];

    const publishRequest: PublishRequest = {
      postId: post.id,
      destinationId: destination.id,
      socialAccountId: account.id,
      caption: post.caption,
      mediaUrls,
      scheduleVersion: post.scheduleVersion,
      idempotencyKey,
    };

    // Circuit Breaker Integration
    await this.circuitBreaker.recoverIfCooldownElapsed(destination.platform, destination.id, post.userId);
    const cbCheck = await this.circuitBreaker.canExecute(destination.platform);

    if (cbCheck.state === "OPEN") {
      await this.prisma.postDestination.update({
        where: { id: destinationId },
        data: {
          status: DestinationStatus.FAILED,
          errorCode: "PROVIDER_CIRCUIT_OPEN",
          errorMessage: "Publishing blocked because provider circuit is OPEN.",
        },
      });
      await this.prisma.publishTimelineEvent.create({
        data: {
          destinationId,
          eventType: "PROVIDER_REQUEST_BLOCKED",
          message: "Publishing blocked because provider circuit is OPEN.",
          metadata: { platform: destination.platform, state: cbCheck.state },
        },
      });
      await this.writeAuditLog(
        "PROVIDER_CIRCUIT_BLOCK",
        destination,
        null,
        "Publishing blocked because provider circuit is OPEN.",
        post.userId
      );
      return {
        success: false,
        errorCode: "PROVIDER_CIRCUIT_OPEN",
        errorMessage: "Publishing blocked because provider circuit is OPEN.",
      };
    }

    // 5. Call ProviderAdapter.publish()
    let result: PublishResult;
    try {
      result = await adapter.publish(publishRequest);
      const providerLatencyMs = Math.max(Date.now() - overallStart, 1);
      
      if (result.success) {
        await this.circuitBreaker.recordSuccess(destination.platform, destinationId, post.userId, providerLatencyMs);
      } else {
        await this.circuitBreaker.recordFailure(destination.platform, destinationId, post.userId, providerLatencyMs);
      }
    } catch (error: any) {
      const providerLatencyMs = Math.max(Date.now() - overallStart, 1);
      await this.circuitBreaker.recordFailure(destination.platform, destinationId, post.userId, providerLatencyMs);
      
      result = {
        success: false,
        errorCode: "UNEXPECTED_ERROR",
        errorMessage: error?.message || "An unexpected error occurred during publishing",
      };
    }
    const providerLatencyMs = Math.max(Date.now() - overallStart, 1);

    // 6. Update PostDestination & Write AuditLog based on result
    if (result.success) {
      await this.prisma.postDestination.update({
        where: { id: destinationId },
        data: {
          status: DestinationStatus.PUBLISHED,
          platformPostId: result.platformPostId,
          platformPostUrl: result.platformPostUrl,
          publishedAt: new Date(),
          errorCode: null,
          errorMessage: null,
          providerResponse: (result.rawResponse as any) || null,
          providerMetadata: (result.providerMetadata as any) || null,
          providerLatencyMs: providerLatencyMs,
        },
      });

      // Create PUBLISH_SUCCESS timeline event
      await this.prisma.publishTimelineEvent.create({
        data: {
          destinationId,
          eventType: "PUBLISH_SUCCESS",
          message: `Published successfully to ${destination.platform}. Post ID: ${result.platformPostId}`,
          metadata: {
            platformPostId: result.platformPostId,
            platformPostUrl: result.platformPostUrl,
            providerLatencyMs,
          },
        },
      });

      await this.writeAuditLog(
        "POST_PUBLISH_SUCCESS",
        destination,
        result,
        "Post published successfully",
        post.userId
      );
    } else {
      await this.prisma.postDestination.update({
        where: { id: destinationId },
        data: {
          status: DestinationStatus.FAILED,
          errorCode: result.errorCode || "PUBLISHING_FAILED",
          errorMessage: result.errorMessage || "Publishing failed",
          retryCount: { increment: 1 },
          providerResponse: (result.rawResponse as any) || null,
          providerMetadata: (result.providerMetadata as any) || null,
          providerLatencyMs: providerLatencyMs,
        },
      });

      await this.writeAuditLog(
        "POST_PUBLISH_FAILED",
        destination,
        result,
        `Post publishing failed: ${result.errorMessage}`,
        post.userId
      );
    }

    return result;
  }

  private async markAsFailed(
    destinationId: string,
    errorCode: string,
    errorMessage: string,
    userId?: string,
    latencyMs?: number
  ) {
    const destination = await this.prisma.postDestination.update({
      where: { id: destinationId },
      data: {
        status: DestinationStatus.FAILED,
        errorCode,
        errorMessage,
        providerLatencyMs: latencyMs,
      },
    });

    await this.prisma.publishTimelineEvent.create({
      data: {
        destinationId,
        eventType: "PUBLISH_FAILED",
        message: `Failed validation: ${errorMessage}`,
        metadata: { errorCode, errorMessage, providerLatencyMs: latencyMs },
      },
    });

    if (errorCode === "TOKEN_EXPIRED" || errorCode === "TOKEN_REVOKED") {
      await this.prisma.publishTimelineEvent.create({
        data: {
          destinationId,
          eventType: "TOKEN_EXPIRED",
          message: `OAuth token is expired or revoked.`,
          metadata: { errorCode, errorMessage, providerLatencyMs: latencyMs },
        },
      });
    }

    await this.writeAuditLog(
      "POST_PUBLISH_FAILED",
      destination,
      { success: false, errorCode, errorMessage },
      `Failed validation: ${errorMessage}`,
      userId
    );
  }

  private async writeAuditLog(
    action: string,
    destination: any,
    result: PublishResult | null,
    message: string,
    userId?: string
  ) {
    try {
      await this.prisma.auditLog.create({
        data: {
          actorId: userId || "00000000-0000-0000-0000-000000000000",
          actorRole: "SYSTEM",
          action,
          resourceType: "PostDestination",
          resourceId: destination.id,
          metadata: {
            postId: destination.postId,
            destinationId: destination.id,
            socialAccountId: destination.socialAccountId,
            platform: destination.platform,
            platformPostId: result?.platformPostId || destination.platformPostId || "",
            platformPostUrl: result?.platformPostUrl || destination.platformPostUrl || "",
            errorCode: result?.errorCode || destination.errorCode || "",
            errorMessage: result?.errorMessage || destination.errorMessage || "",
            message,
          },
        },
      });
    } catch (err) {
      this.logger.error("Failed to write publishing audit log", err);
    }
  }

  async deletePost(destinationId: string): Promise<void> {
    const destination = await this.prisma.postDestination.findUnique({
      where: { id: destinationId },
    });
    if (!destination || !destination.platformPostId) {
      return;
    }

    // Load post to get user id for audit trail
    const post = await this.prisma.post.findUnique({
      where: { id: destination.postId },
    });

    const adapter = this.registry.get(destination.platform);
    await adapter.deletePost(destination.platformPostId);

    await this.prisma.postDestination.update({
      where: { id: destinationId },
      data: {
        platformPostId: null,
        platformPostUrl: null,
        status: DestinationStatus.CANCELLED,
      },
    });

    await this.prisma.auditLog.create({
      data: {
        actorId: post?.userId || "00000000-0000-0000-0000-000000000000",
        actorRole: "SYSTEM",
        action: "POST_DELETED",
        resourceType: "PostDestination",
        resourceId: destination.id,
        metadata: {
          postId: destination.postId,
          destinationId: destination.id,
          socialAccountId: destination.socialAccountId,
          platform: destination.platform,
          platformPostId: destination.platformPostId,
        },
      },
    });
  }
}
