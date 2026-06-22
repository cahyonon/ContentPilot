import { Injectable } from "@nestjs/common";
import { SocialAccount } from "@prisma/client";
import { ProviderAdapter, SocialPlatform } from "../interfaces/provider-adapter.interface";
import { ProviderCapability } from "../interfaces/provider-capability.interface";
import { PublishRequest } from "../interfaces/publish-request.interface";
import { PublishResult } from "../interfaces/publish-result.interface";

@Injectable()
export class InstagramProvider implements ProviderAdapter {
  getPlatform(): SocialPlatform {
    return "INSTAGRAM";
  }

  getCapabilities(): ProviderCapability {
    return {
      supportsVideo: true,
      supportsImage: true,
      supportsCarousel: true,
      supportsFirstComment: true,
      supportsHashtag: true,
      supportsSchedule: true,
      supportsReels: true,
      supportsShorts: false,
      supportsStories: true,
      supportsDraft: false,
      supportsDelete: true,
      supportsEdit: false,
    };
  }

  async validateAccount(account: SocialAccount): Promise<boolean> {
    return account.status === "ACTIVE";
  }

  async publish(request: PublishRequest): Promise<PublishResult> {
    if (request.caption.includes("[MOCK_RATE_LIMIT]")) {
      return {
        success: false,
        errorCode: "RATE_LIMIT",
        errorMessage: "Mock rate limit triggered on Instagram API.",
        retryable: true,
        retryAfterSeconds: 300,
      };
    }
    if (request.caption.includes("[MOCK_TOKEN_EXPIRED]")) {
      return {
        success: false,
        errorCode: "TOKEN_EXPIRED",
        errorMessage: "Mock token expired triggered on Instagram API.",
        retryable: false,
      };
    }
    if (request.caption.includes("[MOCK_TOKEN_REVOKED]")) {
      return {
        success: false,
        errorCode: "TOKEN_REVOKED",
        errorMessage: "Mock token revoked triggered on Instagram API.",
        retryable: false,
      };
    }
    if (request.caption.includes("[MOCK_NETWORK_ERROR]")) {
      return {
        success: false,
        errorCode: "NETWORK_ERROR",
        errorMessage: "Mock network timeout triggered on Instagram connection.",
        retryable: true,
        retryAfterSeconds: 60,
      };
    }
    if (request.caption.includes("[MOCK_SERVICE_UNAVAILABLE]")) {
      return {
        success: false,
        errorCode: "SERVICE_UNAVAILABLE",
        errorMessage: "Mock service unavailable triggered on Instagram connection.",
        retryable: true,
        retryAfterSeconds: 120,
      };
    }

    // Random failure simulator – only active when explicit flag is present
    if (request.caption.includes('[ENABLE_FAILURE_SIMULATION]')) {
      const rand = Math.random();
      if (rand < 0.05) {
        return {
          success: false,
          errorCode: "RATE_LIMIT",
          errorMessage: "Mock rate limit triggered on Instagram API.",
          retryable: true,
          retryAfterSeconds: 300,
        };
      } else if (rand < 0.10) {
        return {
          success: false,
          errorCode: "NETWORK_ERROR",
          errorMessage: "Mock network timeout triggered on Instagram connection.",
          retryable: true,
          retryAfterSeconds: 60,
        };
      } else if (rand < 0.15) {
        return {
          success: false,
          errorCode: "TOKEN_EXPIRED",
          errorMessage: "Mock token expired triggered on Instagram API.",
          retryable: false,
        };
      }
    }

    const postId = "ig_" + Math.random().toString(36).substring(7);
    const postUrl = `https://mock.contentpilot.io/instagram/post/${postId}`;
    
    return {
      success: true,
      platformPostId: postId,
      platformPostUrl: postUrl,
      rawResponse: {
        id: postId,
        permalink_url: postUrl,
        media_type: "CAROUSEL",
      },
      providerMetadata: {
        platformPostId: postId,
        platformPostUrl: postUrl,
        mediaType: "CAROUSEL",
      },
    };
  }

  async deletePost(platformPostId: string): Promise<void> {
    console.log(`[InstagramProvider] Deleted post: ${platformPostId}`);
  }

  async refreshToken(account: SocialAccount): Promise<void> {
    console.log(`[InstagramProvider] Refreshed token for account: ${account.id}`);
  }

  async healthCheck(): Promise<boolean> {
    return true;
  }
}
