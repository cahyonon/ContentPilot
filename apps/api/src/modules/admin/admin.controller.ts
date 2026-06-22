import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from "@nestjs/common";
import { AdminService } from "./admin.service";
import { AdminSystemHealthService } from "./admin-system-health.service";
import { JwtGuard } from "../auth/jwt.guard";
import { RootGuard } from "../auth/guards/root.guard";
import { CurrentUser } from "../auth/current-user.decorator";
import { ApiBearerAuth, ApiOperation, ApiTags, ApiQuery } from "@nestjs/swagger";
import { ProviderMetricsService } from "../publishing/services/provider-metrics.service";
import { PrismaService } from "../../database/prisma.service";

@ApiTags("admin")
@Controller("admin")
@UseGuards(JwtGuard, RootGuard)
@ApiBearerAuth()
export class AdminController {
  constructor(
    private readonly adminService: AdminService,
    private readonly systemHealthService: AdminSystemHealthService,
    private readonly metricsService: ProviderMetricsService,
    private readonly prisma: PrismaService
  ) {}

  @Get()
  @ApiOperation({ summary: "Get admin portal dashboard landing status (ROOT only)" })
  async getAdminBase(@CurrentUser() user: any) {
    return { status: "ready", role: user.role };
  }

  // --- Plan CRUD ---
  @Get("plans")
  @ApiOperation({ summary: "Get all plans (ROOT only)" })
  async getPlans(@CurrentUser() user: any) {
    return this.adminService.getPlans(user);
  }

  @Post("plans")
  @ApiOperation({ summary: "Create a new plan (ROOT only)" })
  async createPlan(@CurrentUser() user: any, @Body() body: any) {
    return this.adminService.createPlan(user, body);
  }

  @Put("plans/:id")
  @ApiOperation({ summary: "Update plan attributes (ROOT only)" })
  async updatePlan(@CurrentUser() user: any, @Param("id") id: string, @Body() body: any) {
    return this.adminService.updatePlan(user, id, body);
  }

  @Delete("plans/:id")
  @ApiOperation({ summary: "Delete plan config (ROOT only)" })
  async deletePlan(@CurrentUser() user: any, @Param("id") id: string) {
    return this.adminService.deletePlan(user, id);
  }

  // --- Payment Gateways ---
  @Get("gateways")
  @ApiOperation({ summary: "List payment gateway setups (ROOT only)" })
  async getGateways(@CurrentUser() user: any) {
    return this.adminService.getGateways(user);
  }

  @Post("gateways")
  @ApiOperation({ summary: "Configure payment gateway credentials (ROOT only)" })
  async configureGateway(@CurrentUser() user: any, @Body() body: any) {
    return this.adminService.configureGateway(user, body);
  }

  @Put("gateways/:id")
  @ApiOperation({ summary: "Update payment gateway configuration (ROOT only)" })
  async updateGateway(@CurrentUser() user: any, @Param("id") id: string, @Body() body: any) {
    return this.adminService.updateGateway(user, id, body);
  }

  @Delete("gateways/:id")
  @ApiOperation({ summary: "Delete gateway settings (ROOT only)" })
  async deleteGateway(@CurrentUser() user: any, @Param("id") id: string) {
    return this.adminService.deleteGateway(user, id);
  }

  // --- Key Vault ---
  @Get("keys")
  @ApiOperation({ summary: "List external API key settings (ROOT only)" })
  async getSecrets(@CurrentUser() user: any) {
    return this.adminService.getSecrets(user);
  }

  @Post("keys")
  @ApiOperation({ summary: "Rotate or store platform API key (ROOT only)" })
  async rotateSecret(@CurrentUser() user: any, @Body() body: any) {
    return this.adminService.rotateSecret(user, body);
  }

  // --- Fraud incident logs ---
  @Get("incidents")
  @ApiOperation({ summary: "List fraud incident logs (ROOT only)" })
  async getIncidents(@CurrentUser() user: any) {
    return this.adminService.getIncidents(user);
  }

  @Post("incidents/:id/resolve")
  @ApiOperation({ summary: "Resolve fraud incident flag (ROOT only)" })
  async resolveIncident(@CurrentUser() user: any, @Param("id") id: string) {
    return this.adminService.resolveIncident(user, id);
  }

  // --- Country Unlock Audits ---
  @Get("country-unlock-audits")
  @ApiOperation({ summary: "List all country unlock override requests (ROOT only)" })
  async getCountryUnlockAudits(@CurrentUser() user: any) {
    return this.adminService.getCountryUnlockAudits(user);
  }

  // --- Subscription Events Timeline ---
  @Get("subscription-events")
  @ApiOperation({ summary: "List all global subscription event streams (ROOT only)" })
  async getSubscriptionEvents(@CurrentUser() user: any) {
    return this.adminService.getSubscriptionEvents(user);
  }

  // --- Audit Logs ---
  @Get("audit")
  @ApiOperation({ summary: "Retrieve administrative activity log history (ROOT only)" })
  @ApiQuery({ name: "date", required: false, type: String })
  @ApiQuery({ name: "actor", required: false, type: String })
  @ApiQuery({ name: "action", required: false, type: String })
  @ApiQuery({ name: "resource", required: false, type: String })
  async getAuditLogs(
    @CurrentUser() user: any,
    @Query("date") date?: string,
    @Query("actor") actor?: string,
    @Query("action") action?: string,
    @Query("resource") resource?: string
  ) {
    return this.adminService.getAuditLogs(user, { date, actor, action, resource });
  }

  // --- Dashboard Metrics ---
  @Get("dashboard/metrics")
  @ApiOperation({ summary: "Get high level operational counts for dashboard (ROOT only)" })
  async getDashboardMetrics(@CurrentUser() user: any) {
    return this.adminService.getDashboardMetrics(user);
  }

  // --- Analytical Aggregates ---
  @Get("analytics/payments")
  @ApiOperation({ summary: "Get billing/revenue analytical metrics (ROOT only)" })
  async getPaymentAnalytics(@CurrentUser() user: any) {
    return this.adminService.getPaymentAnalytics(user);
  }

  // --- System Health Dashboard ---
  @Get("system-health")
  @ApiOperation({ summary: "Get system health metrics (ROOT only)" })
  async getSystemHealth() {
    return this.systemHealthService.getSystemHealth();
  }

  // --- Publishing Analytics ---
  @Get("analytics/publishing")
  @ApiOperation({ summary: "Get general publishing analytical metrics (ROOT only)" })
  async getPublishingAnalytics() {
    const platformMetrics = await this.metricsService.getAllPlatformMetrics();
    const totalPublished = platformMetrics.reduce((sum, pm) => sum + pm.totalPublished, 0);
    const totalFailed = platformMetrics.reduce((sum, pm) => sum + pm.totalFailed, 0);
    const totalRuns = totalPublished + totalFailed;
    const successRate = totalRuns > 0 ? totalPublished / totalRuns : 0;
    const failureRate = totalRuns > 0 ? totalFailed / totalRuns : 0;

    const dests = await this.prisma.postDestination.findMany();
    const sumAttempts = dests.reduce((sum, d) => sum + d.publishAttempt, 0);
    const sumRetries = dests.reduce((sum, d) => sum + d.retryCount, 0);
    const retryRate = sumAttempts > 0 ? sumRetries / sumAttempts : 0;

    return {
      successRate,
      failureRate,
      retryRate,
      totalPublished,
      totalFailed,
      totalAttempts: sumAttempts,
      totalRetries: sumRetries,
    };
  }

  @Get("analytics/providers")
  @ApiOperation({ summary: "Get publishing metrics grouped by platform provider (ROOT only)" })
  async getProviderAnalytics() {
    const platformMetrics = await this.metricsService.getAllPlatformMetrics();
    return {
      providers: platformMetrics,
      topFailedProviders: [...platformMetrics]
        .filter((pm) => pm.totalFailed > 0)
        .sort((a, b) => b.totalFailed - a.totalFailed)
        .map((pm) => ({ platform: pm.platform, totalFailed: pm.totalFailed })),
      rateLimitedProviders: platformMetrics
        .filter((pm) => pm.rateLimitCount > 0)
        .map((pm) => ({ platform: pm.platform, rateLimitCount: pm.rateLimitCount })),
      tokenExpirationIncidents: platformMetrics
        .filter((pm) => pm.tokenExpiredCount > 0)
        .map((pm) => ({ platform: pm.platform, tokenExpiredCount: pm.tokenExpiredCount })),
    };
  }

  @Get("analytics/publishing/latency")
  @ApiOperation({ summary: "Get average publishing latencies per platform (ROOT only)" })
  async getPublishingLatency() {
    const platformMetrics = await this.metricsService.getAllPlatformMetrics();
    const latencies = platformMetrics.map((pm) => ({
      platform: pm.platform,
      avgLatencyMs: pm.avgLatency,
    }));
    return {
      avgLatencyPerProvider: latencies,
    };
  }
}
