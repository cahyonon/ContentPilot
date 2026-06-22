import { Injectable, BadRequestException } from "@nestjs/common";
import { SocialProvider } from "./social-provider.interface";
import { TikTokProvider } from "./tiktok.provider";
import { FacebookProvider } from "./facebook.provider";
import { InstagramProvider } from "./instagram.provider";
import { YouTubeProvider } from "./youtube.provider";
import { XProvider } from "./x.provider";

@Injectable()
export class ProviderRegistry {
  constructor(
    private readonly tiktokProvider: TikTokProvider,
    private readonly facebookProvider: FacebookProvider,
    private readonly instagramProvider: InstagramProvider,
    private readonly youtubeProvider: YouTubeProvider,
    private readonly xProvider: XProvider
  ) {}

  getProvider(platform: string): SocialProvider {
    const formatted = platform.toLowerCase();
    if (formatted.includes("tiktok")) {
      return this.tiktokProvider;
    }
    if (formatted.includes("facebook")) {
      return this.facebookProvider;
    }
    if (formatted.includes("instagram")) {
      return this.instagramProvider;
    }
    if (formatted.includes("youtube")) {
      return this.youtubeProvider;
    }
    if (formatted.includes("x") || formatted.includes("twitter")) {
      return this.xProvider;
    }
    throw new BadRequestException(`Platform '${platform}' is not supported.`);
  }
}
