import { Injectable } from "@nestjs/common";
import { SocialProvider } from "./social-provider.interface";
import { v4 as uuidv4 } from "uuid";

@Injectable()
export class XProvider implements SocialProvider {
  async authorize(userId: string, state: string): Promise<{ url: string; state: string }> {
    const url = `https://twitter.com/i/oauth2/authorize?client_id=mock_x_client_id&scope=tweet.read,tweet.write,users.read&response_type=code&redirect_uri=http://localhost:5173/social/callback/x&state=${state}&code_challenge=mock_challenge&code_challenge_method=plain`;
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
    const mockId = `x_${Math.floor(100000 + Math.random() * 900000)}`;
    return {
      providerUserId: mockId,
      providerUsername: `@x_handle_${mockId.slice(-4)}`,
      displayName: `X Creator ${mockId.slice(-4)}`,
      avatarUrl: `https://api.dicebear.com/7.x/pixel-art/svg?seed=x_${mockId}`,
      accessToken: `mock_x_access_token_${uuidv4()}`,
      refreshToken: `mock_x_refresh_token_${uuidv4()}`,
      expiresIn: 7200, // 2 hours
    };
  }

  async refreshToken(refreshToken: string): Promise<{
    accessToken: string;
    refreshToken?: string;
    expiresIn?: number;
  }> {
    return {
      accessToken: `mock_x_access_token_rotated_${uuidv4()}`,
      refreshToken: `mock_x_refresh_token_rotated_${uuidv4()}`,
      expiresIn: 7200,
    };
  }

  async disconnect(providerUserId: string): Promise<boolean> {
    return true;
  }
}
