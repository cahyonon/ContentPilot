import { NestFactory } from "@nestjs/core";
import { AppModule } from "../apps/api/src/app.module";
import { PublisherService } from "../apps/api/src/modules/publishing/services/publisher.service";
import { PrismaService } from "../apps/api/src/database/prisma.service";
import { DestinationStatus, PostStatus } from "@prisma/client";

async function main() {
  console.log("=========================================");
  console.log("🏃 STARTING SPRINT 09.1 PUBLISHING E2E VERIFICATION TEST SUITE");
  console.log("=========================================");

  const app = await NestFactory.createApplicationContext(AppModule);
  const publisher = app.get(PublisherService);
  const prisma = app.get(PrismaService);

  // Setup test user
  const userEmail = `test-pub-user-${Math.random().toString(36).substring(7)}@contentpilot.io`;
  const FREE_PLAN_ID = "00000000-0000-0000-0000-000000000001";
  
  const user = await prisma.user.create({
    data: {
      email: userEmail,
      passwordHash: "dummy-hash",
      role: "USER",
      fullName: "Test Publishing User",
      country: "US",
      timezone: "UTC",
      language: "en",
      currency: "USD",
      planId: FREE_PLAN_ID,
    },
  });

  console.log(`Created test user: ${user.id}`);

  // Setup social accounts
  const facebookAccount = await prisma.socialAccount.create({
    data: {
      userId: user.id,
      platform: "FACEBOOK",
      providerUserId: `fb_${Math.random().toString(36).substring(7)}`,
      providerUsername: "fb_user",
      accessTokenEncrypted: "encrypted_token",
      status: "ACTIVE",
    },
  });

  const instagramAccount = await prisma.socialAccount.create({
    data: {
      userId: user.id,
      platform: "INSTAGRAM",
      providerUserId: `ig_${Math.random().toString(36).substring(7)}`,
      providerUsername: "ig_user",
      accessTokenEncrypted: "encrypted_token",
      status: "ACTIVE",
    },
  });

  const tiktokAccount = await prisma.socialAccount.create({
    data: {
      userId: user.id,
      platform: "TIKTOK",
      providerUserId: `tt_${Math.random().toString(36).substring(7)}`,
      providerUsername: "tt_user",
      accessTokenEncrypted: "encrypted_token",
      status: "ACTIVE",
    },
  });

  console.log("Created social accounts (Facebook, Instagram, TikTok)");

  // -----------------------------------------
  // Scenario 1: Facebook Publish Success
  // -----------------------------------------
  console.log("\nScenario 1: Queue -> Facebook -> Success");
  const post1 = await prisma.post.create({
    data: {
      userId: user.id,
      caption: "Hello Facebook [MOCK_SUCCESS]",
      status: PostStatus.DRAFT,
      scheduleVersion: 1,
    },
  });

  const dest1 = await prisma.postDestination.create({
    data: {
      postId: post1.id,
      platform: "FACEBOOK",
      platformAccountId: facebookAccount.providerUserId,
      socialAccountId: facebookAccount.id,
      status: DestinationStatus.QUEUED,
    },
  });

  console.log(`  Calling publishDestination for Facebook destination: ${dest1.id}`);
  const result1 = await publisher.publishDestination(dest1.id, 1);
  console.log("  Result:", result1);

  // Check state
  const updatedDest1 = await prisma.postDestination.findUnique({ where: { id: dest1.id } });
  console.log("  Destination status:", updatedDest1?.status);
  console.log("  PlatformPostId:", updatedDest1?.platformPostId);
  console.log("  PlatformPostUrl:", updatedDest1?.platformPostUrl);

  if (updatedDest1?.status !== DestinationStatus.PUBLISHED || !updatedDest1.platformPostId) {
    throw new Error("Scenario 1 Failed: Destination should be PUBLISHED with platformPostId");
  }

  // Check AuditLog
  const auditLogs1 = await prisma.auditLog.findMany({
    where: {
      action: "POST_PUBLISH_SUCCESS",
      resourceId: dest1.id,
    },
  });
  console.log("  Audit logs found:", auditLogs1.length);
  if (auditLogs1.length === 0) {
    throw new Error("Scenario 1 Failed: Audit log for POST_PUBLISH_SUCCESS was not created");
  }
  console.log("✅ Scenario 1 Passed");

  // -----------------------------------------
  // Scenario 2: Instagram Publish Rate Limit
  // -----------------------------------------
  console.log("\nScenario 2: Queue -> Instagram -> RATE_LIMIT");
  const post2 = await prisma.post.create({
    data: {
      userId: user.id,
      caption: "Hello Instagram [MOCK_RATE_LIMIT]",
      status: PostStatus.DRAFT,
      scheduleVersion: 1,
    },
  });

  const dest2 = await prisma.postDestination.create({
    data: {
      postId: post2.id,
      platform: "INSTAGRAM",
      platformAccountId: instagramAccount.providerUserId,
      socialAccountId: instagramAccount.id,
      status: DestinationStatus.QUEUED,
    },
  });

  console.log(`  Calling publishDestination for Instagram destination: ${dest2.id}`);
  const result2 = await publisher.publishDestination(dest2.id, 1);
  console.log("  Result:", result2);

  const updatedDest2 = await prisma.postDestination.findUnique({ where: { id: dest2.id } });
  console.log("  Destination status:", updatedDest2?.status);
  console.log("  ErrorCode:", updatedDest2?.errorCode);
  console.log("  ErrorMessage:", updatedDest2?.errorMessage);

  if (updatedDest2?.status !== DestinationStatus.FAILED || updatedDest2.errorCode !== "RATE_LIMIT") {
    throw new Error("Scenario 2 Failed: Destination should be FAILED with errorCode RATE_LIMIT");
  }

  const auditLogs2 = await prisma.auditLog.findMany({
    where: {
      action: "POST_PUBLISH_FAILED",
      resourceId: dest2.id,
    },
  });
  console.log("  Audit logs found:", auditLogs2.length);
  if (auditLogs2.length === 0) {
    throw new Error("Scenario 2 Failed: Audit log for POST_PUBLISH_FAILED was not created");
  }
  const meta2 = auditLogs2[0].metadata as any;
  if (meta2.errorCode !== "RATE_LIMIT") {
    throw new Error("Scenario 2 Failed: Audit log metadata should contain errorCode RATE_LIMIT");
  }
  console.log("✅ Scenario 2 Passed");

  // -----------------------------------------
  // Scenario 3: TikTok Publish Token Expired
  // -----------------------------------------
  console.log("\nScenario 3: Queue -> TikTok -> TOKEN_EXPIRED");
  const post3 = await prisma.post.create({
    data: {
      userId: user.id,
      caption: "Hello TikTok [MOCK_TOKEN_EXPIRED]",
      status: PostStatus.DRAFT,
      scheduleVersion: 1,
    },
  });

  const dest3 = await prisma.postDestination.create({
    data: {
      postId: post3.id,
      platform: "TIKTOK",
      platformAccountId: tiktokAccount.providerUserId,
      socialAccountId: tiktokAccount.id,
      status: DestinationStatus.QUEUED,
    },
  });

  console.log(`  Calling publishDestination for TikTok destination: ${dest3.id}`);
  const result3 = await publisher.publishDestination(dest3.id, 1);
  console.log("  Result:", result3);

  const updatedDest3 = await prisma.postDestination.findUnique({ where: { id: dest3.id } });
  console.log("  Destination status:", updatedDest3?.status);
  console.log("  ErrorCode:", updatedDest3?.errorCode);

  if (updatedDest3?.status !== DestinationStatus.FAILED || updatedDest3.errorCode !== "TOKEN_EXPIRED") {
    throw new Error("Scenario 3 Failed: Destination should be FAILED with errorCode TOKEN_EXPIRED");
  }

  const auditLogs3 = await prisma.auditLog.findMany({
    where: {
      action: "POST_PUBLISH_FAILED",
      resourceId: dest3.id,
    },
  });
  console.log("  Audit logs found:", auditLogs3.length);
  if (auditLogs3.length === 0) {
    throw new Error("Scenario 3 Failed: Audit log for POST_PUBLISH_FAILED was not created");
  }
  console.log("✅ Scenario 3 Passed");

  // -----------------------------------------
  // Scenario 4: Concurrency & Idempotency Check
  // -----------------------------------------
  console.log("\nScenario 4: 5 Parallel Publishing Jobs");
  const post4 = await prisma.post.create({
    data: {
      userId: user.id,
      caption: "Parallel Publish Test [MOCK_SUCCESS]",
      status: PostStatus.DRAFT,
      scheduleVersion: 1,
    },
  });

  const dest4 = await prisma.postDestination.create({
    data: {
      postId: post4.id,
      platform: "FACEBOOK",
      platformAccountId: facebookAccount.providerUserId,
      socialAccountId: facebookAccount.id,
      status: DestinationStatus.QUEUED,
    },
  });

  console.log(`  Triggering 5 parallel calls for Destination ID: ${dest4.id}`);
  const parallelCalls = Array.from({ length: 5 }).map(() =>
    publisher.publishDestination(dest4.id, 1)
  );

  const parallelResults = await Promise.all(parallelCalls);
  console.log("  Parallel execution completed. Results:", parallelResults.map(r => r.success));

  // Check how many actually published (success) vs skipped
  const finalDest4 = await prisma.postDestination.findUnique({ where: { id: dest4.id } });
  console.log("  Final destination status:", finalDest4?.status);
  if (finalDest4?.status !== DestinationStatus.PUBLISHED) {
    throw new Error("Scenario 4 Failed: Destination was not published successfully");
  }

  // Count start publish audit logs for dest4
  const startLogs4 = await prisma.auditLog.findMany({
    where: {
      action: "POST_PUBLISH_STARTED",
      resourceId: dest4.id,
    },
  });
  console.log("  Started logs count:", startLogs4.length);
  if (startLogs4.length !== 1) {
    throw new Error(`Scenario 4 Failed: Expected exactly 1 started publish log, got ${startLogs4.length}`);
  }

  const successLogs4 = await prisma.auditLog.findMany({
    where: {
      action: "POST_PUBLISH_SUCCESS",
      resourceId: dest4.id,
    },
  });
  console.log("  Success logs count:", successLogs4.length);
  if (successLogs4.length !== 1) {
    throw new Error(`Scenario 4 Failed: Expected exactly 1 success publish log, got ${successLogs4.length}`);
  }
  console.log("✅ Scenario 4 Passed");

  // Clean up test data
  console.log("\n🧹 Cleaning up test data...");
  await prisma.postDestination.deleteMany({
    where: { postId: { in: [post1.id, post2.id, post3.id, post4.id] } },
  });
  await prisma.post.deleteMany({
    where: { id: { in: [post1.id, post2.id, post3.id, post4.id] } },
  });
  await prisma.socialAccount.deleteMany({
    where: { userId: user.id },
  });
  await prisma.user.delete({
    where: { id: user.id },
  });
  console.log("🧹 Cleanup complete.");

  console.log("\n=========================================");
  console.log("🎉 ALL SPRINT 09.1 PUBLISHING VERIFICATION TEST CASES PASSED SUCCESSFULLY!");
  console.log("=========================================");

  await app.close();
}

main().catch((err) => {
  console.error("\n❌ E2E VERIFICATION TEST FAILED:");
  console.error(err);
  process.exit(1);
});
