import {
  Injectable,
  Inject,
  BadRequestException,
  ConflictException,
  NotFoundException,
  ForbiddenException,
} from "@nestjs/common";
import { GalleryRepository } from "./gallery.repository";
import { StorageQuotaService } from "./storage-quota.service";
import { MediaMetadataService } from "./media-metadata.service";
import { STORAGE_PROVIDER_TOKEN, StorageProvider } from "./providers/storage-provider.interface";
import { PrismaService } from "../../database/prisma.service";

@Injectable()
export class GalleryService {
  constructor(
    private readonly galleryRepository: GalleryRepository,
    private readonly storageQuotaService: StorageQuotaService,
    private readonly mediaMetadataService: MediaMetadataService,
    private readonly prisma: PrismaService,
    @Inject(STORAGE_PROVIDER_TOKEN) private readonly storageProvider: StorageProvider
  ) {}

  async uploadFile(userId: string, file: { originalname: string; buffer: Buffer; mimetype: string }) {
    if (!file || !file.buffer) {
      throw new BadRequestException("No file buffer provided");
    }

    // 1. Calculate checksum and dimensions
    const meta = await this.mediaMetadataService.extractMetadata(file);

    // 2. Validate format whitelist
    const allowedImages = ["jpg", "jpeg", "png", "webp"];
    const allowedVideos = ["mp4", "mov", "webm"];
    const fileExt = meta.extension.toLowerCase();

    const isImage = allowedImages.includes(fileExt) && meta.mimeType.startsWith("image/");
    const isVideo = allowedVideos.includes(fileExt) && meta.mimeType.startsWith("video/");

    if (!isImage && !isVideo) {
      throw new BadRequestException(
        `Unsupported file type: .${fileExt}. Supported: jpg, jpeg, png, webp, mp4, mov, webm.`
      );
    }

    // Magic Bytes Check
    const hasValidSignature = this.validateMagicBytes(file.buffer, fileExt);
    if (!hasValidSignature) {
      throw new BadRequestException("Invalid file signature.");
    }

    // 3. Prevent duplicate checksum uploads per user (conflict detection)
    const duplicate = await this.galleryRepository.findByChecksum(userId, meta.checksum);
    if (duplicate) {
      throw new ConflictException("Duplicate media already exists.");
    }

    // 4. Validate remaining storage quota
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { plan: true },
    });
    if (!user) {
      throw new BadRequestException("User not found");
    }

    const isWithinFileLimit = this.storageQuotaService.validateMaxFileSize(user.plan.name, meta.size);
    if (!isWithinFileLimit) {
      const allowedText = this.storageQuotaService.getMaxFileSizeText(user.plan.name);
      throw new BadRequestException(
        `File size (${(meta.size / (1024 * 1024)).toFixed(2)} MB) exceeds the plan limit of ${allowedText} for ${user.plan.name} plan.`
      );
    }

    const canUpload = await this.storageQuotaService.canUpload(userId, meta.size);
    if (!canUpload) {
      throw new BadRequestException("Storage quota exceeded");
    }

    // 5. Persist file to local disk
    const subFolder = isVideo ? "videos" : "images";
    const storageResult = await this.storageProvider.saveFile(userId, file, subFolder);

    // 6. Record metadata database entries
    const record = await this.galleryRepository.create({
      userId,
      fileName: storageResult.fileName,
      originalName: file.originalname,
      mimeType: meta.mimeType,
      extension: storageResult.extension,
      sizeBytes: BigInt(storageResult.sizeBytes),
      width: meta.width || null,
      height: meta.height || null,
      duration: meta.duration || null,
      storagePath: storageResult.storagePath,
      thumbnailPath: null,
      checksum: meta.checksum,
      status: "ACTIVE",
    });

    return this.serializeGallery(record);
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
  ) {
    const records = await this.galleryRepository.findAll(userId, filters);
    const total = await this.galleryRepository.countAll(userId, filters);

    return {
      data: records.map((r) => this.serializeGallery(r)),
      meta: {
        total,
        page: filters.page,
        limit: filters.limit,
        totalPages: Math.ceil(total / filters.limit),
      },
    };
  }

  async findOne(userId: string, id: string) {
    const record = await this.galleryRepository.findById(id);
    if (!record || record.status === "DELETED") {
      throw new NotFoundException("Media not found");
    }
    if (record.userId !== userId) {
      throw new ForbiddenException("You are not authorized to access this media");
    }
    return this.serializeGallery(record);
  }

  async softDelete(userId: string, id: string) {
    const record = await this.galleryRepository.findById(id);
    if (!record || record.status === "DELETED") {
      throw new NotFoundException("Media not found");
    }
    if (record.userId !== userId) {
      throw new ForbiddenException("You are not authorized to delete this media");
    }

    await this.galleryRepository.softDelete(id);
    return { success: true, message: "Media deleted successfully" };
  }

  async getUsage(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { plan: true },
    });
    if (!user) {
      throw new NotFoundException("User not found");
    }

    const usedBytes = await this.storageQuotaService.calculateUsage(userId);
    const limitBytes = Number(user.plan.storageQuotaBytes);
    const remainingBytes = Math.max(0, limitBytes - usedBytes);
    const percentage = limitBytes > 0 ? Number(((usedBytes / limitBytes) * 100).toFixed(2)) : 0;

    return {
      usedBytes,
      remainingBytes,
      percentage,
      limitBytes,
    };
  }

  async getSelectable(userId: string, type?: "image" | "video") {
    const records = await this.galleryRepository.findAll(userId, {
      page: 1,
      limit: 100,
      type,
      status: "ACTIVE",
    });

    return records.map((r) => ({
      id: r.id,
      thumbnail: r.thumbnailPath ? this.storageProvider.getPublicUrl(r.thumbnailPath) : null,
      url: this.storageProvider.getPublicUrl(r.storagePath),
      metadata: {
        fileName: r.fileName,
        originalName: r.originalName,
        mimeType: r.mimeType,
        extension: r.extension,
        sizeBytes: Number(r.sizeBytes),
        width: r.width,
        height: r.height,
        duration: r.duration,
      },
    }));
  }

  private serializeGallery(record: any) {
    return {
      id: record.id,
      userId: record.userId,
      fileName: record.fileName,
      originalName: record.originalName,
      mimeType: record.mimeType,
      extension: record.extension,
      sizeBytes: Number(record.sizeBytes), // Safe serialization for BigInt
      width: record.width,
      height: record.height,
      duration: record.duration,
      url: this.storageProvider.getPublicUrl(record.storagePath),
      thumbnailUrl: record.thumbnailPath ? this.storageProvider.getPublicUrl(record.thumbnailPath) : null,
      status: record.status,
      deletedAt: record.deletedAt,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    };
  }

  private validateMagicBytes(buffer: Buffer, extension: string): boolean {
    const ext = extension.toLowerCase();
    
    if (ext === "jpg" || ext === "jpeg") {
      return buffer.length >= 3 && buffer[0] === 0xFF && buffer[1] === 0xD8 && buffer[2] === 0xFF;
    }
    
    if (ext === "png") {
      return buffer.length >= 4 && buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4E && buffer[3] === 0x47;
    }
    
    if (ext === "webp") {
      if (buffer.length < 12) return false;
      const riff = buffer.toString("ascii", 0, 4);
      const webp = buffer.toString("ascii", 8, 12);
      return riff === "RIFF" && webp === "WEBP";
    }
    
    if (ext === "mp4") {
      if (buffer.length < 8) return false;
      const ftyp = buffer.toString("ascii", 4, 8);
      return ftyp === "ftyp";
    }

    if (ext === "mov") {
      if (buffer.length < 8) return false;
      const ftyp = buffer.toString("ascii", 4, 8);
      const mdat = buffer.toString("ascii", 4, 8);
      return ftyp === "ftyp" || mdat === "mdat" || buffer.readUInt32BE(0) === 0x00000014 || buffer.readUInt32BE(4) === 0x66747970;
    }

    if (ext === "webm") {
      return buffer.length >= 4 && buffer[0] === 0x1A && buffer[1] === 0x45 && buffer[2] === 0xDF && buffer[3] === 0xA3;
    }

    return false;
  }
}
