import { Body, Controller, Get, UseGuards, Patch } from "@nestjs/common";
import { ApiTags, ApiOperation, ApiBearerAuth } from "@nestjs/swagger";
import { UserService } from "./user.service";
import { JwtGuard } from "../auth/jwt.guard";
import { CurrentUser } from "../auth/current-user.decorator";

@ApiTags("Users")
@Controller("users")
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get("me")
  @UseGuards(JwtGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Get profile details of the currently authenticated user" })
  async getMe(@CurrentUser() user: any) {
    return this.userService.getProfile(user.id);
  }

  @Patch("me")
  @UseGuards(JwtGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Update currently authenticated user's profile details" })
  async updateMe(@CurrentUser() user: any, @Body() dto: { fullName?: string; email?: string }) {
    return this.userService.updateProfile(user.id, dto);
  }
}
