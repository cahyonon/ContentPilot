export interface AICaptionInput {
  platform: string;
  language: string;
  prompt?: string;
  productName?: string;
  description?: string;
}

export interface AICaptionOutput {
  caption: string;
  hashtags: string[];
  CTA: string;
}

export interface AIProvider {
  generateCaption(input: AICaptionInput): Promise<AICaptionOutput>;
}
