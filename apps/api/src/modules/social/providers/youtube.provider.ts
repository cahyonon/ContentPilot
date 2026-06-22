import { Injectable } from "@nestjs/common";
import { SocialProvider } from "./social-provider.interface";
import { v4 as uuidv4 } from "uuid";

@Injectable()
export class YouTubeProvider implements SocialProvider {
  async authorize(userId: string, state: string): Promise<{ url: string; state: string }> {
    const url = `https://accounts.google.com/o/oauth2/v2/auth?client_id=mock_youtube_client_id&scope=https://www.googleapis.com/auth/youtube.upload,https://www.googleapis.com/auth/youtube.readonly&response_type=code&redirect_uri=http://localhost:5173/social/callback/youtube&state=${state}&access_type=offline&prompt=consent`;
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
    const mockId = `yt_${Math.floor(100000 + Math.random() * 900000)}`;
    return {
      providerUserId: mockId,
      providerUsername: `youtube_channel_${mockId.slice(-4)}`,
      displayName: `YouTube Channel ${mockId.slice(-4)}`,
      avatarUrl: `https://api.dicebear.com/7.x/pixel-art/svg?seed=youtube_${mockId}`,
      accessToken: `mock_youtube_access_token_${uuidv4()}`,
      refreshToken: `mock_youtube_refresh_token_${uuidv4()}`,
      expiresIn: 3600, // 1 hour
    };
  }

  async refreshToken(refreshToken: string): Promise<{
    accessToken: string;
    refreshToken?: string;
    expiresIn?: number;
  }> {
    return {
      accessToken: `mock_youtube_access_token_rotated_${uuidv4()}`,
      refreshToken: `mock_youtube_refresh_token_rotated_${uuidv4()}`,
      expiresIn: 3600,
    };
  }

  async disconnect(providerUserId: string): Promise<boolean> {
    return true;
  }
}
