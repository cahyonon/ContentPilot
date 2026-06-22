import { Module } from "@nestjs/common";
import { SocialController } from "./social.controller";
import { SocialService } from "./social.service";
import { SocialAccountRepository } from "./social.repository";
import { QuotaService } from "./quota.service";
import { ProviderRegistry } from "./providers/provider.registry";
import { TikTokProvider } from "./providers/tiktok.provider";
import { FacebookProvider } from "./providers/facebook.provider";
import { InstagramProvider } from "./providers/instagram.provider";
import { YouTubeProvider } from "./providers/youtube.provider";
import { XProvider } from "./providers/x.provider";
import { OAuthStateService } from "./oauth-state.service";
import { AuthModule } from "../auth/auth.module";

@Module({
  imports: [AuthModule],
  controllers: [SocialController],
  providers: [
    SocialService,
    SocialAccountRepository,
    QuotaService,
    ProviderRegistry,
    TikTokProvider,
    FacebookProvider,
    InstagramProvider,
    YouTubeProvider,
    XProvider,
    OAuthStateService,
  ],
  exports: [SocialService, SocialAccountRepository],
})
export class SocialModule {}
