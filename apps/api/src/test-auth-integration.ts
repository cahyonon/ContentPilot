import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
import { AuthService } from "./modules/auth/auth.service";
import { PrismaService } from "./database/prisma.service";
import { FREE_PLAN_ID } from "./database/prisma.service";

async function runTest() {
  console.log("🧪 Bootstrapping NestJS test context...");
  const app = await NestFactory.createApplicationContext(AppModule);
  
  const authService = app.get(AuthService);
  const prisma = app.get(PrismaService);

  console.log("🧪 Cleaning up any previous integration test user...");
  const testEmail = "integration-test@contentpilot.io";
  await prisma.user.deleteMany({ where: { email: testEmail } });

  console.log("🧪 Step 1: Testing Registration with Indonesian location...");
  const regDto = {
    fullName: "Integration Workspace ID",
    email: testEmail,
    password: "securepassword123!",
    country: "Indonesia",
    timezone: "Asia/Jakarta",
    preferredLanguage: "id",
  };

  const regResult = await authService.register(regDto as any);
  console.log("✅ Registration Succeeded.");
  console.log("   User ID:", regResult.user.id);
  console.log("   Role:", regResult.user.role);
  console.log("   Plan ID Assigned:", regResult.user.planId);
  console.log("   Currency Localized:", regResult.user.currency);
  console.log("   Access Token generated length:", regResult.accessToken.length);
  console.log("   Refresh Token generated length:", regResult.refreshToken.length);

  // Assertions
  if (regResult.user.currency !== "IDR") {
    throw new Error("FAIL: Currency should be IDR for country Indonesia");
  }
  if (regResult.user.planId !== FREE_PLAN_ID) {
    throw new Error("FAIL: Default plan should be FREE");
  }

  console.log("\n🧪 Step 2: Testing Login verification...");
  const loginDto = {
    email: testEmail,
    password: "securepassword123!",
  };

  const loginResult = await authService.login(loginDto);
  console.log("✅ Login Succeeded.");
  console.log("   JWT Access Token matches format (header.payload.signature):", loginResult.accessToken.split(".").length === 3);

  console.log("\n🧪 Step 3: Testing Token Refresh operation...");
  const refreshResult = await authService.refresh(loginResult.user.id);
  console.log("✅ Token Refresh Succeeded.");
  console.log("   New Access Token generated:", !!refreshResult.accessToken);

  console.log("\n🧪 Step 4: Testing Registration localization with United States...");
  const usTestEmail = "us-integration-test@contentpilot.io";
  await prisma.user.deleteMany({ where: { email: usTestEmail } });
  
  const usRegResult = await authService.register({
    fullName: "US Workspace",
    email: usTestEmail,
    password: "securepassword123!",
    country: "United States",
    timezone: "America/New_York",
    preferredLanguage: "en",
  } as any);
  
  console.log("✅ US Registration Succeeded.");
  console.log("   Currency Localized:", usRegResult.user.currency);
  if (usRegResult.user.currency !== "USD") {
    throw new Error("FAIL: Currency should be USD for country United States");
  }

  // Cleanup US test user
  await prisma.user.deleteMany({ where: { email: usTestEmail } });
  await prisma.user.deleteMany({ where: { email: testEmail } });

  console.log("\n🎉 ALL AUTHENTICATION AND LOCALIZATION INTEGRATION TESTS PASSED SUCCESSFULLY! 🎉");
  await app.close();
}

runTest().catch((e) => {
  console.error("❌ Test script failed:", e);
  process.exit(1);
});
