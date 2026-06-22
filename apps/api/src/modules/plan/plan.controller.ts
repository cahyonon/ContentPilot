import { Controller, Get, UseGuards, Query, Req } from "@nestjs/common";
import { ApiTags, ApiOperation, ApiBearerAuth } from "@nestjs/swagger";
import { PlanService } from "./plan.service";
import { PaymentService } from "../payment/payment.service";
import { JwtGuard } from "../auth/jwt.guard";
import { CurrentUser } from "../auth/current-user.decorator";

@ApiTags("Plans & Billing")
@Controller("plans")
export class PlanController {
  constructor(
    private readonly planService: PlanService,
    private readonly paymentService: PaymentService
  ) {}

  @Get()
  @ApiOperation({ summary: "Get details for all subscription pricing plans" })
  async getPlans(@Query("country") country?: string) {
    return this.paymentService.getPlans(undefined, country);
  }

  @Get("current")
  @UseGuards(JwtGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Get current subscription plan metadata for logged-in user" })
  async getCurrentPlan(@CurrentUser() user: any) {
    return this.paymentService.getCurrentSubscription(user.id);
  }
}
