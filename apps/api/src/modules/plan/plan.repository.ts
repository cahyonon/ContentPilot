import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../database/prisma.service";

@Injectable()
export class PlanRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    const plans = await this.prisma.plan.findMany({
      orderBy: { priceUsd: "asc" }
    });
    
    // Convert BigInt storageQuotaBytes to Number or String for JSON compatibility
    return plans.map(plan => ({
      ...plan,
      storageQuotaBytes: Number(plan.storageQuotaBytes)
    }));
  }

  async findById(id: string) {
    const plan = await this.prisma.plan.findUnique({
      where: { id }
    });
    if (!plan) return null;
    
    return {
      ...plan,
      storageQuotaBytes: Number(plan.storageQuotaBytes)
    };
  }
}
