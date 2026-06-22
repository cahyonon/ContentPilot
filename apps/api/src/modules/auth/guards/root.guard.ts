import { CanActivate, ExecutionContext, Injectable, ForbiddenException } from "@nestjs/common";
import { PrismaService } from "../../../database/prisma.service";
import { UserRole } from "@prisma/client";

@Injectable()
export class RootGuard implements CanActivate {
  constructor(private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      throw new ForbiddenException("Authentication required");
    }

    if (user.role !== UserRole.ROOT) {
      // Record ROOT_ACCESS_DENIED to the immutable audit log
      await this.prisma.auditLog.create({
        data: {
          actorId: user.id,
          actorRole: user.role,
          action: "ROOT_ACCESS_DENIED",
          resourceType: "System",
          resourceId: "system",
          metadata: {
            action: "ROOT_ACCESS_DENIED",
            userId: user.id,
            email: user.email,
            role: user.role,
            ipAddress: request.ip || request.headers["x-forwarded-for"] || "127.0.0.1",
            route: request.url,
            userAgent: request.headers["user-agent"] || "unknown",
            createdAt: new Date().toISOString(),
          },
        },
      });

      console.warn(
        `[AUDIT] ROOT_ACCESS_DENIED: User ${user.id} with role ${user.role} attempted to access ROOT-only path: ${request.url}`
      );
      
      throw new ForbiddenException("Only ROOT administrators are authorized to perform this operation.");
    }

    return true;
  }
}
