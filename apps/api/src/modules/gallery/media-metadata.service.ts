import { Injectable } from "@nestjs/common";
import * as crypto from "crypto";
import * as path from "path";

@Injectable()
export class MediaMetadataService {
  async extractMetadata(file: { originalname: string; buffer: Buffer; mimetype: string }) {
    const ext = path.extname(file.originalname).toLowerCase().replace(".", "");
    const size = file.buffer.length;

    // Generate SHA-256 checksum to prevent duplicate uploads
    const checksum = crypto.createHash("sha256").update(file.buffer).digest("hex");

    // Extract dimensions or use fallback
    let width: number | undefined;
    let height: number | undefined;
    let duration: number | undefined;

    const isImage = file.mimetype.startsWith("image/");
    const isVideo = file.mimetype.startsWith("video/");

    if (isImage) {
      try {
        const dimensions = this.parseImageDimensions(file.buffer);
        if (dimensions) {
          width = dimensions.width;
          height = dimensions.height;
        } else {
          width = 1200;
          height = 630; // standard landscape fallback
        }
      } catch {
        width = 1200;
        height = 630;
      }
    } else if (isVideo) {
      width = 1920;
      height = 1080;
      duration = 15; // standard short clip fallback
    }

    return {
      mimeType: file.mimetype,
      extension: ext,
      size,
      width,
      height,
      duration,
      checksum,
    };
  }

  private parseImageDimensions(buffer: Buffer): { width: number; height: number } | null {
    // 1. Check PNG signature
    if (buffer.readUInt32BE(0) === 0x89504E47 && buffer.readUInt32BE(4) === 0x0D0A1A0A) {
      if (buffer.toString("ascii", 12, 16) === "IHDR") {
        const width = buffer.readUInt32BE(16);
        const height = buffer.readUInt32BE(20);
        return { width, height };
      }
    }

    // 2. Check JPEG signature
    if (buffer.readUInt16BE(0) === 0xFFD8) {
      let offset = 2;
      while (offset < buffer.length) {
        const marker = buffer.readUInt16BE(offset);
        offset += 2;
        if (marker === 0xFFC0 || marker === 0xFFC2) {
          const height = buffer.readUInt16BE(offset + 3);
          const width = buffer.readUInt16BE(offset + 5);
          return { width, height };
        }
        const segmentLength = buffer.readUInt16BE(offset);
        offset += segmentLength;
      }
    }

    // 3. Check WebP signature
    if (
      buffer.toString("ascii", 0, 4) === "RIFF" &&
      buffer.toString("ascii", 8, 12) === "WEBP"
    ) {
      const type = buffer.toString("ascii", 12, 16);
      if (type === "VP8 ") {
        const width = buffer.readUInt16LE(26) & 0x3FFF;
        const height = buffer.readUInt16LE(28) & 0x3FFF;
        return { width, height };
      }
      if (type === "VP8L") {
        const width = (buffer.readUInt16LE(21) & 0x3FFF) + 1;
        const height = ((buffer.readUInt32LE(23) >> 5) & 0x3FFF) + 1;
        return { width, height };
      }
      if (type === "VP8X") {
        const width = (buffer.readUInt32LE(24) & 0xFFFFFF) + 1;
        const height = (buffer.readUInt32LE(27) & 0xFFFFFF) + 1;
        return { width, height };
      }
    }

    return null;
  }
}
