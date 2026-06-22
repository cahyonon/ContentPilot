import { Module } from "@nestjs/common";
import { QueueRepository } from "./queue.repository";
import { QueueService } from "./queue.service";
import { SchedulerService } from "./scheduler.service";
import { WorkerService } from "./worker.service";
import { RetryService } from "./retry.service";
import { MonitoringService } from "./monitoring.service";
import { QueueController } from "./queue.controller";
import { PublishingModule } from "../publishing/publishing.module";

@Module({
  imports: [PublishingModule],
  controllers: [QueueController],
  providers: [
    QueueRepository,
    QueueService,
    SchedulerService,
    WorkerService,
    RetryService,
    MonitoringService,
  ],
  exports: [QueueService, SchedulerService, WorkerService],
})
export class QueueModule {}
