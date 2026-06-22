import { Injectable, ConflictException, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import * as bcrypt from "bcrypt";
import { RegisterDto } from "./dto/register.dto";
import { LoginDto } from "./dto/login.dto";
import { UserRepository } from "../user/user.repository";
import { ConfigService } from "../../config/config.service";
import { PasswordService } from "./password.service";
import { FREE_PLAN_ID } from "../../database/prisma.service";

@Injectable()
export class AuthService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly configService: ConfigService,
    private readonly passwordService: PasswordService,
    private readonly jwtService: JwtService
  ) {}

  async register(dto: RegisterDto) {
    const email = dto.email.toLowerCase().trim();
    const existing = await this.userRepository.findByEmail(email);
    if (existing) {
      throw new ConflictException("Email address is already registered");
    }

    // Hash password with bcrypt cost 12 inside PasswordService
    const passwordHash = await this.passwordService.hash(dto.password);

    // Enforce default localized currency
    const isIndonesia = dto.country.toLowerCase() === "indonesia" || dto.country.toLowerCase() === "id";
    const currency = isIndonesia ? "IDR" : "USD";

    // Create user with default FREE plan assignment
    const user = await this.userRepository.create({
      email,
      passwordHash,
      fullName: dto.fullName,
      country: dto.country,
      timezone: dto.timezone,
      language: dto.preferredLanguage,
      currency,
      plan: {
        connect: { id: FREE_PLAN_ID }
      }
    });

    const { accessToken, refreshToken } = await this.generateAndStoreTokens(user.id, user.email, user.role);

    const { passwordHash: _, refreshTokenHash: __, ...safeUser } = user;
    return {
      user: safeUser,
      accessToken,
      refreshToken
    };
  }

  async login(dto: LoginDto) {
    const email = dto.email.toLowerCase().trim();
    const user = await this.userRepository.findByEmail(email);
    if (!user) {
      throw new UnauthorizedException("Invalid email or password");
    }

    const isMatch = await this.passwordService.verify(dto.password, user.passwordHash);
    if (!isMatch) {
      throw new UnauthorizedException("Invalid email or password");
    }

    const { accessToken, refreshToken } = await this.generateAndStoreTokens(user.id, user.email, user.role);

    const { passwordHash: _, refreshTokenHash: __, ...safeUser } = user;
    return {
      user: safeUser,
      accessToken,
      refreshToken
    };
  }

  async refresh(userId: string) {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new UnauthorizedException("User not found");
    }

    const { accessToken, refreshToken } = await this.generateAndStoreTokens(user.id, user.email, user.role);
    return { accessToken, refreshToken };
  }

  async logout(userId: string) {
    // Revoke refresh token by setting hash to null
    await this.userRepository.update(userId, {
      refreshTokenHash: null
    });
    return { success: true, message: "Logged out successfully and session revoked" };
  }

  private async generateAndStoreTokens(userId: string, email: string, role: string) {
    // 15-minute access token expiry
    const accessToken = this.jwtService.sign(
      { id: userId, email, role, type: "access" },
      { expiresIn: "15m" }
    );

    // 30-day refresh token expiry
    const refreshToken = this.jwtService.sign(
      { id: userId, type: "refresh" },
      { expiresIn: "30d" }
    );

    // Hash the refresh token and save to DB
    const refreshTokenHash = await bcrypt.hash(refreshToken, 12);
    await this.userRepository.update(userId, { refreshTokenHash });

    return {
      accessToken,
      refreshToken
    };
  }
}
