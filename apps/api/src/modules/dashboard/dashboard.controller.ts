import { Controller, Get, UseGuards } from "@nestjs/common";
import { ApiTags, ApiOperation, ApiBearerAuth } from "@nestjs/swagger";
import { DashboardService } from "./dashboard.service";
import { JwtGuard } from "../auth/jwt.guard";
import { CurrentUser } from "../auth/current-user.decorator";

@ApiTags("Dashboard Overview")
@Controller("dashboard")
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get("summary")
  @UseGuards(JwtGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Get summary counter stats and logs for the logged-in user" })
  async getSummary(@CurrentUser() user: any) {
    return this.dashboardService.getSummary(user.id);
  }

  @Get("calendar")
  @UseGuards(JwtGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Get scheduler calendar date blocks list" })
  async getCalendar(@CurrentUser() user: any) {
    return this.dashboardService.getCalendar(user.id);
  }

  @Get("upcoming")
  @UseGuards(JwtGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Get upcoming post schedules feed" })
  async getUpcoming(@CurrentUser() user: any) {
    return this.dashboardService.getUpcoming(user.id);
  }

  @Get("upcoming-posts")
  @UseGuards(JwtGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Get upcoming post schedules feed alias" })
  async getUpcomingAlias(@CurrentUser() user: any) {
    return this.dashboardService.getUpcoming(user.id);
  }

  @Get("provider-health")
  @UseGuards(JwtGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Get system services external integrations status" })
  async getProviderHealth(@CurrentUser() user: any) {
    return this.dashboardService.getProviderHealth(user.id);
  }

  @Get("health")
  @UseGuards(JwtGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Get system services external integrations status alias" })
  async getHealth(@CurrentUser() user: any) {
    return this.dashboardService.getProviderHealth(user.id);
  }

  @Get("storage")
  @UseGuards(JwtGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Get aggregated dashboard storage stats" })
  async getStorage(@CurrentUser() user: any) {
    return this.dashboardService.getStorage(user.id);
  }
}
