# Queue Retry Policy

Status: APPROVED
Version: v1.0
Author: Reliability Engineer (SRE)

## 1. Retry Engine Strategy

When a publishing job fails due to provider API outages, rate limiting, or temporary errors, the system triggers the **Retry Engine** rather than marking the job as permanently failed immediately. This maximizes system resilience and publishing success rates.

---

## 2. Exponential Backoff Schedule

The backoff schedule is hardcoded into the `RetryService` configuration for reliability:

| Attempt Index | Backoff Duration | Next Run Trigger |
|---|---|---|
| **1st Retry** | 5 Minutes | `now + 5 minutes` |
| **2nd Retry** | 30 Minutes | `now + 30 minutes` |
| **3rd Retry** | 2 Hours | `now + 2 hours` |
| **4th Retry** | 24 Hours | `now + 24 hours` |
| **Exhausted (5th)** | - | Permanent `FAILED` status |

### Maximum Retries
A job is allowed a maximum of **4 retry attempts**. If the 4th retry also fails, the job status is changed to `FAILED`, and the corresponding `PostDestination` is updated to `FAILED`.

---

## 3. Lifecycle State Mutations

```
[Under Limit (retryCount < 4)]
Job Status        : RETRYING
Destination Status: RETRYING
Next Execution    : scheduledAtUtc set to next backoff time

[Exhausted (retryCount >= 4)]
Job Status        : FAILED
Destination Status: FAILED
Post Status       : FAILED (or PARTIAL_FAILED if other channels succeeded)
```

---

## 4. Manual Retry Options

Users can manually retry failed or cancelled jobs directly from the **Publishing Queue Monitor** interface. 
- Triggering a manual retry resets the job's `retryCount` to `0`, clears `lastError`, sets the status back to `PENDING`, and schedules it to run immediately.
