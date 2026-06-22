import { Injectable } from "@nestjs/common";
import { SocialAccount } from "@prisma/client";
import { ProviderAdapter, SocialPlatform } from "../interfaces/provider-adapter.interface";
import { ProviderCapability } from "../interfaces/provider-capability.interface";
import { PublishRequest } from "../interfaces/publish-request.interface";
import { PublishResult } from "../interfaces/publish-result.interface";

@Injectable()
export class FacebookProvider implements ProviderAdapter {
  getPlatform(): SocialPlatform {
    return "FACEBOOK";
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
      supportsDraft: true,
      supportsDelete: true,
      supportsEdit: true,
    };
  }

  async validateAccount(account: SocialAccount): Promise<boolean> {
    return account.status === "ACTIVE";
  }

  async publish(request: PublishRequest): Promise<PublishResult> {


    // Deterministic simulation via caption hooks
    if (request.caption.includes("[MOCK_RATE_LIMIT]")) {
      return {
        success: false,
        errorCode: "RATE_LIMIT",
        errorMessage: "Mock rate limit triggered on Facebook API.",
        retryable: true,
        retryAfterSeconds: 300,
      };
    }
    if (request.caption.includes("[MOCK_TOKEN_EXPIRED]")) {
      return {
        success: false,
        errorCode: "TOKEN_EXPIRED",
        errorMessage: "Mock token expired triggered on Facebook API.",
        retryable: false,
      };
    }
    if (request.caption.includes("[MOCK_TOKEN_REVOKED]")) {
      return {
        success: false,
        errorCode: "TOKEN_REVOKED",
        errorMessage: "Mock token revoked triggered on Facebook API.",
        retryable: false,
      };
    }
    if (request.caption.includes("[MOCK_NETWORK_ERROR]")) {
      return {
        success: false,
        errorCode: "NETWORK_ERROR",
        errorMessage: "Mock network timeout triggered on Facebook connection.",
        retryable: true,
        retryAfterSeconds: 60,
      };
    }
    if (request.caption.includes("[MOCK_SERVICE_UNAVAILABLE]")) {
      return {
        success: false,
        errorCode: "SERVICE_UNAVAILABLE",
        errorMessage: "Mock service unavailable triggered on Facebook connection.",
        retryable: true,
        retryAfterSeconds: 120,
      };
    }

    // DEBUG: log caption and request

    console.log("FB_FILE:", __filename);

    if (request.caption.includes('[ENABLE_FAILURE_SIMULATION]')) {
      const rand = Math.random();
      if (rand < 0.05) {
        return {
          success: false,
          errorCode: "RATE_LIMIT",
          errorMessage: "Mock rate limit triggered on Facebook API.",
          retryable: true,
          retryAfterSeconds: 300,
        };
      } else if (rand < 0.10) {
        return {
          success: false,
          errorCode: "NETWORK_ERROR",
          errorMessage: "Mock network timeout triggered on Facebook connection.",
          retryable: true,
          retryAfterSeconds: 60,
        };
      } else if (rand < 0.15) {
        return {
          success: false,
          errorCode: "TOKEN_EXPIRED",
          errorMessage: "Mock token expired triggered on Facebook API.",
          retryable: false,
        };
      }
    }

    const postId = "fb_" + Math.random().toString(36).substring(7);
    const postUrl = `https://mock.contentpilot.io/facebook/post/${postId}`;

    return {
      success: true,
      platformPostId: postId,
      platformPostUrl: postUrl,
      rawResponse: {
        id: postId,
        permalink_url: postUrl,
        page_id: "mock_page_id_123",
      },
      providerMetadata: {
        platformPostId: postId,
        platformPostUrl: postUrl,
        publishStatus: "success",
      },
    };
  }

  async deletePost(platformPostId: string): Promise<void> {
    console.log(`[FacebookProvider] Deleted post: ${platformPostId}`);
  }

  async refreshToken(account: SocialAccount): Promise<void> {
    console.log(`[FacebookProvider] Refreshed token for account: ${account.id}`);
  }

  async healthCheck(): Promise<boolean> {
    return true;
  }
}
