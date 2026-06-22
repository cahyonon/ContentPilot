import { exec } from "child_process";
import * as path from "path";

const prismaBin = path.join(__dirname, "..", "node_modules", ".bin", "prisma.cmd");
console.log("Spawning local Prisma binary via test-db.ts:", prismaBin);

exec(`"${prismaBin}" generate`, { cwd: path.join(__dirname, "..") }, (err, stdout, stderr) => {
  if (err) {
    console.error("ERROR running prisma generate:", err);
    console.error(stderr);
    process.exit(1);
  }
  console.log("STDOUT:", stdout);
  console.error("STDERR:", stderr);
});
