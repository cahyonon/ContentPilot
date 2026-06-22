import { PrismaClient } from "@prisma/client";
import * as jwt from "jsonwebtoken";
import * as bcrypt from "bcrypt";

const prisma = new PrismaClient();
const PORT = process.env.PORT || 3000;
const BASE_URL = `http://localhost:${PORT}`;
const JWT_SECRET = process.env.JWT_SECRET || "devsecretkey";
const FREE_PLAN_ID = "00000000-0000-0000-0000-000000000001";

// Helper to generate access tokens
function generateToken(user: { id: string; email: string; role: string }) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role, type: "access" },
    JWT_SECRET,
    { expiresIn: "15m" }
  );
}

async function main() {
  console.log("=========================================");
  console.log("🏃 STARTING SPRINT 08.1 E2E VERIFICATION TEST SUITE");
  console.log("=========================================");

  // Ensure test users exist in the database
  const passwordHash = await bcrypt.hash("password123", 10);

  // 1. ROOT user
  let rootUser = await prisma.user.findFirst({ where: { role: "ROOT" } });
  if (!rootUser) {
    rootUser = await prisma.user.create({
      data: {
        email: "root-test@contentpilot.io",
        passwordHash,
        role: "ROOT",
        fullName: "Test Root User",
        country: "US",
        timezone: "UTC",
        language: "en",
        currency: "USD",
        planId: FREE_PLAN_ID,
      },
    });
  }

  // 2. ADMIN user
  let adminUser = await prisma.user.findFirst({ where: { role: "ADMIN" } });
  if (!adminUser) {
    adminUser = await prisma.user.create({
      data: {
        email: "admin-test@contentpilot.io",
        passwordHash,
        role: "ADMIN",
        fullName: "Test Admin User",
        country: "US",
        timezone: "UTC",
        language: "en",
        currency: "USD",
        planId: FREE_PLAN_ID,
      },
    });
  }

  // 3. REGULAR USER
  let regularUser = await prisma.user.findFirst({ where: { role: "USER" } });
  if (!regularUser) {
    regularUser = await prisma.user.create({
      data: {
        email: "user-test@contentpilot.io",
        passwordHash,
        role: "USER",
        fullName: "Test Regular User",
        country: "US",
        timezone: "UTC",
        language: "en",
        currency: "USD",
        planId: FREE_PLAN_ID,
      },
    });
  }

  const rootToken = generateToken(rootUser);
  const adminToken = generateToken(adminUser);
  const userToken = generateToken(regularUser);

  // Clear existing ROOT_ACCESS_DENIED logs to start fresh
  await prisma.auditLog.deleteMany({
    where: { action: "ROOT_ACCESS_DENIED" },
  });

  // =========================================
  // PART 1: ROOTGUARD AUDIT VERIFICATION
  // =========================================
  console.log("\n🛡️ PART 1: RootGuard Audit Verification");
  console.log("-----------------------------------------");

  // Case 1: ADMIN → /admin (Expected: 403, AuditLog inserted)
  console.log("Case 1: ADMIN → /admin ...");
  const resAdmin = await fetch(`${BASE_URL}/admin`, {
    headers: {
      Authorization: `Bearer ${adminToken}`,
      "User-Agent": "TestAgent-Admin",
    },
  });
  console.log(`  Response status: ${resAdmin.status} (Expected: 403)`);
  if (resAdmin.status !== 403) {
    throw new Error(`Case 1 Failed: Expected status 403, got ${resAdmin.status}`);
  }

  const adminLogs = await prisma.auditLog.findMany({
    where: {
      action: "ROOT_ACCESS_DENIED",
      actorId: adminUser.id,
    },
  });
  console.log(`  Audit log count: ${adminLogs.length} (Expected: >= 1)`);
  if (adminLogs.length === 0) {
    throw new Error("Case 1 Failed: Audit log not inserted");
  }
  const adminMeta = adminLogs[0].metadata as any;
  console.log("  Audit log metadata verification:", {
    action: adminMeta.action,
    userId: adminMeta.userId,
    email: adminMeta.email,
    role: adminMeta.role,
    route: adminMeta.route,
    userAgent: adminMeta.userAgent,
  });
  if (
    adminMeta.action !== "ROOT_ACCESS_DENIED" ||
    adminMeta.userId !== adminUser.id ||
    adminMeta.email !== adminUser.email ||
    adminMeta.role !== "ADMIN" ||
    !adminMeta.route ||
    adminMeta.userAgent !== "TestAgent-Admin"
  ) {
    throw new Error("Case 1 Failed: Incorrect audit log metadata structure");
  }
  console.log("✅ Case 1: ADMIN -> /admin Passed");

  // Case 2: USER → /admin (Expected: 403, AuditLog inserted)
  console.log("\nCase 2: USER → /admin ...");
  const resUser = await fetch(`${BASE_URL}/admin`, {
    headers: {
      Authorization: `Bearer ${userToken}`,
      "User-Agent": "TestAgent-User",
    },
  });
  console.log(`  Response status: ${resUser.status} (Expected: 403)`);
  if (resUser.status !== 403) {
    throw new Error(`Case 2 Failed: Expected status 403, got ${resUser.status}`);
  }

  const userLogs = await prisma.auditLog.findMany({
    where: {
      action: "ROOT_ACCESS_DENIED",
      actorId: regularUser.id,
    },
  });
  console.log(`  Audit log count: ${userLogs.length} (Expected: >= 1)`);
  if (userLogs.length === 0) {
    throw new Error("Case 2 Failed: Audit log not inserted");
  }
  const userMeta = userLogs[0].metadata as any;
  if (
    userMeta.action !== "ROOT_ACCESS_DENIED" ||
    userMeta.userId !== regularUser.id ||
    userMeta.email !== regularUser.email ||
    userMeta.role !== "USER" ||
    userMeta.userAgent !== "TestAgent-User"
  ) {
    throw new Error("Case 2 Failed: Incorrect audit log metadata structure");
  }
  console.log("✅ Case 2: USER -> /admin Passed");

  // Case 3: ROOT → /admin (Expected: 200, No denial log)
  console.log("\nCase 3: ROOT → /admin ...");
  const resRoot = await fetch(`${BASE_URL}/admin`, {
    headers: {
      Authorization: `Bearer ${rootToken}`,
      "User-Agent": "TestAgent-Root",
    },
  });
  console.log(`  Response status: ${resRoot.status} (Expected: 200)`);
  if (resRoot.status !== 200) {
    throw new Error(`Case 3 Failed: Expected status 200, got ${resRoot.status}`);
  }

  const rootLogs = await prisma.auditLog.findMany({
    where: {
      action: "ROOT_ACCESS_DENIED",
      actorId: rootUser.id,
    },
  });
  console.log(`  Audit log count: ${rootLogs.length} (Expected: 0)`);
  if (rootLogs.length > 0) {
    throw new Error("Case 3 Failed: Denial log incorrectly inserted for ROOT user");
  }
  console.log("✅ Case 3: ROOT -> /admin Passed");


  // =========================================
  // PART 2: PLATFORM SECRET ACTIVE CONSTRAINT
  // =========================================
  console.log("\n🔑 PART 2: Platform Secret Active Constraint");
  console.log("-----------------------------------------");

  const provider = "TestProvider_" + Math.random().toString(36).substring(7);

  // Case 1: Rotate OpenAI Secret (Expected: only one active row)
  console.log(`Case 1: Rotate ${provider} Secret...`);
  // 1st rotation
  const rot1 = await fetch(`${BASE_URL}/admin/keys`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${rootToken}`,
    },
    body: JSON.stringify({
      provider,
      value: "secret-version-1",
      expiresAt: null,
    }),
  });
  if (rot1.status !== 201) {
    throw new Error(`Case 1: First rotation failed with status ${rot1.status}`);
  }

  // 2nd rotation
  const rot2 = await fetch(`${BASE_URL}/admin/keys`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${rootToken}`,
    },
    body: JSON.stringify({
      provider,
      value: "secret-version-2",
      expiresAt: null,
    }),
  });
  if (rot2.status !== 201) {
    throw new Error(`Case 1: Second rotation failed with status ${rot2.status}`);
  }

  // Check active secrets for provider in database
  const activeSecrets = await prisma.platformSecret.findMany({
    where: { provider, isActive: true },
  });
  console.log(`  Active secrets count: ${activeSecrets.length} (Expected: 1)`);
  if (activeSecrets.length !== 1) {
    throw new Error(`Case 1 Failed: Expected exactly 1 active secret, found ${activeSecrets.length}`);
  }
  console.log(`  Active secret version: ${activeSecrets[0].version} (Expected: 2)`);
  if (activeSecrets[0].version !== 2) {
    throw new Error(`Case 1 Failed: Expected active secret to be version 2, got ${activeSecrets[0].version}`);
  }
  console.log("✅ Case 1: Rotate Secret Passed");

  // Case 2: Parallel rotation requests (Expected: only one active row)
  console.log("\nCase 2: Parallel rotation requests...");
  const providerParallel = "TestProviderParallel_" + Math.random().toString(36).substring(7);

  // Send 5 parallel rotation requests
  console.log("  Sending 5 parallel rotation requests concurrently...");
  const parallelRequests = Array.from({ length: 5 }).map((_, idx) => {
    return fetch(`${BASE_URL}/admin/keys`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${rootToken}`,
      },
      body: JSON.stringify({
        provider: providerParallel,
        value: `parallel-secret-${idx}`,
        expiresAt: null,
      }),
    });
  });

  const parallelResponses = await Promise.all(parallelRequests);
  const statusCodes = parallelResponses.map((r) => r.status);
  console.log("  Parallel responses status codes:", statusCodes);

  // All should complete successfully because they serialize via pg_advisory_xact_lock
  const failedParallel = statusCodes.filter((c) => c !== 201);
  if (failedParallel.length > 0) {
    console.warn(`  Warning: ${failedParallel.length} parallel requests failed, checking final database state...`);
  }

  // Check database to ensure ONLY ONE active secret exists for providerParallel
  const activeParallelSecrets = await prisma.platformSecret.findMany({
    where: { provider: providerParallel, isActive: true },
  });
  console.log(`  Active secrets count: ${activeParallelSecrets.length} (Expected: 1)`);
  if (activeParallelSecrets.length !== 1) {
    throw new Error(`Case 2 Failed: Parallel writes created ${activeParallelSecrets.length} active secrets!`);
  }
  console.log("✅ Case 2: Parallel Rotation Passed");

  // Case 3: Rollback during failure (Expected: previous secret remains active)
  console.log("\nCase 3: Rollback during failure...");
  const providerRollback = "TestProviderRollback_" + Math.random().toString(36).substring(7);

  // 1. Create initial active secret
  await fetch(`${BASE_URL}/admin/keys`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${rootToken}`,
    },
    body: JSON.stringify({
      provider: providerRollback,
      value: "rollback-initial-secret",
      expiresAt: null,
    }),
  });

  const initialSecret = await prisma.platformSecret.findFirst({
    where: { provider: providerRollback, isActive: true },
  });
  if (!initialSecret) {
    throw new Error("Case 3 Setup Failed: Initial secret not created");
  }
  console.log(`  Initial active secret ID: ${initialSecret.id}`);

  // 2. Trigger rotation with invalid expiresAt date, causing DB insert failure & transaction rollback
  console.log("  Attempting rotation with invalid expiresAt (should fail & rollback)...");
  const failedRot = await fetch(`${BASE_URL}/admin/keys`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${rootToken}`,
    },
    body: JSON.stringify({
      provider: providerRollback,
      value: "new-value-that-should-rollback",
      expiresAt: "invalid-date-string-that-causes-postgres-error-on-insert",
    }),
  });
  console.log(`  Failed rotation response status: ${failedRot.status} (Expected: 400 or 500)`);

  // 3. Verify that the initial secret is STILL active and no other secret became active
  const postFailureSecrets = await prisma.platformSecret.findMany({
    where: { provider: providerRollback },
  });
  const activePostFailure = postFailureSecrets.filter((s) => s.isActive);
  console.log(`  Total secrets in DB: ${postFailureSecrets.length} (Expected: 1)`);
  console.log(`  Active secrets in DB: ${activePostFailure.length} (Expected: 1)`);
  if (activePostFailure.length !== 1 || activePostFailure[0].id !== initialSecret.id) {
    throw new Error("Case 3 Failed: Active secret state changed or corrupted during failed transaction!");
  }
  console.log("✅ Case 3: Rollback during failure Passed");

  console.log("\n=========================================");
  console.log("🎉 ALL SPRINT 08.1 VERIFICATION TEST CASES PASSED SUCCESSFULLY!");
  console.log("=========================================");
}

main()
  .catch((err) => {
    console.error("\n❌ E2E VERIFICATION TEST FAILED:");
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
