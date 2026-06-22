import { Controller, Get, Post, Param, UseGuards, Request } from "@nestjs/common";
import { QueueService } from "./queue.service";
import { MonitoringService } from "./monitoring.service";
import { JwtGuard } from "../auth/jwt.guard";

@Controller("queue")
@UseGuards(JwtGuard)
export class QueueController {
  constructor(
    private readonly queueService: QueueService,
    private readonly monitoringService: MonitoringService
  ) {}

  @Get("stats")
  async getStats(@Request() req: any) {
    return this.monitoringService.getStats(req.user.id);
  }

  @Get("failed")
  async getFailedJobs(@Request() req: any) {
    return this.monitoringService.getFailedJobs(req.user.id);
  }

  @Get()
  async getJobs(@Request() req: any) {
    return this.monitoringService.getJobs(req.user.id);
  }

  @Get(":id")
  async getJob(@Param("id") id: string, @Request() req: any) {
    return this.queueService.getJob(id, req.user.id);
  }

  @Post(":id/retry")
  async retryJob(@Param("id") id: string, @Request() req: any) {
    return this.queueService.retryJob(id, req.user.id);
  }

  @Post(":id/cancel")
  async cancelJob(@Param("id") id: string, @Request() req: any) {
    return this.queueService.cancelJob(id, req.user.id);
  }
}
