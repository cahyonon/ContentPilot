import { Injectable } from "@nestjs/common";
import { ProviderRegistryService } from "./provider-registry.service";

export type HealthStatus = "ONLINE" | "OFFLINE" | "DEGRADED" | "RATE_LIMITED" | "MAINTENANCE";

@Injectable()
export class ProviderHealthService {
  constructor(private readonly registry: ProviderRegistryService) {}

  async health(platform: string): Promise<HealthStatus> {
    try {
      const adapter = this.registry.get(platform);
      const isHealthy = await adapter.healthCheck();
      
      if (!isHealthy) {
        return "OFFLINE";
      }

      // Mock status simulation randomly or based on heuristic checks
      const rand = Math.random();
      if (rand < 0.02) {
        return "DEGRADED"; // High latency simulation
      } else if (rand < 0.04) {
        return "RATE_LIMITED"; // Simulated 429 response rate limiting
      } else if (rand < 0.06) {
        return "MAINTENANCE"; // Simulated 503 service maintenance window
      }

      return "ONLINE";
    } catch (error) {
      return "OFFLINE";
    }
  }
}
