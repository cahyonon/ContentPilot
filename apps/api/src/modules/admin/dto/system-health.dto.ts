import { ApiProperty } from "@nestjs/swagger";

export class DatabaseHealthDto {
  @ApiProperty({ example: 5 })
  activeConnections: number;

  @ApiProperty({ example: 0 })
  failedConnections: number;

  @ApiProperty({ example: "20260620152400" })
  migrationVersion: string;
}

export class QueueHealthDto {
  @ApiProperty({ example: 12 })
  pendingJobs: number;

  @ApiProperty({ example: 2 })
  failedJobs: number;

  @ApiProperty({ example: 1 })
  retryJobs: number;

  @ApiProperty({ example: 5000 })
  pollingIntervalMs: number;
}

export class WorkerHealthDto {
  @ApiProperty({ example: "RUNNING" })
  status: string;

  @ApiProperty({ example: "2026-06-20T15:00:00Z" })
  lastPolling: string;

  @ApiProperty({ example: 145 })
  jobsProcessed: number;

  @ApiProperty({ example: 0 })
  dlqCandidates: number;
}

export class StorageHealthDto {
  @ApiProperty({ example: "524288000" })
  storageUsedBytes: string;

  @ApiProperty({ example: 15.5 })
  diskUsagePercent: number;

  @ApiProperty({ example: "client@example.com" })
  topConsumerEmail: string;

  @ApiProperty({ example: "104857600" })
  topConsumerBytes: string;
}

export class OAuthHealthDto {
  @ApiProperty({ example: 0 })
  failedConnections: number;

  @ApiProperty({ example: 1 })
  expiredTokens: number;

  @ApiProperty({ example: 1 })
  reconnectRequired: number;
}

export class SecurityHealthDto {
  @ApiProperty({ example: 3 })
  failedLogins: number;

  @ApiProperty({ example: 2 })
  countryUnlocks: number;

  @ApiProperty({ example: 0 })
  incidents: number;
}

export class AdminSystemHealthDto {
  @ApiProperty()
  database: DatabaseHealthDto;

  @ApiProperty()
  queue: QueueHealthDto;

  @ApiProperty()
  worker: WorkerHealthDto;

  @ApiProperty()
  storage: StorageHealthDto;

  @ApiProperty()
  oauth: OAuthHealthDto;

  @ApiProperty()
  security: SecurityHealthDto;
}
