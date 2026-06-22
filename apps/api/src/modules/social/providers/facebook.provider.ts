import { Injectable } from "@nestjs/common";
import { SocialProvider } from "./social-provider.interface";
import { v4 as uuidv4 } from "uuid";

@Injectable()
export class FacebookProvider implements SocialProvider {
  async authorize(userId: string, state: string): Promise<{ url: string; state: string }> {
    const url = `https://www.facebook.com/v18.0/dialog/oauth?client_id=mock_facebook_client_id&scope=pages_manage_posts,pages_read_engagement&response_type=code&redirect_uri=http://localhost:5173/social/callback/facebook&state=${state}`;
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
    const mockId = `fb_${Math.floor(100000 + Math.random() * 900000)}`;
    return {
      providerUserId: mockId,
      providerUsername: `facebook_page_${mockId.slice(-4)}`,
      displayName: `Facebook Page ${mockId.slice(-4)}`,
      avatarUrl: `https://api.dicebear.com/7.x/pixel-art/svg?seed=facebook_${mockId}`,
      accessToken: `mock_facebook_access_token_${uuidv4()}`,
      refreshToken: `mock_facebook_refresh_token_${uuidv4()}`,
      expiresIn: 5184000, // 60 days
    };
  }

  async refreshToken(refreshToken: string): Promise<{
    accessToken: string;
    refreshToken?: string;
    expiresIn?: number;
  }> {
    return {
      accessToken: `mock_facebook_access_token_rotated_${uuidv4()}`,
      refreshToken: `mock_facebook_refresh_token_rotated_${uuidv4()}`,
      expiresIn: 5184000,
    };
  }

  async disconnect(providerUserId: string): Promise<boolean> {
    return true;
  }
}
