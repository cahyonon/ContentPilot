import { Injectable, OnModuleInit, NotFoundException } from "@nestjs/common";
import { ProviderAdapter, SocialPlatform } from "../interfaces/provider-adapter.interface";
import { ProviderCapability } from "../interfaces/provider-capability.interface";
import { FacebookProvider } from "../providers/facebook.provider";
import { InstagramProvider } from "../providers/instagram.provider";
import { YoutubeProvider } from "../providers/youtube.provider";
import { TikTokProvider } from "../providers/tiktok.provider";
import { XProvider } from "../providers/x.provider";

@Injectable()
export class ProviderRegistryService implements OnModuleInit {
  private readonly adapters = new Map<string, ProviderAdapter>();

  constructor(
    private readonly facebook: FacebookProvider,
    private readonly instagram: InstagramProvider,
    private readonly youtube: YoutubeProvider,
    private readonly tiktok: TikTokProvider,
    private readonly x: XProvider,
  ) {}

  onModuleInit() {
    this.register(this.facebook);
    this.register(this.instagram);
    this.register(this.youtube);
    this.register(this.tiktok);
    this.register(this.x);
  }

  register(adapter: ProviderAdapter): void {
    const platform = adapter.getPlatform().toUpperCase();
    this.adapters.set(platform, adapter);
  }

  get(platform: string): ProviderAdapter {
    const normalized = platform.toUpperCase();
    const adapter = this.adapters.get(normalized);
    if (!adapter) {
      throw new NotFoundException(`No provider adapter registered for platform: ${platform}`);
    }
    return adapter;
  }

  async health(platform: string): Promise<boolean> {
    const adapter = this.get(platform);
    return adapter.healthCheck();
  }

  capabilities(platform: string): ProviderCapability {
    const adapter = this.get(platform);
    return adapter.getCapabilities();
  }
}
