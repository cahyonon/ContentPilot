import { Controller, Get, Post, Body, Param, UseGuards } from "@nestjs/common";
import { ApiTags, ApiOperation, ApiBearerAuth, ApiBody } from "@nestjs/swagger";
import { PaymentService } from "./payment.service";
import { CountryLockService } from "./country-lock.service";
import { PrismaService } from "../../database/prisma.service";
import { JwtGuard } from "../auth/jwt.guard";
import { CurrentUser } from "../auth/current-user.decorator";
import { QueueType } from "@prisma/client";

@ApiTags("Billing & Subscriptions")
@Controller()
export class PaymentController {
  constructor(
    private readonly paymentService: PaymentService,
    private readonly countryLockService: CountryLockService,
    private readonly prisma: PrismaService
  ) {}

  @Get("subscriptions/current")
  @UseGuards(JwtGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Get current active subscription of user" })
  async getCurrentSubscription(@CurrentUser() user: any) {
    return this.paymentService.getCurrentSubscription(user.id);
  }

  @Post("subscriptions/checkout")
  @UseGuards(JwtGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Initialize a mock subscription checkout session" })
  @ApiBody({
    schema: {
      type: "object",
      properties: {
        planId: { type: "string" },
        gateway: { type: "string" },
        country: { type: "string", nullable: true },
      },
      required: ["planId", "gateway"],
    },
  })
  async checkout(
    @CurrentUser() user: any,
    @Body("planId") planId: string,
    @Body("gateway") gateway: string,
    @Body("country") country?: string
  ) {
    return this.paymentService.checkout(user.id, planId, gateway, country);
  }

  @Post("subscriptions/cancel")
  @UseGuards(JwtGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Cancel subscription renewal at period end" })
  async cancelSubscription(@CurrentUser() user: any) {
    return this.paymentService.cancelSubscription(user.id);
  }

  @Post("subscriptions/upgrade")
  @UseGuards(JwtGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Immediately upgrade subscription plan with proration" })
  @ApiBody({
    schema: {
      type: "object",
      properties: {
        planId: { type: "string" },
        gateway: { type: "string" },
      },
      required: ["planId", "gateway"],
    },
  })
  async upgradeSubscription(
    @CurrentUser() user: any,
    @Body("planId") planId: string,
    @Body("gateway") gateway: string
  ) {
    return this.paymentService.upgradeSubscription(user.id, planId, gateway);
  }

  @Post("subscriptions/downgrade")
  @UseGuards(JwtGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Schedule subscription downgrade at end of period" })
  @ApiBody({
    schema: {
      type: "object",
      properties: {
        planId: { type: "string" },
      },
      required: ["planId"],
    },
  })
  async downgradeSubscription(
    @CurrentUser() user: any,
    @Body("planId") planId: string
  ) {
    return this.paymentService.downgradeSubscription(user.id, planId);
  }

  @Get("billing/invoices")
  @UseGuards(JwtGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Get user invoice history" })
  async getInvoices(@CurrentUser() user: any) {
    return this.paymentService.getInvoices(user.id);
  }

  @Get("billing/invoices/:id")
  @UseGuards(JwtGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Get details for specific invoice" })
  async getInvoiceById(@CurrentUser() user: any, @Param("id") invoiceId: string) {
    return this.paymentService.getInvoiceById(user.id, invoiceId);
  }

  @Get("payments/history")
  @UseGuards(JwtGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Get payment attempt history" })
  async getPaymentHistory(@CurrentUser() user: any) {
    return this.paymentService.getPaymentHistory(user.id);
  }

  @Post("payments/webhook")
  @ApiOperation({ summary: "Mock webhook ingestion endpoint for gateways" })
  async handleWebhook(@Body() payload: any) {
    return this.paymentService.handleWebhook(payload);
  }

  @Get("superadmin/revenue/metrics")
  @UseGuards(JwtGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Get Revenue analytics metrics for Superadmin dashboard" })
  async getSuperadminMetrics() {
    return this.paymentService.getSuperadminMetrics();
  }

  // --- Admin/Superadmin Endpoints for Sprint 08 Prep ---

  @Post("admin/users/:id/unlock-country")
  @UseGuards(JwtGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Unlock country locked status for user (ROOT only)" })
  async unlockCountry(
    @CurrentUser() user: any,
    @Param("id") targetUserId: string,
    @Body("reason") reason?: string
  ) {
    return this.countryLockService.unlockCountry(targetUserId, user.id, reason);
  }

  @Get("admin/payment-attempts")
  @UseGuards(JwtGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "List all payment attempts (Audit Trail)" })
  async getPaymentAttempts() {
    return this.prisma.paymentAttempt.findMany({
      orderBy: { attemptedAt: "desc" },
    });
  }

  @Get("admin/subscription-transitions")
  @UseGuards(JwtGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "List all subscription transition queue jobs" })
  async getSubscriptionTransitions() {
    return this.prisma.queueJob.findMany({
      where: { type: QueueType.SUBSCRIPTION_TRANSITION },
      orderBy: { createdAt: "desc" },
    });
  }
}
