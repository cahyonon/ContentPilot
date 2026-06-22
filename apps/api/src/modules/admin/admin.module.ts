import { Module } from "@nestjs/common";
import { AdminService } from "./admin.service";
import { AdminController } from "./admin.controller";
import { AdminSystemHealthService } from "./admin-system-health.service";
import { QueueModule } from "../queue/queue.module";
import { PublishingModule } from "../publishing/publishing.module";
import { DatabaseModule } from "../../database/database.module";

@Module({
  imports: [QueueModule, PublishingModule, DatabaseModule],
  controllers: [AdminController],
  providers: [AdminService, AdminSystemHealthService],
  exports: [AdminService, AdminSystemHealthService],
})
export class AdminModule {}
