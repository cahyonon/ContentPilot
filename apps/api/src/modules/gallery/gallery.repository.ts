import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../database/prisma.service";
import { Prisma, Gallery, GalleryStatus } from "@prisma/client";

@Injectable()
export class GalleryRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: Prisma.GalleryUncheckedCreateInput): Promise<Gallery> {
    return this.prisma.gallery.create({ data });
  }

  async findById(id: string): Promise<Gallery | null> {
    return this.prisma.gallery.findUnique({ where: { id } });
  }

  async findByChecksum(userId: string, checksum: string): Promise<Gallery | null> {
    return this.prisma.gallery.findFirst({
      where: {
        userId,
        checksum,
        status: { not: "DELETED" },
        deletedAt: null,
      },
    });
  }

  async findAll(
    userId: string,
    filters: {
      page: number;
      limit: number;
      search?: string;
      type?: string;
      status?: string;
    }
  ): Promise<Gallery[]> {
    const { page, limit, search, type, status } = filters;
    const skip = (page - 1) * limit;

    const where: Prisma.GalleryWhereInput = {
      userId,
      status: status ? (status as GalleryStatus) : { not: "DELETED" },
      deletedAt: status === "DELETED" ? { not: null } : null,
    };

    if (search) {
      where.originalName = {
        contains: search,
        mode: "insensitive",
      };
    }

    if (type) {
      if (type === "image") {
        where.mimeType = { startsWith: "image/" };
      } else if (type === "video") {
        where.mimeType = { startsWith: "video/" };
      }
    }

    return this.prisma.gallery.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
    });
  }

  async countAll(
    userId: string,
    filters: {
      search?: string;
      type?: string;
      status?: string;
    }
  ): Promise<number> {
    const { search, type, status } = filters;

    const where: Prisma.GalleryWhereInput = {
      userId,
      status: status ? (status as GalleryStatus) : { not: "DELETED" },
      deletedAt: status === "DELETED" ? { not: null } : null,
    };

    if (search) {
      where.originalName = {
        contains: search,
        mode: "insensitive",
      };
    }

    if (type) {
      if (type === "image") {
        where.mimeType = { startsWith: "image/" };
      } else if (type === "video") {
        where.mimeType = { startsWith: "video/" };
      }
    }

    return this.prisma.gallery.count({ where });
  }

  async update(id: string, data: Prisma.GalleryUpdateInput): Promise<Gallery> {
    return this.prisma.gallery.update({
      where: { id },
      data,
    });
  }

  async softDelete(id: string): Promise<Gallery> {
    return this.prisma.gallery.update({
      where: { id },
      data: { status: "DELETED", deletedAt: new Date() },
    });
  }
}
