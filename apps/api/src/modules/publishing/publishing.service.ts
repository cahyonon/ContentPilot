import { Injectable } from "@nestjs/common";
import { PublisherService } from "./services/publisher.service";
import { PublishResult } from "./interfaces/publish-result.interface";

@Injectable()
export class PublishingService {
  constructor(private readonly publisherService: PublisherService) {}

  async publishPost(postId: string, destinationId: string): Promise<PublishResult> {
    return this.publisherService.publishDestination(destinationId);
  }
}
