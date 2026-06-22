# Publishing Monitoring & Telemetry Policy

Status: APPROVED
Version: v1.0
Author: Reliability Engineer (SRE)

## 1. System Health Definitions

The Queue Monitor interface tracks queue health based on job execution outcomes and background worker status:

| Health State | Failed Job Rate Condition | Description |
|---|---|---|
| **HEALTHY** | `< 25%` failed jobs | Worker is running normally and job execution failure rate is low. |
| **DEGRADED** | `25% - 50%` failed jobs | Higher failure rate. Potential social API issues, token expiration, or rate limits. |
| **CRITICAL** | `> 50%` failed jobs | Most jobs are failing. System alerts triggered. |

---

## 2. Telemetry Metric Definitions

We expose the following REST endpoints under `/api/queue` for tracking metrics:

- `pendingJobs`: Total tasks currently waiting to run.
- `processingJobs`: Total tasks currently running inside a worker thread.
- `successJobs`: Total successfully completed tasks.
- `failedJobs`: Total permanently failed tasks.
- `retryingJobs`: Total tasks currently backed off in retry queue.
- `averageProcessingTime`: Average runtime of successful jobs in seconds (`finishedAt - startedAt`).
- `publishedToday`: Total posts successfully published since UTC midnight.
- `lastWorkerRun`: Timestamp of the last polling iteration. Used to detect worker death.

---

## 3. Logs & Diagnostics Policy
- Any execution failure must write a truncated stack trace or API error message to the `lastError` field in the database.
- Error logs must be searchable and displayable inside the front-end Task Inspector.
