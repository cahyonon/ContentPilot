import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../database/prisma.service";
import { Prisma } from "@prisma/client";

@Injectable()
export class SocialAccountRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: Prisma.SocialAccountUncheckedCreateInput) {
    return this.prisma.socialAccount.create({ data });
  }

  async update(id: string, data: Prisma.SocialAccountUpdateInput) {
    return this.prisma.socialAccount.update({
      where: { id },
      data,
    });
  }

  async delete(id: string) {
    return this.prisma.socialAccount.delete({
      where: { id },
    });
  }

  async findById(id: string) {
    return this.prisma.socialAccount.findUnique({
      where: { id },
    });
  }

  async findByUserAndPlatformId(userId: string, platform: string, providerUserId: string) {
    return this.prisma.socialAccount.findFirst({
      where: {
        userId,
        platform: {
          equals: platform,
          mode: "insensitive",
        },
        providerUserId,
      },
    });
  }

  async findAllByUserId(userId: string) {
    return this.prisma.socialAccount.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });
  }

  async countActiveByUserAndPlatform(userId: string, platform: string) {
    return this.prisma.socialAccount.count({
      where: {
        userId,
        platform: {
          equals: platform,
          mode: "insensitive",
        },
        status: "ACTIVE",
      },
    });
  }
}
