import { PrismaClient } from "@prisma/client";

async function main() {
  const prisma = new PrismaClient();
  const jobs = await prisma.queueJob.findMany({
    where: { status: "PENDING" }
  });
  console.log("PENDING JOBS COUNT:", jobs.length);
  console.log("JOBS:", JSON.stringify(jobs, null, 2));
  await prisma.$disconnect();
}
main().catch(console.error);
