export interface ProviderCapability {
  supportsVideo: boolean;
  supportsImage: boolean;
  supportsCarousel: boolean;
  supportsFirstComment: boolean;
  supportsHashtag: boolean;
  supportsSchedule: boolean;

  supportsReels: boolean;
  supportsShorts: boolean;
  supportsStories: boolean;

  supportsDraft: boolean;
  supportsDelete: boolean;
  supportsEdit: boolean;
}
