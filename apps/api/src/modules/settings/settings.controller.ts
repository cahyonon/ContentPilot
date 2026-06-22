import { Body, Controller, Get, UseGuards, Patch } from "@nestjs/common";
import { ApiTags, ApiOperation, ApiBearerAuth } from "@nestjs/swagger";
import { SettingsService } from "./settings.service";
import { JwtGuard } from "../auth/jwt.guard";
import { CurrentUser } from "../auth/current-user.decorator";

@ApiTags("Settings")
@Controller("users/me/settings")
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Get()
  @UseGuards(JwtGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Get current user profile, team, and regional settings" })
  async getSettings(@CurrentUser() user: any) {
    return this.settingsService.getSettings(user.id);
  }

  @Patch()
  @UseGuards(JwtGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Update workspace language, currency, timezone, or profile details" })
  async updateSettings(@CurrentUser() user: any, @Body() dto: any) {
    return this.settingsService.updateSettings(user.id, dto);
  }
}
