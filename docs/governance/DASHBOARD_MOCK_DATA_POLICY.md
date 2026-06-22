# Dashboard Mock Data Policy & Governance

## 1. Context & Purpose
ContentPilot SaaS v1.0 currently serves telemetry data via dashboard endpoints:
- `GET /dashboard/summary`
- `GET /dashboard/calendar`
- `GET /dashboard/upcoming`
- `GET /dashboard/health`

Since the core scheduling modules (Social Accounts, Galleries, Posts, Queue Workers) are not yet implemented in Sprint 02, the data returned by the backend includes temporary mock values. This policy governs how mock metrics are structured, tracked, risk-assessed, and ultimately replaced.

---

## 2. Temporary Metrics & Scopes
The current telemetry mocks cover:
- **Post status aggregations** (Draft, Scheduled, Published, Failed counts).
- **Media storage utilization** (Total vault storage limit vs. mock usage).
- **Provider Health telemetry** (Active mock connections to TikTok, Instagram, Youtube, Facebook).
- **Upcoming calendar feed** (Placeholder queue lists).

---

## 3. Data Ownership
- **Owner**: `DashboardService` / `DashboardRepository`
- **Scope Boundary**: Mock telemetry must be scoped strictly to the authenticated `user_id` context. Even mock analytics must respect the single-user sandbox boundary established by ADR-007.

---

## 4. Replacement Plan & Source Modules

When the following source modules are implemented, their respective mock telemetry points must be replaced with real-time Prisma DB aggregation queries:

| Telemetry Metric | Mock Field Location | Source Module / Target Database Table |
| --- | --- | --- |
| Social Accounts Connection | `/dashboard/summary` & `/dashboard/health` | `SocialAccount` table (`Platform` status) |
| Post Status Counts | `/dashboard/summary` | `Post` table grouped by `status` and filtered by `userId` |
| Storage Utilization | `/dashboard/summary` | SUM of `fileSize` in `Gallery` table joined by `userId` |
| Queue / Scheduling lists | `/dashboard/upcoming` | `PostDestination` table status and date calculations |

---

## 5. Removal Criteria
- Mock parameters must be completely deleted once the database tables for the corresponding modules are migrated.
- No fallback mock data is allowed to remain in the production branch.
- Telemetry modules must pass integration test suites verifying query execution against real database rows.

---

## 6. Risks
- **False telemetry**: Internal stakeholders or users might rely on mock health telemetry representing actual connection state.
- **Cache invalidation**: Mock values bypass normal database write-invalidation cycles, which might hide query performance bottlenecks.
- **UI Overflow**: Mock values must match valid structural bounds to prevent frontend grid layouts from breaking when real values are connected.

---

## 7. Sprint Dependency Matrix

```mermaid
graph TD
    S2[Sprint 02: Core Security] --> S3[Sprint 03: Posts & Social Module]
    S3 --> ReplacePostCounts[Replace Post Mocks]
    S3 --> ReplaceSocialCounts[Replace Social Mocks]
    S4[Sprint 04: Media Vault] --> ReplaceStorage[Replace Storage Mocks]
    S5[Sprint 05: Queue Worker] --> ReplaceUpcoming[Replace Calendar Mocks]
```

- **Sprint 03**: Remove Social Connections and Post Status mock telemetry.
- **Sprint 04**: Remove Media storage utilization mock telemetry.
- **Sprint 05**: Remove Upcoming scheduling and queue mock telemetry.

---
*Status: Approved Governance Policy*  
*Owner: Lead Security & Data Architect*
