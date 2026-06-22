# Social Publishing Architecture

This document specifies the core publishing engine architecture of the ContentPilot platform. It describes the flow, components, database interactions, and registry pattern for social media posting adapters.

## 📋 Architectural Overview

The social publishing module resides as a cohesive subdomain within the ContentPilot modular monolith. It is built strictly on REST API interfaces, queue-based workers (PostgreSQL-backed), and Prisma ORM data modeling. It does not introduce Redis or microservice orchestration.

### 🔄 End-to-End Publishing Pipeline

The operational lifecycle of a scheduled post follows this path:

```text
Post
 ↓ (User schedules/triggers post)
PostDestination
 ↓ (Scheduler/Queue service creates job)
QueueJob
 ↓ (Worker picks up job)
PublisherService
 ↓ (Resolves adapter from registry)
ProviderAdapter
 ↓ (Calls mock platform API)
PlatformResponse
 ↓ (Captures status and IDs)
Destination Status Update
 ↓ (Saves metadata to DB)
AuditLog (Writes immutable trace log)
```

## 🏗️ Core Components

1. **PublisherService:** The orchestrator of the request lifecycle. It fetches domain resources, coordinates structural and version checks, triggers the provider client, handles database updates, and commits the audit log trail.
2. **ProviderRegistryService:** Houses a central, static registry mapping `SocialPlatform` keys to specific adapter client implementations.
3. **ProviderAdapter Interface:** Defines the contract all platform integrations (Facebook, Instagram, TikTok, YouTube, X) must implement.
4. **ProviderHealthService:** Evaluates adapter endpoints and provides unified `ONLINE`, `OFFLINE`, or `DEGRADED` status codes.

## 🗄️ Database Design

```prisma
model PostDestination {
  id                String            @id @default(uuid()) @db.Uuid
  postId            String            @db.Uuid
  post              Post              @relation(fields: [postId], references: [id], onDelete: Cascade)
  platform          String
  platformAccountId String
  socialAccountId   String?           @db.Uuid
  status            DestinationStatus @default(QUEUED)
  platformPostId    String?
  platformPostUrl   String?
  errorCode         String?
  errorMessage      String?
  retryCount        Int               @default(0)
  publishedAt       DateTime?
  createdAt         DateTime          @default(now())
  updatedAt         DateTime          @updatedAt
}
```

* **Idempotency Guard:** `PublisherService` leverages atomic `updateMany` queries to lock a post destination status to `PUBLISHING` conditional on its state being `QUEUED`, `PENDING`, or `DRAFT`. If the update results in `count === 0`, it indicates that another worker has already locked or processed the job, preventing race conditions or double-posting.
