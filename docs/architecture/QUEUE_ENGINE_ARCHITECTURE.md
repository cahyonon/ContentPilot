# PostgreSQL Queue Engine Architecture

Status: APPROVED
Version: v1.0
Author: Principal Solution Architect

## Context & Objectives

To keep operations resilient and simple for ContentPilot SaaS v1.0, we chose **PostgreSQL** as our transactional message queue engine rather than introducing external dependencies (Redis, RabbitMQ, BullMQ). This ensures:
- Transactional consistency: Enqueueing publish jobs occurs atomically in the same database transaction as post status changes.
- Simple scaling: Zero additional container configuration or cache replication overhead for MVP.
- Easy debugging: Direct SQL inspection of jobs.

---

## 1. Engine Architecture Workflow

```mermaid
graph TD
    A[Wizard / Post Edit] -->|Schedule Post| B[(PostgreSQL DB)]
    B -->|Atomic Transaction| C[QueueJob: PENDING]
    C --> D[Worker Poller Interval: 30s]
    D -->|SELECT FOR UPDATE / Optimistic Lock| E[Job: PROCESSING]
    E --> F[Provider Adapter]
    F -->|Result: Success| G[Job: SUCCESS]
    F -->|Result: Failure| H[Retry Engine]
    H -->|Has Retries| I[Job: RETRYING]
    H -->|Retries Exhausted| J[Job: FAILED]
```

---

## 2. Queue Schema Design

The `queue_jobs` model holds scheduling entries:

| Field | Type | Description |
|---|---|---|
| `id` | UUID (PK) | Unique job identifier |
| `userId` | UUID | Workspace/User scope for tenant isolation (ADR-007) |
| `postId` | UUID (Nullable) | Target post relation |
| `destinationId` | UUID (Nullable) | Target destination channel relation |
| `type` | Enum | `PUBLISH_POST`, `REFRESH_TOKEN`, `GENERATE_THUMBNAIL`, `GARBAGE_CLEANUP` |
| `status` | Enum | `PENDING`, `PROCESSING`, `SUCCESS`, `FAILED`, `RETRYING`, `CANCELLED` |
| `payload` | JSONB | Job variables (e.g. `postId`, `scheduleVersion`) |
| `scheduledAtUtc` | DateTime | When the worker should pick up this job |
| `startedAt` | DateTime (Nullable) | Execution start time |
| `finishedAt` | DateTime (Nullable) | Execution completion or failure time |
| `retryCount` | Int | Current retry attempt index |
| `maxRetry` | Int | Limit before transitioning to permanently `FAILED` |
| `lastError` | Text | Error trace message of the last run failure |
| `idempotencyKey` | String (Unique) | String key protecting against duplicate executions |

### Database Indexes
- `status` (for polling filter optimization)
- `scheduledAtUtc` (for chronological sorting)
- `type` (for metric aggregation)
- `userId` (for user-based workspace monitoring queries)
- `idempotencyKey` (for quick unique checks)

---

## 3. Worker Polling Pattern

The background worker polling interval executes every **30 seconds** on the application server instance:

```sql
SELECT * FROM queue_jobs
WHERE status = 'PENDING' AND "scheduledAtUtc" <= NOW()
ORDER BY "scheduledAtUtc" ASC
LIMIT 50;
```

### Optimistic Lock Concurrency Control
To prevent duplicate execution threads from pulling the same job in a multi-instance layout, we perform an optimistic state lock during the update step:

```typescript
const lockedJob = await prisma.queueJob.update({
  where: {
    id: targetJob.id,
    status: QueueStatus.PENDING, // Ensure job hasn't been picked up
  },
  data: {
    status: QueueStatus.PROCESSING,
    startedAt: new Date(),
  },
});
```

If the row cannot be updated, it indicates another concurrent poller has locked it, and the runner safely skips to the next job.
