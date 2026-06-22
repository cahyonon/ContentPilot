-- AlterTable
ALTER TABLE "queue_jobs" ADD COLUMN     "errorCategory" TEXT,
ADD COLUMN     "errorCode" TEXT;
