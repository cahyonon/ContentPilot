export interface StorageProvider {
  saveFile(
    userId: string,
    file: { originalname: string; buffer: Buffer; mimetype: string },
    subFolder: string
  ): Promise<{ storagePath: string; fileName: string; extension: string; sizeBytes: number }>;

  deleteFile(storagePath: string): Promise<boolean>;

  getPublicUrl(storagePath: string): string;
}
export const STORAGE_PROVIDER_TOKEN = "StorageProvider";
