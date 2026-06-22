import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from "@nestjs/common";
import { PostRepository } from "./post.repository";
import { TimezoneService } from "./timezone.service";
import { PostValidationService } from "./post-validation.service";
import { PostStatus, DestinationStatus, CommentStatus } from "@prisma/client";
import { SchedulerService } from "../queue/scheduler.service";

@Injectable()
export class PostService {
  constructor(
    private readonly postRepository: PostRepository,
    private readonly timezoneService: TimezoneService,
    private readonly postValidationService: PostValidationService,
    private readonly schedulerService: SchedulerService
  ) {}

  async createPost(userId: string, data: any) {
    let scheduleAtUtc: Date | null = null;
    if (data.scheduledAtLocal && data.timezone) {
      scheduleAtUtc = this.timezoneService.convertToUtc(data.scheduledAtLocal, data.timezone);
    }

    // 1. Create the post in DRAFT status
    const post = await this.postRepository.create({
      userId,
      title: data.title || "Untitled Post",
      caption: data.caption || "",
      mediaUrl: data.mediaUrl || null,
      mediaCount: data.mediaCount || 0,
      status: (data.status as PostStatus) || "DRAFT",
      scheduledAt: scheduleAtUtc,
      scheduleAtUtc,
      timezone: data.timezone || null,
    });

    // 2. Create destinations
    if (data.destinations && Array.isArray(data.destinations)) {
      for (const dest of data.destinations) {
        await this.postRepository.createDestination({
          postId: post.id,
          platform: dest.platform,
          platformAccountId: dest.platformAccountId || "",
          socialAccountId: dest.socialAccountId || null,
          status: "PENDING",
        });
      }
    }

    // 3. Create comments
    if (data.comments && Array.isArray(data.comments)) {
      for (let i = 0; i < data.comments.length; i++) {
        const comment = data.comments[i];
        await this.postRepository.createComment({
          postId: post.id,
          commentText: comment.commentText,
          commentOrder: i + 1,
          delaySeconds: comment.delaySeconds || 0,
          status: "PENDING",
        });
      }
    }

    await this.schedulerService.syncPostJobs(post.id, userId);

    return this.findOne(userId, post.id);
  }

  async findAll(userId: string, query: any) {
    const page = Number(query.page || 1);
    const limit = Number(query.limit || 10);
    const status = query.status as PostStatus;
    const search = query.search;

    const { records, total } = await this.postRepository.findAll(userId, {
      page,
      limit,
      status,
      search,
    });

    return {
      data: records,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(userId: string, id: string) {
    const post = await this.postRepository.findById(id);
    if (!post) {
      throw new NotFoundException("Post not found");
    }
    if (post.userId !== userId) {
      throw new ForbiddenException("You are not authorized to view this post");
    }
    return post;
  }

  async updatePost(userId: string, id: string, data: any) {
    await this.findOne(userId, id);

    const updateData: any = {};
    if (data.title !== undefined) updateData.title = data.title;
    if (data.caption !== undefined) updateData.caption = data.caption;
    if (data.mediaUrl !== undefined) updateData.mediaUrl = data.mediaUrl;
    if (data.mediaCount !== undefined) updateData.mediaCount = data.mediaCount;
    if (data.status !== undefined) updateData.status = data.status as PostStatus;

    if (data.scheduledAtLocal !== undefined && data.timezone !== undefined) {
      if (data.scheduledAtLocal) {
        const utcDate = this.timezoneService.convertToUtc(data.scheduledAtLocal, data.timezone);
        updateData.scheduledAt = utcDate;
        updateData.scheduleAtUtc = utcDate;
        updateData.timezone = data.timezone;
      } else {
        updateData.scheduledAt = null;
        updateData.scheduleAtUtc = null;
        updateData.timezone = null;
      }
    }

    const updated = await this.postRepository.update(id, updateData);
    await this.schedulerService.syncPostJobs(id, userId);
    return updated;
  }

  async duplicatePost(userId: string, id: string) {
    const original = await this.findOne(userId, id);

    const duplicate = await this.postRepository.create({
      userId,
      title: original.title ? `${original.title} (Copy)` : "Untitled Post (Copy)",
      caption: original.caption,
      mediaUrl: original.mediaUrl,
      mediaCount: original.mediaCount,
      status: "DRAFT",
      scheduledAt: null,
      scheduleAtUtc: null,
      timezone: original.timezone,
    });

    for (const dest of original.postDestinations) {
      await this.postRepository.createDestination({
        postId: duplicate.id,
        platform: dest.platform,
        platformAccountId: dest.platformAccountId,
        socialAccountId: dest.socialAccountId,
        status: "PENDING",
      });
    }

    for (const comment of original.postComments) {
      await this.postRepository.createComment({
        postId: duplicate.id,
        commentText: comment.commentText,
        commentOrder: comment.commentOrder,
        delaySeconds: comment.delaySeconds,
        status: "PENDING",
      });
    }

    return this.findOne(userId, duplicate.id);
  }

  async cancelPost(userId: string, id: string) {
    await this.findOne(userId, id);
    const updated = await this.postRepository.update(id, { status: "CANCELLED" });
    await this.schedulerService.syncPostJobs(id, userId);
    return updated;
  }

  async validatePostData(userId: string, data: any) {
    let scheduleAtUtc: Date | null = null;
    if (data.scheduledAtLocal && data.timezone) {
      try {
        scheduleAtUtc = this.timezoneService.convertToUtc(data.scheduledAtLocal, data.timezone);
      } catch (err) {
        // Handled as validation error below
      }
    }

    return this.postValidationService.validatePost(userId, {
      caption: data.caption || "",
      destinations: data.destinations || [],
      mediaUrls: data.mediaUrls || [],
      scheduleAtUtc: scheduleAtUtc || undefined,
      timezone: data.timezone,
    });
  }

  async schedulePost(userId: string, id: string, data: any) {
    const post = await this.findOne(userId, id);

    const validation = await this.postValidationService.validatePost(userId, {
      caption: post.caption,
      destinations: post.postDestinations.map((d: any) => ({
        socialAccountId: d.socialAccountId,
        platform: d.platform,
      })),
      mediaUrls: post.mediaUrl ? [post.mediaUrl] : [],
      scheduleAtUtc: data.scheduleAtUtc ? new Date(data.scheduleAtUtc) : (post.scheduleAtUtc || undefined),
      timezone: data.timezone || post.timezone || undefined,
    });

    if (!validation.canSchedule) {
      throw new BadRequestException({
        message: "Post scheduling validation failed",
        errors: validation.errors,
      });
    }

    const updated = await this.postRepository.update(id, {
      status: "SCHEDULED",
      scheduledAt: data.scheduleAtUtc ? new Date(data.scheduleAtUtc) : post.scheduleAtUtc,
      scheduleAtUtc: data.scheduleAtUtc ? new Date(data.scheduleAtUtc) : post.scheduleAtUtc,
      timezone: data.timezone || post.timezone,
    });
    await this.schedulerService.syncPostJobs(id, userId);
    return updated;
  }

  async delete(userId: string, id: string) {
    await this.findOne(userId, id);
    await this.postRepository.delete(id);
    return { success: true, message: "Post deleted successfully" };
  }

  async addDestination(userId: string, postId: string, destData: any) {
    await this.findOne(userId, postId);
    const dest = await this.postRepository.createDestination({
      postId,
      platform: destData.platform,
      platformAccountId: destData.platformAccountId || "",
      socialAccountId: destData.socialAccountId || null,
      status: "PENDING",
    });
    await this.schedulerService.syncPostJobs(postId, userId);
    return dest;
  }

  async removeDestination(userId: string, postId: string, destId: string) {
    await this.findOne(userId, postId);
    await this.postRepository.deleteDestination(destId);
    await this.schedulerService.syncPostJobs(postId, userId);
    return { success: true };
  }

  async addComment(userId: string, postId: string, commentData: any) {
    await this.findOne(userId, postId);
    return this.postRepository.createComment({
      postId,
      commentText: commentData.commentText,
      commentOrder: commentData.commentOrder || 1,
      delaySeconds: commentData.delaySeconds || 0,
      status: "PENDING",
    });
  }

  async removeComment(userId: string, postId: string, commentId: string) {
    await this.findOne(userId, postId);
    await this.postRepository.deleteComment(commentId);
    return { success: true };
  }
}
