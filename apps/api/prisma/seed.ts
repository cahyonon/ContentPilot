import { PrismaClient } from "@prisma/client";
import * as bcrypt from "bcrypt";
import * as dotenv from "dotenv";

dotenv.config();

const prisma = new PrismaClient();

const FREE_PLAN_ID = "00000000-0000-0000-0000-000000000001";
const CREATOR_PLAN_ID = "00000000-0000-0000-0000-000000000002";
const PRO_PLAN_ID = "00000000-0000-0000-0000-000000000003";
const AGENCY_PLAN_ID = "00000000-0000-0000-0000-000000000004";

async function main() {
  console.log("🌱 Starting idempotent plans seeding in database according to ADR-008...");

  // 1. FREE Plan
  await prisma.plan.upsert({
    where: { id: FREE_PLAN_ID },
    update: {
      name: "FREE",
      priceUsd: 0.00,
      priceIdr: 0.00,
      accountsQuota: 1,
      storageQuotaBytes: BigInt(1073741824), // 1 GB
      features: ["manual-scheduling"],
    },
    create: {
      id: FREE_PLAN_ID,
      name: "FREE",
      priceUsd: 0.00,
      priceIdr: 0.00,
      accountsQuota: 1,
      storageQuotaBytes: BigInt(1073741824), // 1 GB
      features: ["manual-scheduling"],
    },
  });
  console.log("✔ FREE plan upserted.");

  // 2. CREATOR Plan
  await prisma.plan.upsert({
    where: { id: CREATOR_PLAN_ID },
    update: {
      name: "CREATOR",
      priceUsd: 15.00,
      priceIdr: 225000.00,
      accountsQuota: 2,
      storageQuotaBytes: BigInt(10737418240), // 10 GB
      features: ["manual-scheduling", "ai-assist", "first-comment"],
    },
    create: {
      id: CREATOR_PLAN_ID,
      name: "CREATOR",
      priceUsd: 15.00,
      priceIdr: 225000.00,
      accountsQuota: 2,
      storageQuotaBytes: BigInt(10737418240), // 10 GB
      features: ["manual-scheduling", "ai-assist", "first-comment"],
    },
  });
  console.log("✔ CREATOR plan upserted.");

  // 3. PRO Plan
  await prisma.plan.upsert({
    where: { id: PRO_PLAN_ID },
    update: {
      name: "PRO",
      priceUsd: 29.00,
      priceIdr: 435000.00,
      accountsQuota: 5,
      storageQuotaBytes: BigInt(53687091200), // 50 GB
      features: ["auto-queue", "ai-assist", "first-comment"],
    },
    create: {
      id: PRO_PLAN_ID,
      name: "PRO",
      priceUsd: 29.00,
      priceIdr: 435000.00,
      accountsQuota: 5,
      storageQuotaBytes: BigInt(53687091200), // 50 GB
      features: ["auto-queue", "ai-assist", "first-comment"],
    },
  });
  console.log("✔ PRO plan upserted.");

  // 4. AGENCY Plan
  await prisma.plan.upsert({
    where: { id: AGENCY_PLAN_ID },
    update: {
      name: "AGENCY",
      priceUsd: 99.00,
      priceIdr: 1485000.00,
      accountsQuota: 10,
      storageQuotaBytes: BigInt(214748364800), // 200 GB
      features: ["auto-queue", "ai-assist", "first-comment", "analytics"],
    },
    create: {
      id: AGENCY_PLAN_ID,
      name: "AGENCY",
      priceUsd: 99.00,
      priceIdr: 1485000.00,
      accountsQuota: 10,
      storageQuotaBytes: BigInt(214748364800), // 200 GB
      features: ["auto-queue", "ai-assist", "first-comment", "analytics"],
    },
  });
  console.log("✔ AGENCY plan upserted.");

  // 5. Root Administrator Seeding logic
  const isDev = process.env.NODE_ENV === "development" || !process.env.NODE_ENV;
  const enableRootSeed = process.env.ENABLE_ROOT_SEED === "true";

  if (isDev && enableRootSeed) {
    const adminEmail = process.env.ROOT_EMAIL || "admin@contentpilot.io";
    const plainPassword = process.env.ROOT_PASSWORD || "password123";
    const passwordHash = await bcrypt.hash(plainPassword, 10);
    await prisma.user.upsert({
      where: { email: adminEmail },
      update: {
        passwordHash,
        role: "ROOT",
        fullName: "Superadmin Administrator",
        country: "US",
        timezone: "UTC",
        language: "en",
        currency: "USD",
        planId: FREE_PLAN_ID,
      },
      create: {
        email: adminEmail,
        passwordHash,
        role: "ROOT",
        fullName: "Superadmin Administrator",
        country: "US",
        timezone: "UTC",
        language: "en",
        currency: "USD",
        planId: FREE_PLAN_ID,
      },
    });
    console.log(`✔ ROOT Admin user (${adminEmail}) seeded.`);
  } else {
    console.log("ℹ Skipping ROOT Admin user seeding according to root seed policy.");
  }

  console.log("🏁 Database seeding completed successfully.");
}

main()
  .catch((e) => {
    console.error("❌ Error while seeding database:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
