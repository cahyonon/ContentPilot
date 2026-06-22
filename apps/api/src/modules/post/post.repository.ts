import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../database/prisma.service";
import { Prisma, Post, PostStatus } from "@prisma/client";

@Injectable()
export class PostRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: Prisma.PostUncheckedCreateInput) {
    return this.prisma.post.create({ data });
  }

  async findById(id: string): Promise<any | null> {
    return this.prisma.post.findUnique({
      where: { id },
      include: {
        postDestinations: true,
        postComments: true,
      },
    });
  }

  async findAll(
    userId: string,
    filters: {
      page: number;
      limit: number;
      status?: PostStatus;
      search?: string;
    }
  ) {
    const { page, limit, status, search } = filters;
    const skip = (page - 1) * limit;

    const where: Prisma.PostWhereInput = {
      userId,
    };

    if (status) {
      where.status = status;
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: "insensitive" } },
        { caption: { contains: search, mode: "insensitive" } },
      ];
    }

    const records = await this.prisma.post.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
      include: {
        postDestinations: true,
        postComments: true,
      },
    });

    const total = await this.prisma.post.count({ where });

    return { records, total };
  }

  async update(id: string, data: Prisma.PostUpdateInput) {
    return this.prisma.post.update({
      where: { id },
      data,
      include: {
        postDestinations: true,
        postComments: true,
      },
    });
  }

  async delete(id: string) {
    return this.prisma.post.delete({ where: { id } });
  }

  async createDestination(data: Prisma.PostDestinationUncheckedCreateInput) {
    return this.prisma.postDestination.create({ data });
  }

  async deleteDestination(id: string) {
    return this.prisma.postDestination.delete({ where: { id } });
  }

  async createComment(data: Prisma.PostCommentUncheckedCreateInput) {
    return this.prisma.postComment.create({ data });
  }

  async deleteComment(id: string) {
    return this.prisma.postComment.delete({ where: { id } });
  }
}
