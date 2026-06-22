import { Module } from "@nestjs/common";
import { DatabaseModule } from "../../database/database.module";
import { PostController } from "./post.controller";
import { PostService } from "./post.service";
import { PostRepository } from "./post.repository";
import { TimezoneService } from "./timezone.service";
import { AICaptionService } from "./ai-caption.service";
import { AICommentService } from "./ai-comment.service";
import { PostValidationService } from "./post-validation.service";
import { QueueModule } from "../queue/queue.module";

@Module({
  imports: [DatabaseModule, QueueModule],
  controllers: [PostController],
  providers: [
    PostService,
    PostRepository,
    TimezoneService,
    AICaptionService,
    AICommentService,
    PostValidationService,
  ],
  exports: [PostService, PostRepository, TimezoneService],
})
export class PostModule {}
