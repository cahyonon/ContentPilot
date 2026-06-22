-- CreateEnum
CREATE TYPE "CircuitState" AS ENUM ('CLOSED', 'OPEN', 'HALF_OPEN');

-- CreateTable
CREATE TABLE "provider_circuit_breakers" (
    "id" UUID NOT NULL,
    "platform" TEXT NOT NULL,
    "state" "CircuitState" NOT NULL DEFAULT 'CLOSED',
    "failureCount" INTEGER NOT NULL DEFAULT 0,
    "openedAt" TIMESTAMP(3),
    "lastFailureAt" TIMESTAMP(3),
    "lastRecoveryAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "provider_circuit_breakers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "provider_health_metrics" (
    "id" UUID NOT NULL,
    "platform" TEXT NOT NULL,
    "totalRequests" INTEGER NOT NULL DEFAULT 0,
    "totalFailures" INTEGER NOT NULL DEFAULT 0,
    "successRate" DOUBLE PRECISION,
    "failureRate" DOUBLE PRECISION,
    "avgLatency" INTEGER,
    "circuitState" "CircuitState" NOT NULL DEFAULT 'CLOSED',
    "lastFailureAt" TIMESTAMP(3),
    "lastRecoveryAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "provider_health_metrics_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "provider_circuit_breakers_platform_key" ON "provider_circuit_breakers"("platform");

-- CreateIndex
CREATE UNIQUE INDEX "provider_health_metrics_platform_key" ON "provider_health_metrics"("platform");
