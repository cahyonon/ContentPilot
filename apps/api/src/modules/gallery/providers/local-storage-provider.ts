import { Injectable } from "@nestjs/common";
import { StorageProvider } from "./storage-provider.interface";
import * as fs from "fs/promises";
import * as path from "path";
import { v4 as uuidv4 } from "uuid";

@Injectable()
export class LocalStorageProvider implements StorageProvider {
  private readonly rootUploadsDir = path.join(process.cwd(), "uploads");

  async saveFile(
    userId: string,
    file: { originalname: string; buffer: Buffer; mimetype: string },
    subFolder: string
  ): Promise<{ storagePath: string; fileName: string; extension: string; sizeBytes: number }> {
    const ext = path.extname(file.originalname).toLowerCase();
    const uniqueFileName = `${uuidv4()}${ext}`;

    const now = new Date();
    const year = now.getFullYear().toString();
    const month = (now.getMonth() + 1).toString().padStart(2, "0");

    // Build subfolder structure uploads/users/{userId}/[images|videos]/YYYY/MM
    const relativeDir = path.join("users", userId, subFolder, year, month);
    const absoluteDir = path.join(this.rootUploadsDir, relativeDir);

    // Create the directory hierarchy recursively
    await fs.mkdir(absoluteDir, { recursive: true });

    const absoluteFilePath = path.join(absoluteDir, uniqueFileName);
    const relativeFilePath = path.join(relativeDir, uniqueFileName);

    // Persist file stream
    await fs.writeFile(absoluteFilePath, file.buffer);

    return {
      storagePath: relativeFilePath.replace(/\\/g, "/"),
      fileName: uniqueFileName,
      extension: ext.replace(".", ""),
      sizeBytes: file.buffer.length,
    };
  }

  async deleteFile(storagePath: string): Promise<boolean> {
    try {
      const absoluteFilePath = path.join(this.rootUploadsDir, storagePath);
      await fs.unlink(absoluteFilePath);
      return true;
    } catch {
      return false;
    }
  }

  getPublicUrl(storagePath: string): string {
    // Serve dynamically via NestJS static asset resolution on port 3000
    return `http://localhost:3000/uploads/${storagePath.replace(/\\/g, "/")}`;
  }
}
