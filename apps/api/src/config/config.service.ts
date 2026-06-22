import { Injectable } from "@nestjs/common";
import { ConfigService as NestConfigService } from "@nestjs/config";

@Injectable()
export class ConfigService {
  constructor(private nestConfigService: NestConfigService) {}

  get port(): number {
    return this.nestConfigService.get<number>("PORT", 3000);
  }

  get databaseUrl(): string {
    return this.nestConfigService.get<string>("DATABASE_URL");
  }

  get jwtSecret(): string {
    return this.nestConfigService.get<string>("JWT_SECRET", "super-secret-contentpilot-key-phrase");
  }

  get jwtExpiry(): string {
    return this.nestConfigService.get<string>("JWT_EXPIRY", "24h");
  }

  get isProduction(): boolean {
    return this.nestConfigService.get<string>("NODE_ENV") === "production";
  }
}
