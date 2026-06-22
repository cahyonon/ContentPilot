export interface SocialProvider {
  authorize(userId: string, state: string): Promise<{ url: string; state: string }>;
  
  exchangeToken(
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
  }>;

  refreshToken(refreshToken: string): Promise<{
    accessToken: string;
    refreshToken?: string;
    expiresIn?: number;
  }>;

  disconnect(providerUserId: string): Promise<boolean>;
}
