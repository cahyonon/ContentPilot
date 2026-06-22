import { Injectable } from "@nestjs/common";
import { AICaptionInput, AICaptionOutput } from "./providers/ai-provider.interface";
import { MockProvider } from "./providers/mock-provider";

@Injectable()
export class AICaptionService {
  private readonly provider = new MockProvider();

  async generateCaption(input: AICaptionInput): Promise<AICaptionOutput> {
    return this.provider.generateCaption(input);
  }
}
