import { defineConfig } from "prisma/config";
import * as dotenv from "dotenv";
import * as path from "path";

// Programmatically load the .env file so the database URL is present in the environment for the Prisma CLI.
dotenv.config({ path: path.resolve(__dirname, ".env") });

export default defineConfig({
  schema: "prisma/schema.prisma",
});
