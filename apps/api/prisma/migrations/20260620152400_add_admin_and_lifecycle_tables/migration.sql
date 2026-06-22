-- AlterTable
ALTER TABLE "plans" ADD COLUMN "code" TEXT;
ALTER TABLE "plans" ADD COLUMN "monthlyPosts" INTEGER NOT NULL DEFAULT 500;
ALTER TABLE "plans" ADD COLUMN "maxMediaSize" BIGINT NOT NULL DEFAULT 104857600;
ALTER TABLE "plans" ADD COLUMN "featureFlags" TEXT[];

-- CreateIndex
CREATE UNIQUE INDEX "plans_code_key" ON "plans"("code");

-- AlterTable
ALTER TABLE "payment_attempts" ADD COLUMN "correlationId" TEXT;
CREATE INDEX "payment_attempts_correlationId_idx" ON "payment_attempts"("correlationId");

-- AlterTable
ALTER TABLE "subscriptions" ADD COLUMN "lastTransitionAt" TIMESTAMP(3);
ALTER TABLE "subscriptions" ADD COLUMN "lastTransitionType" TEXT;

-- CreateTable
CREATE TABLE "country_unlock_audits" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "oldCountry" TEXT NOT NULL,
    "newCountry" TEXT,
    "reason" TEXT,
    "unlockedBy" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "country_unlock_audits_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "subscription_events" (
    "id" UUID NOT NULL,
    "subscriptionId" UUID NOT NULL,
    "eventType" TEXT NOT NULL,
    "oldStatus" TEXT,
    "newStatus" TEXT,
    "payload" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "subscription_events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "invoice_sequences" (
    "id" UUID NOT NULL,
    "country" TEXT NOT NULL,
    "period" TEXT NOT NULL,
    "currentNumber" INTEGER NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "invoice_sequences_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payment_gateways" (
    "id" UUID NOT NULL,
    "provider" TEXT NOT NULL,
    "environment" TEXT NOT NULL,
    "apiKey" TEXT NOT NULL,
    "secret" TEXT,
    "webhookSecret" TEXT,
    "status" TEXT NOT NULL,
    "updatedBy" UUID NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "payment_gateways_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "platform_secrets" (
    "id" UUID NOT NULL,
    "provider" TEXT NOT NULL,
    "encryptedValue" TEXT NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "lastUsedAt" TIMESTAMP(3),
    "expiresAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "platform_secrets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "incidents" (
    "id" UUID NOT NULL,
    "type" TEXT NOT NULL,
    "severity" TEXT NOT NULL,
    "payload" JSONB,
    "resolved" BOOLEAN NOT NULL DEFAULT false,
    "resolvedAt" TIMESTAMP(3),
    "resolvedBy" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "incidents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_logs" (
    "id" UUID NOT NULL,
    "actorId" UUID NOT NULL,
    "actorRole" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "resourceType" TEXT NOT NULL,
    "resourceId" TEXT NOT NULL,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "invoice_sequences_country_period_key" ON "invoice_sequences"("country", "period");
CREATE INDEX "country_unlock_audits_userId_idx" ON "country_unlock_audits"("userId");
CREATE INDEX "country_unlock_audits_unlockedBy_idx" ON "country_unlock_audits"("unlockedBy");
CREATE INDEX "subscription_events_subscriptionId_idx" ON "subscription_events"("subscriptionId");
CREATE INDEX "subscription_events_eventType_idx" ON "subscription_events"("eventType");
CREATE INDEX "audit_logs_actorId_idx" ON "audit_logs"("actorId");
CREATE INDEX "audit_logs_action_idx" ON "audit_logs"("action");
CREATE INDEX "audit_logs_resourceType_idx" ON "audit_logs"("resourceType");

-- AddForeignKey
ALTER TABLE "country_unlock_audits" ADD CONSTRAINT "country_unlock_audits_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "country_unlock_audits" ADD CONSTRAINT "country_unlock_audits_unlockedBy_fkey" FOREIGN KEY ("unlockedBy") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "subscription_events" ADD CONSTRAINT "subscription_events_subscriptionId_fkey" FOREIGN KEY ("subscriptionId") REFERENCES "subscriptions"("id") ON DELETE CASCADE ON UPDATE CASCADE;
