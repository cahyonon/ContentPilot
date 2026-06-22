import { Injectable } from "@nestjs/common";
import { QueueRepository } from "./queue.repository";
import { WorkerService } from "./worker.service";

@Injectable()
export class MonitoringService {
  constructor(
    private readonly queueRepository: QueueRepository,
    private readonly workerService: WorkerService
  ) {}

  async getStats(userId: string) {
    const stats = await this.queueRepository.getStats(userId);
    const health = await this.workerService.getHealthStatus();

    return {
      ...stats,
      healthStatus: health.status,
      lastWorkerRun: health.lastWorkerRun,
      lastSuccessfulPublish: health.lastSuccessfulPublish,
      failedJobRate: health.failedJobRate,
    };
  }

  async getJobs(userId: string) {
    return this.queueRepository.getJobs(userId);
  }

  async getFailedJobs(userId: string) {
    return this.queueRepository.getFailedJobs(userId);
  }
}
