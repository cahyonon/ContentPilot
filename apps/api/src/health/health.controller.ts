import { Controller, Get } from "@nestjs/common";
import { ApiTags, ApiOperation } from "@nestjs/swagger";
import { PrismaService } from "../database/prisma.service";
import { WorkerService } from "../modules/queue/worker.service";
import { ProviderMetricsService } from "../modules/publishing/services/provider-metrics.service";
import { QueueStatus, QueueType, PostStatus, DestinationStatus } from "@prisma/client";
import * as crypto from "crypto";

@ApiTags("System")
@Controller("health")
export class HealthController {
  constructor(
    private prisma: PrismaService,
    private workerService: WorkerService,
    private metricsService: ProviderMetricsService,
  ) {}

  @Get()
  @ApiOperation({ summary: "Perform simple platform service diagnostics" })
  async check() {
    let dbStatus = "up";
    try {
      await this.prisma.$queryRaw`SELECT 1`;
    } catch (e) {
      dbStatus = "down";
    }

    return {
      status: dbStatus === "up" ? "ok" : "error",
      timestamp: new Date().toISOString(),
      services: {
        database: dbStatus,
        api: "up"
      }
    };
  }


  @Get("test")
  @ApiOperation({ summary: "Run E2E Observability Verification Tests" })
  async runTest() {
    const logs: string[] = [];
    const log = (msg: string) => {
      console.log(msg);
      logs.push(msg);
    };

    log("=========================================");
    log("🏃 RUNNING SPRINT 09.1.2 OBSERVABILITY E2E TEST SUITE");
    log("=========================================");

    const prisma = this.prisma;
    const workerService = this.workerService;
    const metricsService = this.metricsService;

    let user: any = null;
    let fbAccount: any = null;
    let ttAccount: any = null;
    const userEmail = `observability-user-${Math.random().toString(36).substring(7)}@contentpilot.io`;
    const FREE_PLAN_ID = "00000000-0000-0000-0000-000000000001";

    try {
      // Find or create plan to avoid foreign key errors
      let planId = FREE_PLAN_ID;
      const existingPlan = await prisma.plan.findFirst();
      if (existingPlan) {
        planId = existingPlan.id;
      } else {
        const newPlan = await prisma.plan.create({
          data: {
            id: FREE_PLAN_ID,
            name: "Free Test Plan",
            priceUsd: 0,
            priceIdr: 0,
            accountsQuota: 3,
            storageQuotaBytes: 100 * 1024 * 1024,
            features: [],
          },
        });
        planId = newPlan.id;
      }

      user = await prisma.user.create({
        data: {
          email: userEmail,
          passwordHash: "dummy-hash",
          role: "USER",
          fullName: "Telemetry Tester",
          country: "US",
          timezone: "UTC",
          language: "en",
          currency: "USD",
          planId,
        },
      });

      log(`Created test user: ${user.id}`);

      fbAccount = await prisma.socialAccount.create({
        data: {
          userId: user.id,
          platform: "FACEBOOK",
          providerUserId: `fb_${Math.random().toString(36).substring(7)}`,
          providerUsername: "fb_telemetry",
          accessTokenEncrypted: "enc",
          status: "ACTIVE",
        },
      });

      ttAccount = await prisma.socialAccount.create({
        data: {
          userId: user.id,
          platform: "TIKTOK",
          providerUserId: `tt_${Math.random().toString(36).substring(7)}`,
          providerUsername: "tt_telemetry",
          accessTokenEncrypted: "enc",
          status: "ACTIVE",
        },
      });
      // -------------------------------------------------------------
      // TEST SCENARIO 1: Latency, Attempts, publishedAt & Timeline Logging
      // -------------------------------------------------------------
      log("\n--- Scenario 1: Telemetry Persistence & Timeline Logging ---");
      const post1 = await prisma.post.create({
        data: {
          userId: user.id,
          caption: "Observability Telemetry Post",
          status: PostStatus.SCHEDULED,
          scheduleVersion: 1,
        },
      });

      const destFb = await prisma.postDestination.create({
        data: {
          postId: post1.id,
          platform: "FACEBOOK",
          platformAccountId: fbAccount.providerUserId,
          socialAccountId: fbAccount.id,
          status: DestinationStatus.QUEUED,
        },
      });

      const jobFb = await prisma.queueJob.create({
        data: {
          userId: user.id,
          postId: post1.id,
          destinationId: destFb.id,
          type: QueueType.PUBLISH_POST,
          status: QueueStatus.PENDING,
          scheduledAtUtc: new Date(),
          maxRetry: 4,
          idempotencyKey: crypto.randomUUID(),
          payload: {
            postId: post1.id,
            destinationId: destFb.id,
            scheduleVersion: 1,
          },
        },
      });

      log("  Executing Facebook publish task...");
      await (workerService as any).processJobSafely(jobFb);

      // Retrieve post destination parameters post-publishing
      const verifiedDestFb = (await prisma.postDestination.findUnique({
        where: { id: destFb.id },
        include: {
          publishTimelineEvents: true,
        } as any,
      })) as any;

      log(`  Destination status: ${verifiedDestFb?.status}`);
      log(`  Destination publishedAt: ${verifiedDestFb?.publishedAt}`);
      log(`  Destination providerLatencyMs: ${verifiedDestFb?.providerLatencyMs} ms`);
      log(`  Destination publishAttempt count: ${verifiedDestFb?.publishAttempt}`);

      if (verifiedDestFb?.status !== DestinationStatus.PUBLISHED) {
        throw new Error("Scenario 1 Failed: Destination is not PUBLISHED");
      }
      if (!verifiedDestFb.publishedAt) {
        throw new Error("Scenario 1 Failed: publishedAt timestamp was not captured");
      }
      if (typeof verifiedDestFb.providerLatencyMs !== "number" || verifiedDestFb.providerLatencyMs <= 0) {
        throw new Error("Scenario 1 Failed: providerLatencyMs was not recorded correctly");
      }
      if (verifiedDestFb.publishAttempt !== 1) {
        throw new Error("Scenario 1 Failed: publishAttempt count should be 1");
      }

      // Verify that timeline events exist
      log(`  Recorded timeline events count: ${verifiedDestFb.publishTimelineEvents?.length || 0}`);
      const eventTypes = (verifiedDestFb.publishTimelineEvents || []).map((e: any) => e.eventType);
      log(`  Recorded timeline events: ${eventTypes.join(" -> ")}`);

      if (!eventTypes.includes("PUBLISH_STARTED") || !eventTypes.includes("PUBLISH_SUCCESS")) {
        throw new Error("Scenario 1 Failed: Timeline should contain PUBLISH_STARTED and PUBLISH_SUCCESS events");
      }
      log("✅ Scenario 1 Passed");

      // -------------------------------------------------------------
      // TEST SCENARIO 2: Exact-Once Idempotency Enforcement
      // -------------------------------------------------------------
      log("\n--- Scenario 2: Duplicate Publish Protection (Idempotency) ---");
      const post2 = await prisma.post.create({
        data: {
          userId: user.id,
          caption: "Idempotency test post",
          status: PostStatus.SCHEDULED,
          scheduleVersion: 1,
        },
      });

      const destTt = await prisma.postDestination.create({
        data: {
          postId: post2.id,
          platform: "TIKTOK",
          platformAccountId: ttAccount.providerUserId,
          socialAccountId: ttAccount.id,
          status: DestinationStatus.QUEUED,
        },
      });

      const jobTt1 = await prisma.queueJob.create({
        data: {
          userId: user.id,
          postId: post2.id,
          destinationId: destTt.id,
          type: QueueType.PUBLISH_POST,
          status: QueueStatus.PENDING,
          scheduledAtUtc: new Date(),
          maxRetry: 4,
          idempotencyKey: crypto.randomUUID(),
          payload: {
            postId: post2.id,
            destinationId: destTt.id,
            scheduleVersion: 1,
          },
        },
      });

      // Run the TikTok publishing job once
      log("  Executing first TikTok publish task...");
      await (workerService as any).processJobSafely(jobTt1);

      const finalDestTt1 = (await prisma.postDestination.findUnique({
        where: { id: destTt.id },
      })) as any;

      if (!finalDestTt1?.idempotencyKey) {
        throw new Error("Scenario 2 Failed: First publication attempt did not write idempotencyKey in DB");
      }
      log(`  Generated Idempotency Key: ${finalDestTt1.idempotencyKey}`);

      // Create a second job with a new idempotency key for the queue job, but targeting the same destination.
      const jobTt2 = await prisma.queueJob.create({
        data: {
          userId: user.id,
          postId: post2.id,
          destinationId: destTt.id,
          type: QueueType.PUBLISH_POST,
          status: QueueStatus.PENDING,
          scheduledAtUtc: new Date(),
          maxRetry: 4,
          payload: {
            postId: post2.id,
            destinationId: destTt.id,
            scheduleVersion: 1,
          },
          idempotencyKey: crypto.randomUUID(),
        },
      });

      log("  Executing duplicate TikTok publish task (simulation)...");
      await (workerService as any).processJobSafely(jobTt2);

      // Retrieve the destination again and read the timeline
      const finalDestTt2 = (await prisma.postDestination.findUnique({
        where: { id: destTt.id },
        include: {
          publishTimelineEvents: true,
        } as any,
      })) as any;

      const timelineEvts2 = (finalDestTt2?.publishTimelineEvents || []).map((e: any) => e.eventType);
      log(`  Destination status after duplicate publish: ${finalDestTt2?.status}`);
      log(`  Updated timeline events: ${timelineEvts2.join(" -> ")}`);

      // Ensure that the duplication was caught and didn't result in dual publications
      const duplicateEvt = (finalDestTt2?.publishTimelineEvents || []).find((e: any) => e.message.includes("Duplicate publish attempt blocked"));
      if (!duplicateEvt) {
        throw new Error("Scenario 2 Failed: Duplicate publish attempt was not intercepted by the idempotency guard");
      }
      log("✅ Scenario 2 Passed");

      // -------------------------------------------------------------
      // TEST SCENARIO 3: Rate Limits & Failure Timelines
      // -------------------------------------------------------------
      log("\n--- Scenario 3: Failure Auditing & Timeline Flow ---");
      const post3 = await prisma.post.create({
        data: {
          userId: user.id,
          caption: "Rate Limit Trigger [MOCK_RATE_LIMIT]",
          status: PostStatus.SCHEDULED,
          scheduleVersion: 1,
        },
      });

      const destFail = await prisma.postDestination.create({
        data: {
          postId: post3.id,
          platform: "FACEBOOK",
          platformAccountId: fbAccount.providerUserId,
          socialAccountId: fbAccount.id,
          status: DestinationStatus.QUEUED,
        },
      });

      const jobFail = await prisma.queueJob.create({
        data: {
          userId: user.id,
          postId: post3.id,
          destinationId: destFail.id,
          type: QueueType.PUBLISH_POST,
          status: QueueStatus.PENDING,
          scheduledAtUtc: new Date(),
          maxRetry: 4,
          idempotencyKey: crypto.randomUUID(),
          payload: {
            postId: post3.id,
            destinationId: destFail.id,
            scheduleVersion: 1,
          },
        },
      });

      log("  Executing job triggering rate limits...");
      await (workerService as any).processJobSafely(jobFail);

      const finalDestFail = (await prisma.postDestination.findUnique({
        where: { id: destFail.id },
        include: {
          publishTimelineEvents: true,
        } as any,
      })) as any;

      log(`  Destination status: ${finalDestFail?.status}`);
      log(`  Destination attempts: ${finalDestFail?.publishAttempt}`);
      
      const timelineEvtsFail = (finalDestFail?.publishTimelineEvents || []).map((e: any) => e.eventType);
      log(`  Recorded failure timeline events: ${timelineEvtsFail.join(" -> ")}`);

      if (finalDestFail?.status !== DestinationStatus.RETRYING) {
        throw new Error("Scenario 3 Failed: Destination should be in RETRYING status due to mock rate limit");
      }
      if (!timelineEvtsFail.includes("RATE_LIMITED") || !timelineEvtsFail.includes("RETRY_SCHEDULED")) {
        throw new Error("Scenario 3 Failed: Timeline should contain RATE_LIMITED and RETRY_SCHEDULED audit entries");
      }
      log("✅ Scenario 3 Passed");

      // -------------------------------------------------------------
      // TEST SCENARIO 4: ProviderMetricsService Aggregation Verification
      // -------------------------------------------------------------
      log("\n--- Scenario 4: Admin Reporting & Metrics Aggregation ---");
      const fbMetrics = await metricsService.getPlatformMetrics("FACEBOOK");
      log(`  Facebook metrics response: ${JSON.stringify(fbMetrics, null, 2)}`);

      if (!fbMetrics) {
        throw new Error("Scenario 4 Failed: Could not fetch metrics for FACEBOOK");
      }
      if (fbMetrics.totalPublished < 1) {
        throw new Error("Scenario 4 Failed: Expected totalPublished for FACEBOOK to be at least 1");
      }
      if (fbMetrics.rateLimitCount < 1) {
        throw new Error("Scenario 4 Failed: Expected rateLimitCount for FACEBOOK to be at least 1");
      }
      if (fbMetrics.avgLatency <= 0) {
        throw new Error("Scenario 4 Failed: Expected avgLatency to be recorded and greater than 0");
      }

      const allMetrics = await metricsService.getAllPlatformMetrics();
      log(`  Global platform metrics profiles fetched: ${allMetrics.length}`);
      if (allMetrics.length === 0) {
        throw new Error("Scenario 4 Failed: getAllPlatformMetrics returned empty list");
      }
      log("✅ Scenario 4 Passed");

      return {
        success: true,
        message: "ALL SPRINT 09.1.2 OBSERVABILITY E2E TESTS PASSED!",
        logs,
      };
    } catch (err: any) {
      log(`❌ TEST FAILED: ${err.message}`);
      return {
        success: false,
        message: `TEST FAILED: ${err.message}`,
        logs,
      };
    } finally {
      if (user && user.id) {
        log("\n🧹 Initiating teardown & cleanup of database test records...");
        try {
          await (prisma as any).publishTimelineEvent.deleteMany({
            where: { destination: { post: { userId: user.id } } },
          }).catch(() => {});
          await prisma.queueJob.deleteMany({
            where: { userId: user.id },
          });
          await prisma.postDestination.deleteMany({
            where: { post: { userId: user.id } },
          });
          await prisma.post.deleteMany({
            where: { userId: user.id },
          });
          await prisma.socialAccount.deleteMany({
            where: { userId: user.id },
          });
          await prisma.user.delete({
            where: { id: user.id },
          });
          log("🧹 Cleanup completed.");
        } catch (cleanErr: any) {
          log(`🧹 Cleanup error: ${cleanErr.message}`);
        }
      }
    }
  }
}
