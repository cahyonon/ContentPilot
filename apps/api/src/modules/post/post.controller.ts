import {
  Controller,
  Post,
  Get,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Req,
} from "@nestjs/common";
import { ApiTags, ApiBearerAuth, ApiOperation } from "@nestjs/swagger";
import { JwtGuard } from "../auth/jwt.guard";
import { SubscriptionGuard, RequireFeature } from "../payment/subscription.guard";
import { PostService } from "./post.service";
import { AICaptionService } from "./ai-caption.service";
import { AICommentService } from "./ai-comment.service";

@ApiTags("Posts & AI")
@ApiBearerAuth()
@UseGuards(JwtGuard, SubscriptionGuard)
@Controller()
export class PostController {
  constructor(
    private readonly postService: PostService,
    private readonly aiCaptionService: AICaptionService,
    private readonly aiCommentService: AICommentService
  ) {}

  @Post("posts")
  @ApiOperation({ summary: "Create a new post draft or schedule" })
  async create(@Req() req: any, @Body() body: any) {
    return this.postService.createPost(req.user.id, body);
  }

  @Get("posts")
  @ApiOperation({ summary: "Retrieve paginated list of posts" })
  async findAll(@Req() req: any, @Query() query: any) {
    return this.postService.findAll(req.user.id, query);
  }

  @Get("posts/:id")
  @ApiOperation({ summary: "Get details of an individual post" })
  async findOne(@Req() req: any, @Param("id") id: string) {
    return this.postService.findOne(req.user.id, id);
  }

  @Patch("posts/:id")
  @ApiOperation({ summary: "Update an existing post draft" })
  async update(@Req() req: any, @Param("id") id: string, @Body() body: any) {
    return this.postService.updatePost(req.user.id, id, body);
  }

  @Delete("posts/:id")
  @ApiOperation({ summary: "Permanently delete a post" })
  async delete(@Req() req: any, @Param("id") id: string) {
    return this.postService.delete(req.user.id, id);
  }

  @Post("posts/:id/duplicate")
  @ApiOperation({ summary: "Clone an existing post setup as a draft" })
  async duplicate(@Req() req: any, @Param("id") id: string) {
    return this.postService.duplicatePost(req.user.id, id);
  }

  @Post("posts/:id/cancel")
  @ApiOperation({ summary: "Cancel a scheduled post publishing job" })
  async cancel(@Req() req: any, @Param("id") id: string) {
    return this.postService.cancelPost(req.user.id, id);
  }

  @Post("posts/:id/destinations")
  @ApiOperation({ summary: "Add a social destination to a post" })
  async addDestination(@Req() req: any, @Param("id") id: string, @Body() body: any) {
    return this.postService.addDestination(req.user.id, id, body);
  }

  @Delete("posts/:id/destinations/:destId")
  @ApiOperation({ summary: "Remove a social destination from a post" })
  async removeDestination(@Req() req: any, @Param("id") id: string, @Param("destId") destId: string) {
    return this.postService.removeDestination(req.user.id, id, destId);
  }

  @Post("posts/:id/comments")
  @ApiOperation({ summary: "Add a first comment target to a post" })
  async addComment(@Req() req: any, @Param("id") id: string, @Body() body: any) {
    return this.postService.addComment(req.user.id, id, body);
  }

  @Delete("posts/:id/comments/:commentId")
  @ApiOperation({ summary: "Remove a comment target from a post" })
  async removeComment(@Req() req: any, @Param("id") id: string, @Param("commentId") commentId: string) {
    return this.postService.removeComment(req.user.id, id, commentId);
  }

  @Post("posts/validate")
  @ApiOperation({ summary: "Validate scheduling conditions for a wizard layout draft" })
  async validateDraft(@Req() req: any, @Body() body: any) {
    return this.postService.validatePostData(req.user.id, body);
  }

  @Post("posts/schedule")
  @ApiOperation({ summary: "Schedule a post using request parameters" })
  async schedulePostBody(@Req() req: any, @Body() body: any) {
    return this.postService.schedulePost(req.user.id, body.postId, body);
  }

  @Post("posts/:id/schedule")
  @ApiOperation({ summary: "Schedule a specific post ID" })
  async schedulePost(@Req() req: any, @Param("id") id: string, @Body() body: any) {
    return this.postService.schedulePost(req.user.id, id, body);
  }

  @Post("ai/generate-caption")
  @RequireFeature("ai-assist")
  @ApiOperation({ summary: "Generate AI Caption suggestions using MockProvider" })
  async generateCaption(@Body() body: any) {
    return this.aiCaptionService.generateCaption(body);
  }

  @Post("ai/generate-comment")
  @RequireFeature("ai-assist")
  @ApiOperation({ summary: "Generate AI comment suggestions based on plan bounds" })
  async generateComment(@Req() req: any, @Body() body: any) {
    const quantity = Number(body.quantity || 1);
    const language = body.language || "English";
    const ctaMode = body.ctaMode || "engagement";
    return this.aiCommentService.generateComments(req.user.id, quantity, language, ctaMode);
  }
}
