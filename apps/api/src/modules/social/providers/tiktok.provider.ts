import { Injectable } from "@nestjs/common";
import { SocialProvider } from "./social-provider.interface";
import { v4 as uuidv4 } from "uuid";

@Injectable()
export class TikTokProvider implements SocialProvider {
  async authorize(userId: string, state: string): Promise<{ url: string; state: string }> {
    const url = `https://www.tiktok.com/v2/auth/authorize/?client_key=mock_tiktok_client_key&scope=user.info.basic,video.list&response_type=code&redirect_uri=http://localhost:5173/social/callback/tiktok&state=${state}`;
    return { url, state };
  }

  async exchangeToken(
    userId: string,
    code: string,
    state: string
  ): Promise<{
    providerUserId: string;
    providerUsername: string;
    displayName?: string;
    avatarUrl?: string;
    accessToken: string;
    refreshToken?: string;
    expiresIn?: number;
  }> {
    // Simulate API call delay and exchange code for mock credentials
    await new Promise((resolve) => setTimeout(resolve, 300));
    const mockId = `tt_${Math.floor(100000 + Math.random() * 900000)}`;
    return {
      providerUserId: mockId,
      providerUsername: `@tiktok_creator_${mockId.slice(-4)}`,
      displayName: `TikTok Creator ${mockId.slice(-4)}`,
      avatarUrl: `https://api.dicebear.com/7.x/pixel-art/svg?seed=tiktok_${mockId}`,
      accessToken: `mock_tiktok_access_token_${uuidv4()}`,
      refreshToken: `mock_tiktok_refresh_token_${uuidv4()}`,
      expiresIn: 86400, // 24 hours
    };
  }

  async refreshToken(refreshToken: string): Promise<{
    accessToken: string;
    refreshToken?: string;
    expiresIn?: number;
  }> {
    return {
      accessToken: `mock_tiktok_access_token_rotated_${uuidv4()}`,
      refreshToken: `mock_tiktok_refresh_token_rotated_${uuidv4()}`,
      expiresIn: 86400,
    };
  }

  async disconnect(providerUserId: string): Promise<boolean> {
    return true;
  }
}
