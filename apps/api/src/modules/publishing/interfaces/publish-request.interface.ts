export interface PublishRequest {
  postId: string;
  destinationId: string;
  socialAccountId: string;

  caption: string;

  mediaUrls: string[];

  firstComment?: string;

  scheduleVersion: number;

  idempotencyKey: string;
}
