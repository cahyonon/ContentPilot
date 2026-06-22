import { Controller, Post, Get, Body, UseGuards, Query } from "@nestjs/common";
import { SocialService } from "./social.service";
import { JwtGuard } from "../auth/jwt.guard";
import { SubscriptionGuard } from "../payment/subscription.guard";
import { CurrentUser } from "../auth/current-user.decorator";
import { ApiTags, ApiOperation, ApiBearerAuth, ApiBody, ApiResponse } from "@nestjs/swagger";

class ConnectDto {
  platform: string;
}

class CallbackDto {
  platform: string;
  code: string;
  state: string;
}

class DisconnectDto {
  accountId: string;
}

@ApiTags("Social Accounts")
@ApiBearerAuth()
@UseGuards(JwtGuard, SubscriptionGuard)
@Controller("social")
export class SocialController {
  constructor(private readonly socialService: SocialService) {}

  @Post("connect")
  @ApiOperation({ summary: "Get authorization redirect URL for connecting a social platform" })
  @ApiBody({ type: ConnectDto })
  @ApiResponse({ status: 201, description: "Redirect URL successfully generated" })
  async connect(@CurrentUser() user: any, @Body() body: ConnectDto) {
    return this.socialService.connect(user.id, body.platform);
  }

  @Post("callback")
  @ApiOperation({ summary: "Exchange authorization code for access credentials and save account" })
  @ApiBody({ type: CallbackDto })
  @ApiResponse({ status: 201, description: "Social account successfully connected" })
  async callback(@CurrentUser() user: any, @Body() body: CallbackDto) {
    return this.socialService.callback(user.id, body.platform, body.code, body.state);
  }

  @Post("disconnect")
  @ApiOperation({ summary: "Disconnect and delete a social account mapping" })
  @ApiBody({ type: DisconnectDto })
  @ApiResponse({ status: 200, description: "Account disconnected successfully" })
  async disconnect(@CurrentUser() user: any, @Body() body: DisconnectDto) {
    return this.socialService.disconnect(user.id, body.accountId);
  }

  @Get("accounts")
  @ApiOperation({ summary: "Retrieve list of all active connected social accounts" })
  @ApiResponse({ status: 200, description: "Return user's social accounts" })
  async getAccounts(@CurrentUser() user: any) {
    return this.socialService.getAccounts(user.id);
  }

  @Get("providers/health")
  @ApiOperation({ summary: "Retrieve current health check telemetry for social API platforms" })
  @ApiResponse({ status: 200, description: "Return third-party platform connection status details" })
  async getProvidersHealth() {
    return this.socialService.getProvidersHealth();
  }
}
