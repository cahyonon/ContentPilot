import { Injectable, OnModuleInit, OnModuleDestroy } from "@nestjs/common";
import { PrismaClient } from "@prisma/client";

export const FREE_PLAN_ID = "00000000-0000-0000-0000-000000000001";
export const CREATOR_PLAN_ID = "00000000-0000-0000-0000-000000000002";
export const PRO_PLAN_ID = "00000000-0000-0000-0000-000000000003";
export const AGENCY_PLAN_ID = "00000000-0000-0000-0000-000000000004";

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }

  async isHealthy(): Promise<boolean> {
    try {
      await this.$queryRaw`SELECT 1`;
      return true;
    } catch {
      return false;
    }
  }
}
