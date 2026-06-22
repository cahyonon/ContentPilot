import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import * as jwt from "jsonwebtoken";
import * as bcrypt from "bcrypt";
import { ConfigService } from "../../config/config.service";
import { UserRepository } from "../user/user.repository";

@Injectable()
export class RefreshTokenGuard implements CanActivate {
  constructor(
    private readonly configService: ConfigService,
    private readonly userRepository: UserRepository,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const refreshToken = request.body?.refreshToken;

    if (!refreshToken) {
      throw new UnauthorizedException("Refresh token is missing from body");
    }

    try {
      const secret = this.configService.jwtSecret || "devsecretkey";
      const payload = jwt.verify(refreshToken, secret) as any;

      if (!payload || payload.type !== "refresh") {
        throw new UnauthorizedException("Invalid token type");
      }

      const user = await this.userRepository.findById(payload.id);
      if (!user || !user.refreshTokenHash) {
        throw new UnauthorizedException("Session not found or already revoked");
      }

      const isMatched = await bcrypt.compare(refreshToken, user.refreshTokenHash);
      if (!isMatched) {
        throw new UnauthorizedException("Refresh token is invalid or revoked");
      }

      // Attach user information to request
      const { passwordHash, refreshTokenHash, ...safeUser } = user;
      request.user = safeUser;
      request.refreshToken = refreshToken; // attach token for revocation if needed

      return true;
    } catch (e) {
      throw new UnauthorizedException(e.message || "Invalid refresh token");
    }
  }
}
