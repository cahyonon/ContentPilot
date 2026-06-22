# ContentPilot Technical Debt Registry

This registry tracks and governs architectural concessions, security trade-offs, and design compromises made during ContentPilot development.

---

## 📋 Active Debt Registry

### ID: TD-001
- **Title**: Refresh Token in LocalStorage
- **Target**: Sprint 06
- **Status**: **ACCEPTED**
- **Description**: Access and Refresh tokens are stored in the client's `localStorage` and sent over request bodies/headers.
- **Risk**: Exposed to Cross-Site Scripting (XSS) attacks. If an attacker injects malicious JS, they can exfiltrate tokens and hijack user sessions.
- **Severity**: **High**
- **Impact**: Full account takeover.
- **Owner**: Security Architect / Frontend Lead
- **Resolution Plan**: Refactor token delivery to use HTTP-only, secure, SameSite cookies for refresh tokens, keeping access tokens strictly in-memory (Zustand state). See [AUTH_TOKEN_STORAGE_TECH_DEBT.md](file:///c:/1project/ContentPilot/docs/governance/AUTH_TOKEN_STORAGE_TECH_DEBT.md) for full details.

---

### ID: TD-002
- **Title**: Dashboard Mock Aggregation
- **Target**: Sprint 03
- **Status**: **ACCEPTED**
- **Description**: Telemetry endpoints for the dashboard return mock data values representing social connections, storage sizes, and upcoming posts, as the source scheduling/media modules do not exist yet.
- **Risk**: Returning non-production data values that do not correspond to actual table queries.
- **Severity**: **Medium**
- **Impact**: Operational metrics represent placeholder values.
- **Owner**: Lead Backend Developer
- **Resolution Plan**: When individual source modules (Posts, Social Accounts, Vault) are implemented, replace the static arrays with database aggregation queries (`count`, `sum`, `findMany`). See [DASHBOARD_MOCK_DATA_POLICY.md](file:///c:/1project/ContentPilot/docs/governance/DASHBOARD_MOCK_DATA_POLICY.md) for target deadlines.

---

### ID: TD-003
- **Title**: No Session Versioning
- **Target**: Sprint 06
- **Status**: **BACKLOG**
- **Description**: Refresh tokens do not contain a session version or unique identifier beyond user ID. Database holds a single `refreshTokenHash` per user.
- **Risk**: Cannot invalidate individual browser sessions without logging the user out of all devices simultaneously.
- **Severity**: **Low**
- **Impact**: Inability to perform targeted token revoking.
- **Owner**: Backend Architect
- **Resolution Plan**: Introduce a session table or append a `sessionVersion` counter to the user schema and encode it inside the JWT payload, incrementing it on password resets/global revokes.

---

### ID: TD-004
- **Title**: No Device Session Management
- **Target**: v2 Roadmap
- **Status**: **BACKLOG**
- **Description**: The system lacks a user dashboard interface to inspect active logged-in devices, geo-IP locations, and operating systems.
- **Risk**: Users cannot audit their account access trail or selectively revoke compromised devices.
- **Severity**: **Low**
- **Impact**: Limited administrative control over multi-device session states.
- **Owner**: Frontend & Product Owner
- **Resolution Plan**: Extend database session schemas to log user-agent and IP details, and expose an "Active Sessions" settings panel in the v2 roadmap.

---

### ID: TD-005
- **Title**: OAuth State Storage In-Memory
- **Target**: v2
- **Status**: **ACCEPTED**
- **Description**: The OAuth state tokens are kept in an in-memory JS Map in the API process.
- **Risk**: Process restarts clear the states. Cannot scale horizontally across multiple instances or distributed worker nodes.
- **Severity**: **Medium**
- **Impact**: Multi-instance deployments will cause callback authorization failures.
- **Owner**: Security Architect
- **Resolution Plan**: Migrate the state storage to a distributed store like Redis or a database-backed table with TTL configuration.

---

### ID: TD-006
- **Title**: Social Token Refresh Scheduler Missing
- **Target**: Sprint 06
- **Status**: **RESOLVED**
- **Description**: Expiration of third-party social access tokens is not monitored by a background scheduler worker.
- **Severity**: **Medium**
- **Resolution Plan**: Resolved in Sprint 06 via the `REFRESH_TOKEN` queue worker job, which monitors expirations and automatically refreshes credentials.

---

### ID: TD-007
- **Title**: Credential Key Rotation Worker Missing
- **Target**: v2
- **Status**: **BACKLOG**
- **Description**: Credentials encrypted with old secrets remain in the database until they are manually updated or reconnected.
- **Risk**: Decommissioning old keys entirely will break existing connections that haven't been re-encrypted.
- **Severity**: **Low**
- **Impact**: Dependency on keeping old secrets active in config file.
- **Owner**: Backend Architect
- **Resolution Plan**: Introduce a background migration worker that actively re-encrypts old keys with the current primary secret.

---

### ID: TD-008
- **Title**: Provider Health Monitoring Still Mock
- **Target**: Sprint 06
- **Status**: **ACCEPTED**
- **Description**: The health endpoints simulate platform connectivity checks rather than invoking live telemetry ping handshakes.
- **Risk**: Outages or API schema deprecations on social networks will not be caught early.
- **Severity**: **Low**
- **Impact**: Delayed detection of third-party integration downtime.
- **Owner**: Lead Backend Developer
- **Resolution Plan**: Implement real health check pings against the platform's public profile status endpoints.

---

### ID: TD-009
- **Title**: Local Storage Scaling Limitation
- **Target**: Sprint 06 / Cloud Migration
- **Status**: **ACCEPTED**
- **Description**: Media files are stored on the local API container disk via LocalStorageProvider.
- **Risk**: Cannot run multiple api instances concurrently behind a load balancer since uploaded files are not shared across nodes. Also risks data loss if local disk volume fails.
- **Severity**: **High**
- **Impact**: Blocks horizontal scaling and clustering.
- **Owner**: Infrastructure Architect / Storage Lead
- **Resolution Plan**: Implement an AWS S3/Cloudflare R2 compatible `S3StorageProvider` class satisfying the `StorageProvider` interface, and point asset urls to a global CDN.

---

### ID: TD-010
- **Title**: Gallery Garbage Collector Missing
- **Target**: Sprint 06
- **Status**: **RESOLVED**
- **Description**: Physical files remain on disk after a soft delete (`status = DELETED`), resulting in permanent local disk consumption.
- **Severity**: **Medium**
- **Resolution Plan**: Resolved in Sprint 06 via the `GARBAGE_CLEANUP` queue worker job, which scans for soft-deleted assets older than 30 days and removes them from disk and database.

---

### ID: TD-011
- **Title**: Video Metadata Extraction Missing
- **Target**: Sprint 06
- **Status**: **ACCEPTED**
- **Description**: Automation logic to query duration metrics for MP4, MOV, and WEBM video formats is not implemented in MediaMetadataService.
- **Risk**: Video duration returns fallback placeholder values.
- **Severity**: **Low**
- **Impact**: Degraded scheduler validation for video duration constraints.
- **Owner**: Media Integration Lead
- **Resolution Plan**: Replace simple duration placeholders with FFmpeg or MediaInfo-based media parser helper.

---

### ID: TD-012
- **Title**: Thumbnail Generation Missing
- **Target**: Sprint 06
- **Status**: **RESOLVED**
- **Description**: Image compression and video thumbnail generation processes do not trigger upon file uploads.
- **Severity**: **Medium**
- **Resolution Plan**: Resolved in Sprint 06 via the `GENERATE_THUMBNAIL` queue worker job, which generates compressed thumbnails automatically on upload.

---

### ID: TD-013
- **Title**: Storage Quota Concurrent Upload Race
- **Target**: v2
- **Status**: **ACCEPTED**
- **Description**: Quota verification is checked via simple read-sum-write queries, which are subject to race conditions under parallel file uploads.
- **Risk**: Concurrent uploads from different browser tabs could exceed user storage limits.
- **Severity**: **Medium**
- **Impact**: Storage over-allocation beyond subscription thresholds.
- **Owner**: Lead Database Architect
- **Resolution Plan**: Transition quota validations to use a quota reservation system using transactional row locks or Redis distributed locks.

---

### ID: TD-014
- **Title**: Schedule Versioning Missing
- **Target**: Sprint 06
- **Status**: **RESOLVED**
- **Description**: In-flight workers might publish stale versions of posts if a user updates the schedule while the job is running.
- **Severity**: **Medium**
- **Resolution Plan**: Resolved in Sprint 06 by adding `scheduleVersion` field to Post and checking for version parity before worker processes job.

---

### ID: TD-015
- **Title**: Publishing Idempotency Control Missing
- **Target**: Sprint 06
- **Status**: **RESOLVED**
- **Description**: Network glitches or worker restarts can cause a single post to be published multiple times to the same social destination.
- **Severity**: **High**
- **Resolution Plan**: Resolved in Sprint 06 by generating a unique composite `idempotencyKey` for each scheduled destination job.

---

### ID: TD-016
- **Title**: Distributed Queue Scaling Missing
- **Target**: v2
- **Status**: **RESOLVED**
- **Description**: The background worker polling loop runs in-process inside a single backend node.
- **Risk**: Cannot scale horizontally across multiple application servers without worker resource conflicts.
- **Severity**: **Low**
- **Impact**: Limits multi-node scaling.
- **Owner**: Infrastructure Architect
- **Resolution Plan**: Resolved in Sprint 06 Hardening Patch by migrating the queue job selector to use a native PostgreSQL `FOR UPDATE SKIP LOCKED` raw query, allowing safe concurrent execution across multiple worker nodes without job pick-up collisions.

---

### ID: TD-017
- **Title**: Dead Letter Queue (DLQ) Architecture Missing
- **Target**: v2
- **Status**: **BACKLOG**
- **Description**: Jobs that reach their maximum retry count (`maxRetry`) are marked as `FAILED` in the `queue_jobs` table but are not segmented or isolated into a dedicated Dead Letter Queue (DLQ) partition or table.
- **Risk**: Operational clutter in the main queue registry, lack of isolated retry-deadlocks, and no specialized alert routing for permanent failure analysis.
- **Severity**: **Low**
- **Impact**: Slower lookup on active queue tables as failed rows accumulate.
- **Owner**: Backend Architect / SRE
- **Resolution Plan**: Introduce a dedicated `dead_letter_jobs` table or a state partition rule that archives failed jobs exceeding `maxRetry` out of the active hot queue index into a DLQ schema with auto-alerting triggers.

---

### ID: TD-018
- **Title**: Payment Gateway Still Mock
- **Target**: v2
- **Status**: **BACKLOG**
- **Description**: Payment gateway providers (Midtrans, Xendit, Paddle, Lemon Squeezy) are fully simulated mock interfaces rather than live API integrations.
- **Risk**: Production readiness requires integration with actual gateway SDKs and live webhook routing.
- **Severity**: **Medium**
- **Impact**: Hinders live monetary transactions.
- **Owner**: Payment Architect
- **Resolution Plan**: Replace mock provider modules with direct SDK invocations and secure production credential stores in Sprint 08.

---

### ID: TD-019
- **Title**: Tax Engine Missing
- **Target**: v2
- **Status**: **BACKLOG**
- **Description**: Tax engine uses a simplified hardcoded 11% VAT simulation rather than a dynamic location-based tax lookup system.
- **Risk**: Compliance and auditing inaccuracies across varying regional tax jurisdictions.
- **Severity**: **Low**
- **Impact**: Simplified tax calculations.
- **Owner**: FinTech Architect
- **Resolution Plan**: Integrate a production tax calculation service (e.g. Avalara or Stripe Tax).

---

### ID: TD-020
- **Title**: Coupon & Promotion Engine Missing
- **Target**: v2
- **Status**: **BACKLOG**
- **Description**: The platform lacks a formal coupon and promotion validation engine to process discounts programmatically at checkout.
- **Risk**: Inability to run marketing campaigns or handle coupon redemption codes.
- **Severity**: **Low**
- **Impact**: Blocks customer acquisition discounts.
- **Owner**: SaaS Billing Architect
- **Resolution Plan**: Introduce a `PromoCode` model and coupon calculation library.

---

### ID: TD-021
- **Title**: Subscription Lifecycle Scheduler Missing
- **Target**: Sprint 07 Hardening
- **Status**: **RESOLVED**
- **Description**: Subscription state changes (Trial to Grace, Grace to Expired, etc.) were handled lazily at request time rather than automatically.
- **Severity**: **Medium**
- **Resolution Plan**: Implemented automated transitions via an hourly scanner and enqueued `SUBSCRIPTION_TRANSITION` queue worker jobs.

---
---

### ID: TD-026
- **Title**: Analytics Materialized View
- **Target**: v2
- **Status**: **BACKLOG**
- **Description**: Dashboard analytics currently aggregate directly from operational tables. Large datasets may cause slow dashboard queries.
- **Risk**: Performance degradation on administrative queries as transaction volume increases.
- **Severity**: **Medium**
- **Owner**: Database Architect / Backend Lead
- **Resolution Plan**: Migrate analytics metrics collection to PostgreSQL materialized views refreshed out-of-band by a CRON scheduler.

---

### ID: TD-027
- **Title**: Fraud Rule Engine
- **Target**: v2
- **Status**: **BACKLOG**
- **Description**: Incidents are manually aggregated. No automatic rule-based incident generation exists.
- **Risk**: Fraudulent behavior (e.g. card testing, rapid cross-country logins) might bypass manual observation.
- **Severity**: **Medium**
- **Owner**: Security Architect / Payment Lead
- **Resolution Plan**: Build a pattern detection middleware that automatically flags anomalies and inserts them as Incident alerts.

---

### ID: TD-028
- **Title**: Audit Log Retention & Archiving
- **Target**: v2
- **Status**: **BACKLOG**
- **Description**: AuditLog table can grow indefinitely. Requires retention and archive policies.
- **Risk**: Storage bloating on primary transactional DB disk and slower audit queries.
- **Severity**: **Low**
- **Owner**: SRE / Compliance Officer
- **Resolution Plan**: Establish cold storage pipeline (e.g. S3 Glacier) and a partition purge script for logs older than 1 year.

---

### ID: TD-029
- **Title**: System Health Historical Metrics
- **Target**: v2
- **Status**: **BACKLOG**
- **Description**: System Health dashboard provides only point-in-time metrics and lacks historical telemetry, trend analysis, anomaly detection, and alerting.
- **Severity**: **Medium**
- **Owner**: DevOps / SRE Lead
- **Resolution Plan**: Introduce time-series metrics storage, hourly snapshots, materialized views, threshold alert engine, and trend dashboards.

---
*Maintained by the Architecture Review Board*  
*Last Updated: 2026-06-21*


