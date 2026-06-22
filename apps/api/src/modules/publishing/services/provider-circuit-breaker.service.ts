import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../../database/prisma.service';
import { CircuitState } from '@prisma/client';
import { CIRCUIT_BREAKER_CONFIG } from '../constants/circuit-breaker.constants';

@Injectable()
export class ProviderCircuitBreakerService {
  private readonly logger = new Logger(ProviderCircuitBreakerService.name);

  constructor(private readonly prisma: PrismaService) {}

  async canExecute(platform: string): Promise<{ allowed: boolean; state: CircuitState; reason?: string }> {
    const cb = await this.getOrCreateCircuitBreaker(platform);
    if (cb.state === CircuitState.OPEN) {
      return { allowed: false, state: cb.state, reason: 'Circuit is OPEN' };
    }
    if (cb.state === CircuitState.HALF_OPEN) {
      return { allowed: true, state: cb.state, reason: 'Circuit is HALF_OPEN (probe allowed)' };
    }
    return { allowed: true, state: cb.state };
  }

  async recordSuccess(platform: string, destinationId?: string, userId?: string, latencyMs?: number): Promise<void> {
    const cb = await this.getOrCreateCircuitBreaker(platform);
    
    // Update metric
    await this.prisma.providerHealthMetric.update({
      where: { platform },
      data: {
        totalRequests: { increment: 1 },
        circuitState: CircuitState.CLOSED,
        lastRecoveryAt: cb.state !== CircuitState.CLOSED ? new Date() : undefined,
      },
    });

    if (cb.state !== CircuitState.CLOSED) {
      await this.prisma.providerCircuitBreaker.update({
        where: { platform },
        data: { state: CircuitState.CLOSED, failureCount: 0, lastRecoveryAt: new Date() },
      });

      this.logger.log(`[${platform}] Circuit recovered to CLOSED state.`);
      
      if (destinationId) {
        await this.prisma.publishTimelineEvent.create({
          data: {
            destinationId,
            eventType: 'CIRCUIT_CLOSED',
            message: `Provider circuit for ${platform} recovered successfully.`,
            metadata: { platform, state: CircuitState.CLOSED, failureCount: 0, providerLatencyMs: latencyMs },
          },
        });
      }
      await this.writeAuditLog('PROVIDER_CIRCUIT_RECOVERY', platform, CircuitState.CLOSED, userId);
    } else {
      await this.prisma.providerCircuitBreaker.update({
        where: { platform },
        data: { failureCount: 0 },
      });
    }
  }

  async recordFailure(platform: string, destinationId?: string, userId?: string, latencyMs?: number): Promise<void> {
    const cb = await this.getOrCreateCircuitBreaker(platform);
    
    // Update metric
    await this.prisma.providerHealthMetric.update({
      where: { platform },
      data: {
        totalRequests: { increment: 1 },
        totalFailures: { increment: 1 },
        lastFailureAt: new Date(),
      },
    });

    const newFailureCount = cb.failureCount + 1;
    const shouldOpen = cb.state !== CircuitState.OPEN && newFailureCount >= CIRCUIT_BREAKER_CONFIG.failureThreshold;

    if (shouldOpen) {
      await this.prisma.providerCircuitBreaker.update({
        where: { platform },
        data: { state: CircuitState.OPEN, failureCount: newFailureCount, openedAt: new Date(), lastFailureAt: new Date() },
      });
      await this.prisma.providerHealthMetric.update({
        where: { platform },
        data: { circuitState: CircuitState.OPEN },
      });

      this.logger.warn(`[${platform}] Circuit tripped to OPEN state!`);

      if (destinationId) {
        await this.prisma.publishTimelineEvent.create({
          data: {
            destinationId,
            eventType: 'CIRCUIT_OPENED',
            message: `Provider circuit for ${platform} opened due to failures.`,
            metadata: { platform, state: CircuitState.OPEN, failureCount: newFailureCount, providerLatencyMs: latencyMs },
          },
        });
      }
      await this.writeAuditLog('PROVIDER_CIRCUIT_OPEN', platform, CircuitState.OPEN, userId);
    } else {
      await this.prisma.providerCircuitBreaker.update({
        where: { platform },
        data: { failureCount: newFailureCount, lastFailureAt: new Date() },
      });
    }
  }

  async recoverIfCooldownElapsed(platform: string, destinationId?: string, userId?: string): Promise<void> {
    const cb = await this.getOrCreateCircuitBreaker(platform);
    
    if (cb.state === CircuitState.OPEN && cb.openedAt) {
      const now = new Date();
      if (now.getTime() - cb.openedAt.getTime() >= CIRCUIT_BREAKER_CONFIG.cooldownMs) {
        await this.prisma.providerCircuitBreaker.update({
          where: { platform },
          data: { state: CircuitState.HALF_OPEN },
        });
        await this.prisma.providerHealthMetric.update({
          where: { platform },
          data: { circuitState: CircuitState.HALF_OPEN },
        });

        this.logger.log(`[${platform}] Circuit entered HALF_OPEN state (probe allowed).`);

        if (destinationId) {
          await this.prisma.publishTimelineEvent.create({
            data: {
              destinationId,
              eventType: 'CIRCUIT_HALF_OPEN',
              message: `Provider circuit for ${platform} entered HALF_OPEN state.`,
              metadata: { platform, state: CircuitState.HALF_OPEN, failureCount: cb.failureCount },
            },
          });
        }
      }
    }
  }

  private async getOrCreateCircuitBreaker(platform: string) {
    let cb = await this.prisma.providerCircuitBreaker.findUnique({ where: { platform } });
    if (!cb) {
      cb = await this.prisma.providerCircuitBreaker.create({
        data: { platform, state: CircuitState.CLOSED },
      });
    }
    let metric = await this.prisma.providerHealthMetric.findUnique({ where: { platform } });
    if (!metric) {
      await this.prisma.providerHealthMetric.create({
        data: { platform, circuitState: CircuitState.CLOSED },
      });
    }
    return cb;
  }

  private async writeAuditLog(action: string, platform: string, state: CircuitState, userId?: string) {
    try {
      await this.prisma.auditLog.create({
        data: {
          actorId: userId || "00000000-0000-0000-0000-000000000000",
          actorRole: "SYSTEM",
          action,
          resourceType: "ProviderCircuitBreaker",
          resourceId: platform,
          metadata: { platform, state },
        },
      });
    } catch (err) {
      this.logger.error("Failed to write circuit breaker audit log", err);
    }
  }
}
