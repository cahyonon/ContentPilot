import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../database/prisma.service";

@Injectable()
export class SettingsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findByUserId(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });
    if (!user) return null;

    // Return mapped fields including defaults for fields not in schema
    return {
      country: user.country,
      timezone: user.timezone,
      language: user.language,
      currency: user.currency,
      dateFormat: "DD-MM-YYYY", // Default format
      weekStartDay: 1, // Default Monday (1)
    };
  }

  async updateByUserId(userId: string, data: { country?: string; timezone?: string; language?: string; currency?: string }) {
    const user = await this.prisma.user.update({
      where: { id: userId },
      data,
    });

    return {
      country: user.country,
      timezone: user.timezone,
      language: user.language,
      currency: user.currency,
      dateFormat: "DD-MM-YYYY",
      weekStartDay: 1,
    };
  }
}
