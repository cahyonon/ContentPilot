const { execSync } = require("child_process");
const path = require("path");

console.log("Starting E2E Verification Workflow...");

try {
  console.log("-> Skipping Prisma client generation (client already built).");
  
  console.log("-> Running E2E test-publishing-observability.ts...");
  execSync("npx ts-node -P apps/api/tsconfig.json -T src/test-publishing-observability.ts", {
    stdio: "inherit",
    cwd: path.resolve(__dirname, "..")
  });

  console.log("🎉 E2E Workflow Completed Successfully!");
} catch (error) {
  console.error("❌ E2E Workflow Failed:", error.message);
  process.exit(1);
}
