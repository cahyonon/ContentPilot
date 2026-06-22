import { Module } from "@nestjs/common";
import { HealthController } from "./health.controller";
import { DatabaseModule } from "../database/database.module";
import { QueueModule } from "../modules/queue/queue.module";
import { PublishingModule } from "../modules/publishing/publishing.module";

@Module({
  imports: [DatabaseModule, QueueModule, PublishingModule],
  controllers: [HealthController],
})
export class HealthModule {}
