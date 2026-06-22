import { SocialAccount } from "@prisma/client";
import { PublishRequest } from "./publish-request.interface";
import { PublishResult } from "./publish-result.interface";
import { ProviderCapability } from "./provider-capability.interface";

export type SocialPlatform = "FACEBOOK" | "INSTAGRAM" | "TIKTOK" | "YOUTUBE" | "X";

export interface ProviderAdapter {
  getPlatform(): SocialPlatform;

  getCapabilities(): ProviderCapability;

  validateAccount(
    account: SocialAccount,
  ): Promise<boolean>;

  publish(
    request: PublishRequest,
  ): Promise<PublishResult>;

  deletePost(
    platformPostId: string,
  ): Promise<void>;

  refreshToken(
    account: SocialAccount,
  ): Promise<void>;

  healthCheck(): Promise<boolean>;
}
