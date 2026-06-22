# Publishing Worker & Provider Adapter Architecture

Status: APPROVED
Version: v1.0
Author: Senior Backend Engineer

## 1. Provider Adapter Factory

The `PublishingModule` uses an adapter factory model (`ProviderFactory`) to dynamically map destination platform names (`Facebook`, `Instagram`, `YouTube`, `TikTok`, `X`) to specialized provider classes implementing the generic `SocialProvider` interface:

```typescript
export interface SocialProvider {
  publish(payload: { caption: string; mediaUrl?: string | null }): Promise<{
    success: boolean;
    platformPostId?: string;
    errorMessage?: string;
  }>;
}
```

---

## 2. Mock Mode System for MVP

For MVP stability:
- No real network calls are made to social APIs.
- The system simulates publishing actions with a realistic success rate of **90%** and failure rate of **10%**.
- This enables comprehensive testing of error flows, retry backoff engines, user-facing notifications, and partial post-publishing failures.

---

## 3. Post & Destination Status Lifecycle

During a publishing run, the states of both the main `Post` entity and its respective `PostDestination` channels transition as follows:

```
[Post Status Flow]
DRAFT ---> READY ---> SCHEDULED ---> QUEUED ---> PUBLISHING ---> PUBLISHED
                                                                  |
                                                                  +---> [Failure] ---> FAILED / PARTIAL_FAILED

[Destination Status Flow]
PENDING ---> QUEUED ---> PUBLISHING ---> PUBLISHED
                                          |
                                          +---> [Failure] ---> RETRYING ---> FAILED (after 4 retries)
```

1. **Scheduling**: User schedules the post. Post status is set to `SCHEDULED`, and destinations are updated to `QUEUED`. A queue job is generated for each channel.
2. **Execution**: The worker locks the job to `PROCESSING`. Post status becomes `PUBLISHING`, and the target destination status becomes `PUBLISHING`.
3. **Completion**:
   - If **SUCCESS**: The destination status transitions to `PUBLISHED`. If all destinations are published, the post status is set to `PUBLISHED`.
   - If **FAILURE**: The retry engine evaluates the retry count. The destination status transitions to `RETRYING` (if under limit) or `FAILED`.
   - If some destinations succeed and others exhaustively fail, the post transitions to `PARTIAL_FAILED`. If all fail, the post status becomes `FAILED`.

---

## 4. First Comment Posting

If a post contains "First Comments" (`postComments`), they are processed and posted sequentially following a successful `PUBLISHED` status transition. For the MVP, comments are immediately marked as `POSTED` on the platform, following order indices.
