import { PrismaClient } from "@prisma/client";

async function main() {
  const prisma = new PrismaClient();
  console.log("Querying queue_jobs...");
  const jobs = await prisma.queueJob.findMany({ take: 1 });
  console.log("SUCCESS:", jobs);
  await prisma.$disconnect();
}
main().catch(e => {
  console.error("ERROR:", e);
});
