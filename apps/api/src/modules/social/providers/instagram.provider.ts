import { Injectable } from "@nestjs/common";
import { SocialProvider } from "./social-provider.interface";
import { v4 as uuidv4 } from "uuid";

@Injectable()
export class InstagramProvider implements SocialProvider {
  async authorize(userId: string, state: string): Promise<{ url: string; state: string }> {
    const url = `https://api.instagram.com/oauth/authorize?client_id=mock_instagram_client_id&scope=instagram_basic,instagram_content_publish&response_type=code&redirect_uri=http://localhost:5173/social/callback/instagram&state=${state}`;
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
    await new Promise((resolve) => setTimeout(resolve, 300));
    const mockId = `ig_${Math.floor(100000 + Math.random() * 900000)}`;
    return {
      providerUserId: mockId,
      providerUsername: `@instagram_biz_${mockId.slice(-4)}`,
      displayName: `Instagram Business ${mockId.slice(-4)}`,
      avatarUrl: `https://api.dicebear.com/7.x/pixel-art/svg?seed=instagram_${mockId}`,
      accessToken: `mock_instagram_access_token_${uuidv4()}`,
      refreshToken: `mock_instagram_refresh_token_${uuidv4()}`,
      expiresIn: 5184000, // 60 days
    };
  }

  async refreshToken(refreshToken: string): Promise<{
    accessToken: string;
    refreshToken?: string;
    expiresIn?: number;
  }> {
    return {
      accessToken: `mock_instagram_access_token_rotated_${uuidv4()}`,
      refreshToken: `mock_instagram_refresh_token_rotated_${uuidv4()}`,
      expiresIn: 5184000,
    };
  }

  async disconnect(providerUserId: string): Promise<boolean> {
    return true;
  }
}
