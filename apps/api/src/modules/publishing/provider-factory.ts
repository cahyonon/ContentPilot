import { Injectable, BadRequestException } from "@nestjs/common";
import { SocialProvider } from "./social-provider.interface";
import { FacebookProvider } from "./providers/facebook.provider";
import { InstagramProvider } from "./providers/instagram.provider";
import { YoutubeProvider } from "./providers/youtube.provider";
import { TikTokProvider } from "./providers/tiktok.provider";
import { XProvider } from "./providers/x.provider";

@Injectable()
export class ProviderFactory {
  getProvider(platform: string): SocialProvider {
    const normPlatform = platform.toLowerCase();
    switch (normPlatform) {
      case "facebook":
        return new FacebookProvider();
      case "instagram":
        return new InstagramProvider();
      case "youtube":
      case "youtube_shorts":
        return new YoutubeProvider();
      case "tiktok":
        return new TikTokProvider();
      case "x":
      case "twitter":
        return new XProvider();
      default:
        throw new BadRequestException(`Unsupported publishing platform: ${platform}`);
    }
  }
}
