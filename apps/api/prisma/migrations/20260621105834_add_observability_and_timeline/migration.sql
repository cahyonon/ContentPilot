-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "DestinationStatus" ADD VALUE 'DRAFT';
ALTER TYPE "DestinationStatus" ADD VALUE 'PARTIALLY_PUBLISHED';
ALTER TYPE "DestinationStatus" ADD VALUE 'CANCELLED';

-- AlterEnum
ALTER TYPE "PostStatus" ADD VALUE 'PARTIALLY_PUBLISHED';

-- AlterTable
ALTER TABLE "post_destinations" ADD COLUMN     "errorCode" TEXT,
ADD COLUMN     "idempotencyKey" TEXT,
ADD COLUMN     "platformPostId" TEXT,
ADD COLUMN     "platformPostUrl" TEXT,
ADD COLUMN     "providerLatencyMs" INTEGER,
ADD COLUMN     "providerMetadata" JSONB,
ADD COLUMN     "providerResponse" JSONB,
ADD COLUMN     "publishAttempt" INTEGER NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "publish_timeline_events" (
    "id" UUID NOT NULL,
    "destinationId" UUID NOT NULL,
    "eventType" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "metadata" JSONB,

    CONSTRAINT "publish_timeline_events_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "publish_timeline_events" ADD CONSTRAINT "publish_timeline_events_destinationId_fkey" FOREIGN KEY ("destinationId") REFERENCES "post_destinations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
