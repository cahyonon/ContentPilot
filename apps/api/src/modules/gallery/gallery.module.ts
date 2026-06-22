import { Module } from "@nestjs/common";
import { GalleryController } from "./gallery.controller";
import { GalleryService } from "./gallery.service";
import { GalleryRepository } from "./gallery.repository";
import { StorageQuotaService } from "./storage-quota.service";
import { MediaMetadataService } from "./media-metadata.service";
import { LocalStorageProvider } from "./providers/local-storage-provider";
import { STORAGE_PROVIDER_TOKEN } from "./providers/storage-provider.interface";
import { AuthModule } from "../auth/auth.module";

@Module({
  imports: [AuthModule],
  controllers: [GalleryController],
  providers: [
    GalleryService,
    GalleryRepository,
    StorageQuotaService,
    MediaMetadataService,
    {
      provide: STORAGE_PROVIDER_TOKEN,
      useClass: LocalStorageProvider,
    },
  ],
  exports: [GalleryService, GalleryRepository, StorageQuotaService],
})
export class GalleryModule {}
