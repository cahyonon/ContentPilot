import { loadConfigFromFile } from "@prisma/config";
import * as path from "path";

async function main() {
  const configRoot = path.resolve(__dirname, "../apps/api");
  const res = await loadConfigFromFile({
    configFile: "prisma.config.ts",
    configRoot,
  });
  console.log("RESULT:", JSON.stringify(res, null, 2));
}
main().catch(console.error);
