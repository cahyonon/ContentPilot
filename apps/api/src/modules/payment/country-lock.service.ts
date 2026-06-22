import { Injectable, ForbiddenException, NotFoundException, ConflictException } from "@nestjs/common";
import { PrismaService } from "../../database/prisma.service";
import { UserRole } from "@prisma/client";

@Injectable()
export class CountryLockService {
  constructor(private readonly prisma: PrismaService) {}

  async unlockCountry(targetUserId: string, authorizedByUserId: string, reason?: string) {
    // 1. Verify the operator is a ROOT user
    const operator = await this.prisma.user.findUnique({
      where: { id: authorizedByUserId },
    });

    if (!operator) {
      throw new NotFoundException(`Operator user ${authorizedByUserId} not found`);
    }

    if (operator.role !== UserRole.ROOT) {
      throw new ForbiddenException("Only ROOT administrators are authorized to unlock regional country billing locks.");
    }

    // 2. Verify target user exists
    const targetUser = await this.prisma.user.findUnique({
      where: { id: targetUserId },
    });

    if (!targetUser) {
      throw new NotFoundException(`Target user ${targetUserId} not found`);
    }

    // Check if the user's country billing is already unlocked
    if (targetUser.countryLockedAt === null) {
      throw new ConflictException("Already unlocked.");
    }

    const oldCountry = targetUser.country;

    // 3. Perform inside transaction: unlock user + insert country unlock audit + write audit log
    const updatedUser = await this.prisma.$transaction(async (tx) => {
      const u = await tx.user.update({
        where: { id: targetUserId },
        data: {
          countryLockedAt: null,
          countryLockedBy: null,
        },
      });

      // Insert CountryUnlockAudit record
      await tx.countryUnlockAudit.create({
        data: {
          userId: targetUserId,
          oldCountry,
          newCountry: null,
          reason: reason || "Administrative unlock override",
          unlockedBy: authorizedByUserId,
        },
      });

      // Create AuditLog record
      await tx.auditLog.create({
        data: {
          actorId: authorizedByUserId,
          actorRole: UserRole.ROOT,
          action: "COUNTRY_UNLOCKED",
          resourceType: "User",
          resourceId: targetUserId,
          metadata: {
            reason: reason || "Administrative unlock override",
            oldCountry,
          },
        },
      });

      return u;
    });

    // 4. Print structured audit trail log
    console.log(
      `[AUDIT] USER_COUNTRY_LOCK_UNLOCKED: Target User ID: ${targetUserId} was unlocked by ROOT User ID: ${authorizedByUserId} at ${new Date().toISOString()} (Reason: ${reason || "None"})`
    );

    return updatedUser;
  }
}
