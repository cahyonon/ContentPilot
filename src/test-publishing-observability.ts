import { NestFactory } from "@nestjs/core";
import { AppModule } from "../apps/api/src/app.module";
import { PrismaService } from "../apps/api/src/database/prisma.service";
import { WorkerService } from "../apps/api/src/modules/queue/worker.service";
import { ProviderMetricsService } from "../apps/api/src/modules/publishing/services/provider-metrics.service";
import { QueueStatus, QueueType, PostStatus, DestinationStatus } from "@prisma/client";
import * as crypto from "crypto";

async function main() {
  console.log("=========================================");
  console.log("🏃 RUNNING SPRINT 09.1.2 OBSERVABILITY E2E TEST SUITE");
  console.log("=========================================");

  const app = await NestFactory.createApplicationContext(AppModule);
  const prisma = app.get(PrismaService);
  const workerService = app.get(WorkerService);
  const metricsService = app.get(ProviderMetricsService);

  // Disable worker polling during E2E test execution to avoid concurrency overlaps
  await workerService.onModuleDestroy();

  // Create test environment user
  const userEmail = `observability-user-${Math.random().toString(36).substring(7)}@contentpilot.io`;
  const FREE_PLAN_ID = "00000000-0000-0000-0000-000000000001";
  
  const user = await prisma.user.create({
    data: {
      email: userEmail,
      passwordHash: "dummy-hash",
      role: "USER",
      fullName: "Telemetry Tester",
      country: "US",
      timezone: "UTC",
      language: "en",
      currency: "USD",
      planId: FREE_PLAN_ID,
    },
  });

  console.log(`Created test user: ${user.id}`);

  // Create active social account credentials
  const fbAccount = await prisma.socialAccount.create({
    data: {
      userId: user.id,
      platform: "FACEBOOK",
      providerUserId: `fb_${Math.random().toString(36).substring(7)}`,
      providerUsername: "fb_telemetry",
      accessTokenEncrypted: "enc",
      status: "ACTIVE",
    },
  });

  const ttAccount = await prisma.socialAccount.create({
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
  console.log("\n--- Scenario 1: Telemetry Persistence & Timeline Logging ---");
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

  console.log("  Executing Facebook publish task...");
  await (workerService as any).processJobSafely(jobFb);

  // Retrieve post destination parameters post-publishing
  const verifiedDestFb = (await prisma.postDestination.findUnique({
    where: { id: destFb.id },
    include: {
      publishTimelineEvents: true,
    } as any,
  })) as any;

  console.log(`  Destination status: ${verifiedDestFb?.status}`);
  console.log(`  Destination publishedAt: ${verifiedDestFb?.publishedAt}`);
  console.log(`  Destination providerLatencyMs: ${verifiedDestFb?.providerLatencyMs} ms`);
  console.log(`  Destination publishAttempt count: ${verifiedDestFb?.publishAttempt}`);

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
  console.log(`  Recorded timeline events count: ${verifiedDestFb.publishTimelineEvents?.length || 0}`);
  const eventTypes = (verifiedDestFb.publishTimelineEvents || []).map((e: any) => e.eventType);
  console.log("  Recorded timeline events:", eventTypes.join(" -> "));

  if (!eventTypes.includes("PUBLISH_STARTED") || !eventTypes.includes("PUBLISH_SUCCESS")) {
    throw new Error("Scenario 1 Failed: Timeline should contain PUBLISH_STARTED and PUBLISH_SUCCESS events");
  }
  console.log("✅ Scenario 1 Passed");

  // -------------------------------------------------------------
  // TEST SCENARIO 2: Exact-Once Idempotency Enforcement
  // -------------------------------------------------------------
  console.log("\n--- Scenario 2: Duplicate Publish Protection (Idempotency) ---");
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
  console.log("  Executing first TikTok publish task...");
  await (workerService as any).processJobSafely(jobTt1);

  const finalDestTt1 = (await prisma.postDestination.findUnique({
    where: { id: destTt.id },
  })) as any;

  if (!finalDestTt1?.idempotencyKey) {
    throw new Error("Scenario 2 Failed: First publication attempt did not write idempotencyKey in DB");
  }
  console.log(`  Generated Idempotency Key: ${finalDestTt1.idempotencyKey}`);

  // Create a second job with a new idempotency key for the queue job, but targeting the same destination.
  // The publisher will see that the destination already has an idempotencyKey and has been published,
  // blocking the second attempt.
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

  console.log("  Executing duplicate TikTok publish task (simulation)...");
  await (workerService as any).processJobSafely(jobTt2);

  // Retrieve the destination again and read the timeline
  const finalDestTt2 = (await prisma.postDestination.findUnique({
    where: { id: destTt.id },
    include: {
      publishTimelineEvents: true,
    } as any,
  })) as any;

  const timelineEvts2 = (finalDestTt2?.publishTimelineEvents || []).map((e: any) => e.eventType);
  console.log("  Destination status after duplicate publish:", finalDestTt2?.status);
  console.log("  Updated timeline events:", timelineEvts2.join(" -> "));

  // Ensure that the duplication was caught and didn't result in dual publications
  const duplicateEvt = (finalDestTt2?.publishTimelineEvents || []).find((e: any) => e.message.includes("Duplicate publish attempt blocked"));
  if (!duplicateEvt) {
    throw new Error("Scenario 2 Failed: Duplicate publish attempt was not intercepted by the idempotency guard");
  }
  console.log("✅ Scenario 2 Passed");

  // -------------------------------------------------------------
  // TEST SCENARIO 3: Rate Limits & Failure Timelines
  // -------------------------------------------------------------
  console.log("\n--- Scenario 3: Failure Auditing & Timeline Flow ---");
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

  console.log("  Executing job triggering rate limits...");
  await (workerService as any).processJobSafely(jobFail);

  const finalDestFail = (await prisma.postDestination.findUnique({
    where: { id: destFail.id },
    include: {
      publishTimelineEvents: true,
    } as any,
  })) as any;

  console.log(`  Destination status: ${finalDestFail?.status}`);
  console.log(`  Destination attempts: ${finalDestFail?.publishAttempt}`);
  
  const timelineEvtsFail = (finalDestFail?.publishTimelineEvents || []).map((e: any) => e.eventType);
  console.log("  Recorded failure timeline events:", timelineEvtsFail.join(" -> "));

  if (finalDestFail?.status !== DestinationStatus.RETRYING) {
    throw new Error("Scenario 3 Failed: Destination should be in RETRYING status due to mock rate limit");
  }
  if (!timelineEvtsFail.includes("RATE_LIMITED") || !timelineEvtsFail.includes("RETRY_SCHEDULED")) {
    throw new Error("Scenario 3 Failed: Timeline should contain RATE_LIMITED and RETRY_SCHEDULED audit entries");
  }
  console.log("✅ Scenario 3 Passed");

  // -------------------------------------------------------------
  // TEST SCENARIO 4: ProviderMetricsService Aggregation Verification
  // -------------------------------------------------------------
  console.log("\n--- Scenario 4: Admin Reporting & Metrics Aggregation ---");
  const fbMetrics = await metricsService.getPlatformMetrics("FACEBOOK");
  console.log("  Facebook metrics response:", JSON.stringify(fbMetrics, null, 2));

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
  console.log("  Global platform metrics profiles fetched:", allMetrics.length);
  if (allMetrics.length === 0) {
    throw new Error("Scenario 4 Failed: getAllPlatformMetrics returned empty list");
  }
  console.log("✅ Scenario 4 Passed");

  // -------------------------------------------------------------
  // TEST SCENARIO 5: Provider Circuit Breaker OPEN State
  // -------------------------------------------------------------
  console.log("\n--- Scenario 5: Provider failure x3 (Circuit OPEN) ---");
  const post5 = await prisma.post.create({
    data: {
      userId: user.id,
      caption: "Rate Limit Trigger [MOCK_RATE_LIMIT]",
      status: PostStatus.SCHEDULED,
      scheduleVersion: 1,
    },
  });

  const destFail5 = await prisma.postDestination.create({
    data: {
      postId: post5.id,
      platform: "YOUTUBE", // using youtube to avoid messing up facebook metrics from earlier
      platformAccountId: "yt_telemetry",
      socialAccountId: fbAccount.id, // any active account works
      status: DestinationStatus.QUEUED,
    },
  });

  // Since threshold is 3, let's run it 3 times.
  // We can just call PublisherService.publishDestination directly 3 times to simulate failures.
  const publisherService = app.get(require("../apps/api/src/modules/publishing/services/publisher.service").PublisherService);

  for (let i = 0; i < 3; i++) {
    // Reset status to queued for retry
    await prisma.postDestination.update({ where: { id: destFail5.id }, data: { status: DestinationStatus.QUEUED } });
    await publisherService.publishDestination(destFail5.id);
  }

  // After 3 failures, circuit should be OPEN
  const cbState = await prisma.providerCircuitBreaker.findUnique({ where: { platform: "YOUTUBE" } });
  if (cbState?.state !== "OPEN") {
    throw new Error(`Scenario 5 Failed: Circuit should be OPEN, got ${cbState?.state}`);
  }
  
  const tl5 = await prisma.publishTimelineEvent.findFirst({
    where: { destinationId: destFail5.id, eventType: "CIRCUIT_OPENED" },
  });
  if (!tl5) {
    throw new Error("Scenario 5 Failed: CIRCUIT_OPENED timeline event not found");
  }
  
  const audit5 = await prisma.auditLog.findFirst({
    where: { action: "PROVIDER_CIRCUIT_OPEN", resourceId: "YOUTUBE" },
  });
  if (!audit5) {
    throw new Error("Scenario 5 Failed: PROVIDER_CIRCUIT_OPEN audit log not found");
  }
  console.log("✅ Scenario 5 Passed");

  // -------------------------------------------------------------
  // TEST SCENARIO 6: Provider Circuit Breaker HALF_OPEN & CLOSED Recovery
  // -------------------------------------------------------------
  console.log("\n--- Scenario 6: After cooldown -> HALF_OPEN -> Success -> CLOSED ---");
  // Force cooldown elapsed
  await prisma.providerCircuitBreaker.update({
    where: { platform: "YOUTUBE" },
    data: { openedAt: new Date(Date.now() - 65000) }, // 65 seconds ago
  });

  // Successful publish
  await prisma.post.update({ where: { id: post5.id }, data: { caption: "Normal Successful Post" } });
  await prisma.postDestination.update({ where: { id: destFail5.id }, data: { status: DestinationStatus.QUEUED } });
  
  // This publish should trigger recoverIfCooldownElapsed (to HALF_OPEN) and then success (to CLOSED)
  await publisherService.publishDestination(destFail5.id);

  const cbState6 = await prisma.providerCircuitBreaker.findUnique({ where: { platform: "YOUTUBE" } });
  if (cbState6?.state !== "CLOSED") {
    throw new Error(`Scenario 6 Failed: Circuit should be CLOSED, got ${cbState6?.state}`);
  }

  const tl6_half = await prisma.publishTimelineEvent.findFirst({
    where: { destinationId: destFail5.id, eventType: "CIRCUIT_HALF_OPEN" },
  });
  if (!tl6_half) {
    throw new Error("Scenario 6 Failed: CIRCUIT_HALF_OPEN timeline event not found");
  }

  const tl6_closed = await prisma.publishTimelineEvent.findFirst({
    where: { destinationId: destFail5.id, eventType: "CIRCUIT_CLOSED" },
  });
  if (!tl6_closed) {
    throw new Error("Scenario 6 Failed: CIRCUIT_CLOSED timeline event not found");
  }

  const audit6 = await prisma.auditLog.findFirst({
    where: { action: "PROVIDER_CIRCUIT_RECOVERY", resourceId: "YOUTUBE" },
  });
  if (!audit6) {
    throw new Error("Scenario 6 Failed: PROVIDER_CIRCUIT_RECOVERY audit log not found");
  }
  console.log("✅ Scenario 6 Passed");

  // -------------------------------------------------------------
  // TEST SCENARIO 7: Provider Circuit Breaker Block Request When OPEN
  // -------------------------------------------------------------
  console.log("\n--- Scenario 7: Circuit already OPEN -> Publish Blocked ---");
  // Force OPEN
  await prisma.providerCircuitBreaker.update({
    where: { platform: "YOUTUBE" },
    data: { state: "OPEN", openedAt: new Date(), failureCount: 3 },
  });

  await prisma.postDestination.update({ where: { id: destFail5.id }, data: { status: DestinationStatus.QUEUED } });
  
  const result7 = await publisherService.publishDestination(destFail5.id);

  if (result7.errorCode !== "PROVIDER_CIRCUIT_OPEN") {
    throw new Error(`Scenario 7 Failed: Expected errorCode PROVIDER_CIRCUIT_OPEN, got ${result7.errorCode}`);
  }

  const dest7 = await prisma.postDestination.findUnique({ where: { id: destFail5.id } });
  if (dest7?.status !== "FAILED") {
    throw new Error(`Scenario 7 Failed: Destination status should be FAILED, got ${dest7?.status}`);
  }

  const tl7 = await prisma.publishTimelineEvent.findFirst({
    where: { destinationId: destFail5.id, eventType: "PROVIDER_REQUEST_BLOCKED" },
  });
  if (!tl7) {
    throw new Error("Scenario 7 Failed: PROVIDER_REQUEST_BLOCKED timeline event not found");
  }

  const audit7 = await prisma.auditLog.findFirst({
    where: { action: "PROVIDER_CIRCUIT_BLOCK", resourceId: destFail5.id },
  });
  if (!audit7) {
    throw new Error("Scenario 7 Failed: PROVIDER_CIRCUIT_BLOCK audit log not found");
  }
  console.log("✅ Scenario 7 Passed");

  // -------------------------------------------------------------
  // CLEANUP AND TEARDOWN
  // -------------------------------------------------------------
  console.log("\n🧹 Initiating teardown & cleanup of database test records...");
  await (prisma as any).publishTimelineEvent.deleteMany({
    where: { destination: { postId: { in: [post1.id, post2.id, post3.id, post5.id] } } },
  });
  await prisma.queueJob.deleteMany({
    where: { userId: user.id },
  });
  await prisma.postDestination.deleteMany({
    where: { postId: { in: [post1.id, post2.id, post3.id, post5.id] } },
  });
  await prisma.post.deleteMany({
    where: { id: { in: [post1.id, post2.id, post3.id, post5.id] } },
  });
  await prisma.socialAccount.deleteMany({
    where: { userId: user.id },
  });
  await prisma.user.delete({
    where: { id: user.id },
  });
  console.log("🧹 Cleanup completed.");

  console.log("\n=========================================");
  console.log("🎉 ALL OBSERVABILITY telemetries and guards validated successfully!");
  console.log("=========================================");

  await app.close();
}

main().catch((err) => {
  console.error("\n❌ OBSERVABILITY E2E TEST RUNNER ENCOUNTERED FAILURE:");
  console.error(err);
  process.exit(1);
});
