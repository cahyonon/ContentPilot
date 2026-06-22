/*
  Warnings:

  - You are about to drop the column `aiAccess` on the `plan_feature_snapshots` table. All the data in the column will be lost.
  - You are about to drop the column `analyticsAccess` on the `plan_feature_snapshots` table. All the data in the column will be lost.
  - You are about to drop the column `maxSocialAccounts` on the `plan_feature_snapshots` table. All the data in the column will be lost.
  - You are about to drop the column `maxStorageQuota` on the `plan_feature_snapshots` table. All the data in the column will be lost.
  - You are about to drop the column `monthlyPostLimit` on the `plan_feature_snapshots` table. All the data in the column will be lost.
  - You are about to drop the column `planId` on the `plan_feature_snapshots` table. All the data in the column will be lost.
  - You are about to drop the column `planName` on the `plan_feature_snapshots` table. All the data in the column will be lost.
  - Added the required column `currency` to the `plan_feature_snapshots` table without a default value. This is not possible if the table is not empty.
  - Added the required column `maxAccounts` to the `plan_feature_snapshots` table without a default value. This is not possible if the table is not empty.
  - Added the required column `maxStorage` to the `plan_feature_snapshots` table without a default value. This is not possible if the table is not empty.
  - Added the required column `monthlyPosts` to the `plan_feature_snapshots` table without a default value. This is not possible if the table is not empty.
  - Added the required column `planCode` to the `plan_feature_snapshots` table without a default value. This is not possible if the table is not empty.
  - Added the required column `price` to the `plan_feature_snapshots` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "invoices" ADD COLUMN     "snapshotId" UUID;

-- AlterTable
ALTER TABLE "plan_feature_snapshots" DROP COLUMN "aiAccess",
DROP COLUMN "analyticsAccess",
DROP COLUMN "maxSocialAccounts",
DROP COLUMN "maxStorageQuota",
DROP COLUMN "monthlyPostLimit",
DROP COLUMN "planId",
DROP COLUMN "planName",
ADD COLUMN     "currency" TEXT NOT NULL,
ADD COLUMN     "features" TEXT[],
ADD COLUMN     "maxAccounts" INTEGER NOT NULL,
ADD COLUMN     "maxStorage" BIGINT NOT NULL,
ADD COLUMN     "monthlyPosts" INTEGER NOT NULL,
ADD COLUMN     "planCode" TEXT NOT NULL,
ADD COLUMN     "price" DECIMAL(15,2) NOT NULL;

-- CreateIndex
CREATE INDEX "invoices_snapshotId_idx" ON "invoices"("snapshotId");

-- AddForeignKey
ALTER TABLE "invoices" ADD CONSTRAINT "invoices_snapshotId_fkey" FOREIGN KEY ("snapshotId") REFERENCES "plan_feature_snapshots"("id") ON DELETE SET NULL ON UPDATE CASCADE;
