export interface SocialProvider {
  publish(payload: { caption: string; mediaUrl?: string | null }): Promise<{
    success: boolean;
    platformPostId?: string;
    errorMessage?: string;
  }>;
}
