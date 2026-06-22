import { Module, forwardRef } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { PassportModule } from "@nestjs/passport";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { PasswordService } from "./password.service";
import { JwtStrategy } from "./jwt.strategy";
import { JwtGuard } from "./jwt.guard";
import { RefreshTokenGuard } from "./refresh-token.guard";
import { UserModule } from "../user/user.module";
import { ConfigModule } from "../../config/config.module";
import { ConfigService } from "../../config/config.service";

@Module({
  imports: [
    forwardRef(() => UserModule),
    ConfigModule,
    PassportModule.register({ defaultStrategy: "jwt" }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.jwtSecret || "devsecretkey",
        signOptions: {
          // Defaults are overridden explicitly per token type in AuthService, but we specify a default fallback
          expiresIn: "15m",
        },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    PasswordService,
    JwtStrategy,
    JwtGuard,
    RefreshTokenGuard,
  ],
  exports: [
    AuthService,
    PasswordService,
    JwtGuard,
    RefreshTokenGuard,
    PassportModule,
    JwtModule,
  ],
})
export class AuthModule {}
