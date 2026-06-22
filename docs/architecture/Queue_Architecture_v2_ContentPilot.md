# ⚙️ Queue_Architecture_v2_ContentPilot
Version: v2.0
Architecture: Production Ready Queue System
Target: Multi Platform Auto Posting SaaS

---

# Design Principles

✅ Idempotent

✅ Retryable

✅ Observable

✅ Partial Success Support

✅ Provider Agnostic

✅ Queue Scalable

✅ Future Horizontal Scaling Ready

---

# High Level Architecture

```text
Scheduler (Cron)
        │
        ▼
Job Dispatcher
        │
        ▼
job_executions
        │
        ▼
Queue Driver
(Redis / Database)
        │
        ├──────────────► Post Worker
        │
        └──────────────► Comment Worker
```

---

# Core Components

## 1. Scheduler

Interval:

```text
* * * * *
```

Runs every:

```text
1 minute
```

Responsibilities:

- Scan scheduled posts
- Create queue jobs
- Create job_execution records
- Prevent duplicate execution

---

# Scheduler Query

```sql
SELECT id
FROM posts
WHERE status = 'scheduled'
AND scheduled_at_utc <= NOW()
```

---

# Post Status Lifecycle

```text
draft
   │
   ▼
scheduled
   │
   ▼
queued
   │
   ▼
processing
   │
   ├──► completed
   │
   ├──► partially_completed
   │
   ├──► failed
   │
   └──► cancelled
```

---

# Job Execution Lifecycle

```text
queued
   │
   ▼
processing
   │
   ├──► completed
   │
   ├──► retrying
   │
   └──► failed
```

---

# Job Execution Table

```text
job_executions

id
entity_type
entity_id
execution_key
attempt
status
started_at
finished_at
error_message
```

Purpose:

- observability
- retry tracking
- debugging
- monitoring dashboard
- audit trail

---

# Idempotency Protection

## Problem

Server restart

↓

Scheduler restart

↓

Post can be dispatched twice.

---

## Solution

Every execution must have:

```text
execution_key UUID
```

Before creating new job:

```sql
SELECT *
FROM job_executions
WHERE execution_key = ?
```

If exists:

```text
SKIP EXECUTION
```

---

# Queue Flow

## Step 1

Scheduler detects due post.

↓

Create:

```text
job_execution
status = queued
```

↓

Update:

```text
posts.status = queued
```

↓

Push to queue.

---

## Step 2

Post Worker consumes queue.

↓

Update:

```text
job_execution.status = processing
posts.status = processing
```

---

# Post Worker Architecture

```text
Queue
  │
  ▼
Post Worker
  │
  ▼
Load Post
  │
  ▼
Load Destinations
  │
  ▼
For Each Destination
  │
  ├──► Facebook
  ├──► Instagram
  ├──► TikTok
  ├──► Youtube
  └──► X
```

---

# Destination Execution Flow

```text
Destination
      │
      ▼
Validate Social Token
      │
      ▼
Validate Media
      │
      ▼
Provider Adapter
      │
      ▼
Publish API
      │
      ▼
Save Result
```

---

# Provider Adapter Pattern

```text
SocialProvider
      │
      ├── MetaProvider
      ├── TiktokProvider
      ├── YoutubeProvider
      └── XProvider
```

Purpose:

- decouple APIs
- easier maintenance
- easier provider upgrade
- easier testing

---

# Token Validation

Before publish:

```text
social_accounts.is_valid
social_accounts.token_status
token_expires_at
scope
```

If invalid:

```text
destination.status = failed
error_message = TOKEN_EXPIRED
```

---

# Media Validation

Example:

Instagram

Allowed:

```text
1:1
4:5
9:16
```

Youtube

Allowed:

```text
16:9
```

TikTok

Allowed:

```text
9:16
```

Failure:

```text
destination.status = failed
error_message = INVALID_MEDIA_RATIO
```

---

# Destination Status Lifecycle

```text
pending
   │
   ▼
processing
   │
   ├──► success
   ├──► failed
   └──► retrying
```

---

# Partial Success Logic

Example:

```text
Facebook = success
Instagram = success
TikTok = failed
```

Post Status:

```text
partially_completed
```

Reason:

Never fail the entire campaign because one provider fails.

---

# Comment Worker

Triggered only when:

```text
destination.status = success
AND
first_comment.enable = true
```

---

# Comment Delay Strategy

Comment 1:

```text
+90 seconds
```

Comment 2:

```text
Random(180-300)
```

Comment 3:

```text
Random(180-300)
```

Comment 4:

```text
Random(180-300)
```

Comment 5:

```text
Random(180-300)
```

Purpose:

- mimic human behavior
- avoid spam detection
- avoid account restriction

---

# Comment Scheduler Query

```sql
SELECT *
FROM post_comments
WHERE status = 'pending'
AND scheduled_at <= NOW()
```

---

# Retry Mechanism

Retryable Errors:

```text
NETWORK_TIMEOUT
API_500
RATE_LIMIT
TEMPORARY_PROVIDER_ERROR
```

Non Retryable:

```text
TOKEN_EXPIRED
INVALID_MEDIA
PERMISSION_DENIED
ACCOUNT_SUSPENDED
```

---

# Retry Policy

Attempt 1:

```text
Immediate
```

Attempt 2:

```text
+5 minutes
```

Attempt 3:

```text
+15 minutes
```

Attempt 4:

```text
+30 minutes
```

Max:

```text
4 attempts
```

After:

```text
status = failed
```

---

# Dead Letter Queue (DLQ)

Failed jobs:

```text
job_executions
status = failed
```

can be:

```text
Manual Retry
```

through dashboard.

---

# Monitoring Dashboard Metrics

Queue Length

```text
queued jobs
```

Worker Throughput

```text
jobs/minute
```

Failure Rate

```text
failed / total jobs
```

Retry Count

```text
retry attempts
```

Provider Health

```text
Facebook
Instagram
TikTok
Youtube
X
```

---

# Recommended Worker Structure

```text
SchedulerService

QueueService

PostDispatcherWorker

CommentDispatcherWorker

MetaProvider

TiktokProvider

YoutubeProvider

XProvider

JobExecutionService

UsageCounterService

ActivityLogService
```

---

# Future Scaling Strategy

Current:

```text
1 Scheduler
1 Queue
1 Worker
```

Scale:

```text
1 Scheduler

Redis Queue

5 Post Workers
3 Comment Workers
```

Future:

```text
Multiple Queue Nodes
Multiple Worker Nodes
Horizontal Scaling
```

---

# Architecture Characteristics

✅ Production Ready

✅ Observable

✅ Idempotent

✅ Retryable

✅ Partial Success Support

✅ Anti Spam Ready

✅ Multi Provider Ready

✅ Future Agency Ready

✅ Future Horizontal Scaling Ready
