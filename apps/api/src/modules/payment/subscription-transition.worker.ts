import { Injectable, Logger } from "@nestjs/common";
import { QueueJob } from "@prisma/client";
import { SubscriptionLifecycleService } from "./subscription-lifecycle.service";

@Injectable()
export class SubscriptionTransitionWorker {
  private readonly logger = new Logger(SubscriptionTransitionWorker.name);

  constructor(
    private readonly subscriptionLifecycleService: SubscriptionLifecycleService
  ) {}

  async process(job: QueueJob) {
    this.logger.log(`Processing subscription transition queue job: ${job.id}`);
    const payload = job.payload as { subscriptionId: string; transition: string };

    if (!payload || !payload.subscriptionId || !payload.transition) {
      throw new Error(`Invalid transition payload in job ${job.id}`);
    }

    await this.subscriptionLifecycleService.processTransitionJob(payload);
  }
}
