import { NestFactory } from "@nestjs/core";
import { AppModule } from "../apps/api/src/app.module";
import { PrismaService } from "../apps/api/src/database/prisma.service";
import { WorkerService } from "../apps/api/src/modules/queue/worker.service";
import { QueueStatus, QueueType, PostStatus, DestinationStatus } from "@prisma/client";

async function main() {
  console.log("=========================================");
  console.log("🏃 STARTING SPRINT 09.1.1 PUBLISHING HARDENING TEST SUITE");
  console.log("=========================================");

  const app = await NestFactory.createApplicationContext(AppModule);
  const prisma = app.get(PrismaService);
  const workerService = app.get(WorkerService);

  // Stop polling loop to prevent interference during tests
  await workerService.onModuleDestroy();

  // Setup test user
  const userEmail = `hardening-user-${Math.random().toString(36).substring(7)}@contentpilot.io`;
  const FREE_PLAN_ID = "00000000-0000-0000-0000-000000000001";
  
  const user = await prisma.user.create({
    data: {
      email: userEmail,
      passwordHash: "dummy-hash",
      role: "USER",
      fullName: "Hardening User",
      country: "US",
      timezone: "UTC",
      language: "en",
      currency: "USD",
      planId: FREE_PLAN_ID,
    },
  });

  console.log(`Created test user: ${user.id}`);

  // Create active social accounts
  const fbAccount = await prisma.socialAccount.create({
    data: {
      userId: user.id,
      platform: "FACEBOOK",
      providerUserId: `fb_${Math.random().toString(36).substring(7)}`,
      providerUsername: "fb_user",
      accessTokenEncrypted: "enc",
      status: "ACTIVE",
    },
  });

  const ttAccount = await prisma.socialAccount.create({
    data: {
      userId: user.id,
      platform: "TIKTOK",
      providerUserId: `tt_${Math.random().toString(36).substring(7)}`,
      providerUsername: "tt_user",
      accessTokenEncrypted: "enc",
      status: "ACTIVE",
    },
  });

  // -------------------------------------------------------------
  // SCENARIO 1: Partial Publishing (Facebook Success, TikTok Failed)
  // -------------------------------------------------------------
  console.log("\n--- Scenario 1: Partial Publishing Support ---");
  const post1 = await prisma.post.create({
    data: {
      userId: user.id,
      caption: "Partial publish test [MOCK_TOKEN_EXPIRED]", // TikTok will fail, Facebook succeeds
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

  const destTt = await prisma.postDestination.create({
    data: {
      postId: post1.id,
      platform: "TIKTOK",
      platformAccountId: ttAccount.providerUserId,
      socialAccountId: ttAccount.id,
      status: DestinationStatus.QUEUED,
    },
  });

  // Create queue jobs for both
  const jobFb = await prisma.queueJob.create({
    data: {
      userId: user.id,
      postId: post1.id,
      destinationId: destFb.id,
      type: QueueType.PUBLISH_POST,
      status: QueueStatus.PENDING,
      scheduledAtUtc: new Date(),
      maxRetry: 4,
      payload: {
        postId: post1.id,
        destinationId: destFb.id,
        scheduleVersion: 1,
      },
    },
  });

  const jobTt = await prisma.queueJob.create({
    data: {
      userId: user.id,
      postId: post1.id,
      destinationId: destTt.id,
      type: QueueType.PUBLISH_POST,
      status: QueueStatus.PENDING,
      scheduledAtUtc: new Date(),
      maxRetry: 4,
      payload: {
        postId: post1.id,
        destinationId: destTt.id,
        scheduleVersion: 1,
      },
    },
  });

  console.log("  Running Facebook job...");
  await (workerService as any).processJobSafely(jobFb);

  console.log("  Running TikTok job...");
  await (workerService as any).processJobSafely(jobTt);

  // Check statuses
  const updatedDestFb = await prisma.postDestination.findUnique({ where: { id: destFb.id } });
  const updatedDestTt = await prisma.postDestination.findUnique({ where: { id: destTt.id } });
  const updatedPost1 = await prisma.post.findUnique({ where: { id: post1.id } });

  console.log(`  Facebook destination status: ${updatedDestFb?.status}`);
  console.log(`  TikTok destination status: ${updatedDestTt?.status}`);
  console.log(`  Post aggregate status: ${updatedPost1?.status}`);

  if (updatedDestFb?.status !== DestinationStatus.PUBLISHED) {
    throw new Error("Scenario 1 Failed: Facebook destination should be PUBLISHED");
  }
  if (updatedDestTt?.status !== DestinationStatus.FAILED) {
    throw new Error("Scenario 1 Failed: TikTok destination should be FAILED");
  }
  if (updatedPost1?.status !== PostStatus.PARTIALLY_PUBLISHED) {
    throw new Error("Scenario 1 Failed: Post aggregate status should be PARTIALLY_PUBLISHED");
  }
  console.log("✅ Scenario 1 Passed");

  // -------------------------------------------------------------
  // SCENARIO 2: Intelligent Retry Hints (RATE_LIMIT -> retryable=true)
  // -------------------------------------------------------------
  console.log("\n--- Scenario 2: Retryable Error Hint (RATE_LIMIT) ---");
  const post2 = await prisma.post.create({
    data: {
      userId: user.id,
      caption: "Retryable check [MOCK_RATE_LIMIT]",
      status: PostStatus.SCHEDULED,
      scheduleVersion: 1,
    },
  });

  const dest2 = await prisma.postDestination.create({
    data: {
      postId: post2.id,
      platform: "FACEBOOK",
      platformAccountId: fbAccount.providerUserId,
      socialAccountId: fbAccount.id,
      status: DestinationStatus.QUEUED,
    },
  });

  const job2 = await prisma.queueJob.create({
    data: {
      userId: user.id,
      postId: post2.id,
      destinationId: dest2.id,
      type: QueueType.PUBLISH_POST,
      status: QueueStatus.PENDING,
      scheduledAtUtc: new Date(),
      maxRetry: 4,
      payload: {
        postId: post2.id,
        destinationId: dest2.id,
        scheduleVersion: 1,
      },
    },
  });

  await (workerService as any).processJobSafely(job2);

  const retriedJob = await prisma.queueJob.findUnique({ where: { id: job2.id } });
  const retriedDest = await prisma.postDestination.findUnique({ where: { id: dest2.id } });

  console.log(`  Job status: ${retriedJob?.status}`);
  console.log(`  Destination status: ${retriedDest?.status}`);
  console.log(`  Suggested retry scheduled run: ${retriedJob?.scheduledAtUtc}`);

  if (retriedJob?.status !== QueueStatus.RETRYING || retriedDest?.status !== DestinationStatus.RETRYING) {
    throw new Error("Scenario 2 Failed: Job and destination status should be RETRYING");
  }

  // Next run time should be roughly 5 minutes (300 seconds) from now
  const timeDiffSec = (retriedJob.scheduledAtUtc.getTime() - Date.now()) / 1000;
  console.log(`  Suggested retry delay: ${Math.round(timeDiffSec)} seconds`);
  if (timeDiffSec < 290 || timeDiffSec > 310) {
    throw new Error("Scenario 2 Failed: Suggested retry delay was not set to 300 seconds");
  }
  console.log("✅ Scenario 2 Passed");

  // -------------------------------------------------------------
  // SCENARIO 3: Non-Retryable Failure (TOKEN_REVOKED -> retryable=false)
  // -------------------------------------------------------------
  console.log("\n--- Scenario 3: Non-Retryable Error Hint (TOKEN_REVOKED) ---");
  const post3 = await prisma.post.create({
    data: {
      userId: user.id,
      caption: "Non-retryable check [MOCK_TOKEN_REVOKED]",
      status: PostStatus.SCHEDULED,
      scheduleVersion: 1,
    },
  });

  const dest3 = await prisma.postDestination.create({
    data: {
      postId: post3.id,
      platform: "FACEBOOK",
      platformAccountId: fbAccount.providerUserId,
      socialAccountId: fbAccount.id,
      status: DestinationStatus.QUEUED,
    },
  });

  const job3 = await prisma.queueJob.create({
    data: {
      userId: user.id,
      postId: post3.id,
      destinationId: dest3.id,
      type: QueueType.PUBLISH_POST,
      status: QueueStatus.PENDING,
      scheduledAtUtc: new Date(),
      maxRetry: 4,
      payload: {
        postId: post3.id,
        destinationId: dest3.id,
        scheduleVersion: 1,
      },
    },
  });

  await (workerService as any).processJobSafely(job3);

  const failedJob = await prisma.queueJob.findUnique({ where: { id: job3.id } });
  const failedDest = await prisma.postDestination.findUnique({ where: { id: dest3.id } });

  console.log(`  Job status: ${failedJob?.status}`);
  console.log(`  Destination status: ${failedDest?.status}`);

  if (failedJob?.status !== QueueStatus.FAILED || failedDest?.status !== DestinationStatus.FAILED) {
    throw new Error("Scenario 3 Failed: Job and destination status should be FAILED (not retried)");
  }
  console.log("✅ Scenario 3 Passed");

  // -------------------------------------------------------------
  // SCENARIO 4: Provider Metadata Preservation
  // -------------------------------------------------------------
  console.log("\n--- Scenario 4: Provider Metadata Preservation ---");
  const responseData = updatedDestFb?.providerResponse as any;
  const metadataData = updatedDestFb?.providerMetadata as any;

  console.log("  Saved providerResponse:", JSON.stringify(responseData));
  console.log("  Saved providerMetadata:", JSON.stringify(metadataData));

  if (!responseData || !responseData.page_id || !metadataData || metadataData.platformPostId !== updatedDestFb?.platformPostId) {
    throw new Error("Scenario 4 Failed: providerResponse or providerMetadata was not stored or structured correctly");
  }
  console.log("✅ Scenario 4 Passed");

  // Cleanup
  console.log("\n🧹 Cleaning up test data...");
  await prisma.queueJob.deleteMany({
    where: { userId: user.id },
  });
  await prisma.postDestination.deleteMany({
    where: { postId: { in: [post1.id, post2.id, post3.id] } },
  });
  await prisma.post.deleteMany({
    where: { id: { in: [post1.id, post2.id, post3.id] } },
  });
  await prisma.socialAccount.deleteMany({
    where: { userId: user.id },
  });
  await prisma.user.delete({
    where: { id: user.id },
  });
  console.log("🧹 Cleanup complete.");

  console.log("\n=========================================");
  console.log("🎉 ALL SPRINT 09.1.1 HARDENING TESTS PASSED SUCCESSFULLY!");
  console.log("=========================================");

  await app.close();
}

main().catch((err) => {
  console.error("\n❌ SPRINT 09.1.1 HARDENING TESTS FAILED:");
  console.error(err);
  process.exit(1);
});
