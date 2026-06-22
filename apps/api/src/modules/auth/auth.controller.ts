import { Body, Controller, Post, Get, UseGuards } from "@nestjs/common";
import { ApiTags, ApiOperation, ApiBearerAuth } from "@nestjs/swagger";
import { AuthService } from "./auth.service";
import { RegisterDto } from "./dto/register.dto";
import { LoginDto } from "./dto/login.dto";
import { JwtGuard } from "./jwt.guard";
import { RefreshTokenGuard } from "./refresh-token.guard";
import { CurrentUser } from "./current-user.decorator";

@ApiTags("Authentication")
@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post("register")
  @ApiOperation({ summary: "Register a new customer workspace account" })
  async register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Post("login")
  @ApiOperation({ summary: "Validate credentials and generate JWT token" })
  async login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @Post("refresh")
  @UseGuards(RefreshTokenGuard)
  @ApiOperation({ summary: "Issue a new access token using a valid refresh token" })
  async refresh(@CurrentUser() user: any, @Body() body: { refreshToken: string }) {
    return this.authService.refresh(user.id);
  }

  @Post("logout")
  @UseGuards(JwtGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Invalidate current user session and revoke refresh token" })
  async logout(@CurrentUser() user: any) {
    return this.authService.logout(user.id);
  }

  @Get("me")
  @UseGuards(JwtGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Get current authenticated user info" })
  async getMe(@CurrentUser() user: any) {
    return user;
  }
}
