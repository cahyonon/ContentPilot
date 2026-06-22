/*
  Warnings:

  - You are about to drop the column `amount` on the `payment_attempts` table. All the data in the column will be lost.
  - You are about to drop the column `createdAt` on the `payment_attempts` table. All the data in the column will be lost.
  - You are about to drop the column `currency` on the `payment_attempts` table. All the data in the column will be lost.
  - You are about to drop the column `invoiceId` on the `payment_attempts` table. All the data in the column will be lost.
  - You are about to drop the column `transactionId` on the `payment_attempts` table. All the data in the column will be lost.
  - Added the required column `attemptNumber` to the `payment_attempts` table without a default value. This is not possible if the table is not empty.
  - Added the required column `paymentId` to the `payment_attempts` table without a default value. This is not possible if the table is not empty.
  - Changed the type of `status` on the `payment_attempts` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- DropForeignKey
ALTER TABLE "payment_attempts" DROP CONSTRAINT "payment_attempts_invoiceId_fkey";

-- DropIndex
DROP INDEX "payment_attempts_invoiceId_idx";

-- AlterTable
ALTER TABLE "payment_attempts" DROP COLUMN "amount",
DROP COLUMN "createdAt",
DROP COLUMN "currency",
DROP COLUMN "invoiceId",
DROP COLUMN "transactionId",
ADD COLUMN     "attemptNumber" INTEGER NOT NULL,
ADD COLUMN     "attemptedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "errorCode" TEXT,
ADD COLUMN     "paymentId" UUID NOT NULL,
ADD COLUMN     "requestPayload" JSONB,
ADD COLUMN     "responsePayload" JSONB,
DROP COLUMN "status",
ADD COLUMN     "status" "PaymentStatus" NOT NULL;

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "countryLockedAt" TIMESTAMP(3),
ADD COLUMN     "countryLockedBy" TEXT;

-- CreateIndex
CREATE INDEX "payment_attempts_paymentId_idx" ON "payment_attempts"("paymentId");

-- AddForeignKey
ALTER TABLE "payment_attempts" ADD CONSTRAINT "payment_attempts_paymentId_fkey" FOREIGN KEY ("paymentId") REFERENCES "payments"("id") ON DELETE CASCADE ON UPDATE CASCADE;
