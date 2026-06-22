# Sprint 07 Hardening Report: Billing & Subscription Reliability

## 1. Feature Remediation & Hardening Actions

### PATCH-01: Payment Observability & Audit Trail
- Refactored `PaymentAttempt` model to store rich metadata (request/response payloads, attempt numbers, error messages, and codes).
- Integrated `PaymentAttempt` logging across the checkout initialization, manual upgrade, and webhook execution lifecycles in `PaymentService`.
- Created the payment attempt telemetry governance policy (`docs/governance/PAYMENT_ATTEMPT_POLICY.md`).

### PATCH-02: Sequential Invoice Numbering
- Designed and built the `InvoiceNumberGeneratorService` to generate location-aware, collision-free invoice numbers (format: `CP-ID-YYYYMM-XXXXXX` and `CP-US-YYYYMM-XXXXXX`).
- Employs database transaction isolation blocks to safely query, increment, and assign sequential invoice counts.
- Created numbering architecture documentation (`docs/architecture/INVOICE_NUMBERING_STRATEGY.md`).

### PATCH-03: Soft Country Lock
- Added `countryLockedAt` and `countryLockedBy` fields to the `User` database schema.
- Automatic locking of billing countries occurs immediately following a customer's first successful payment checkout or plan upgrade.
- Implemented the `CountryLockService` to validate country preferences during checkout and allow overrides exclusively to administrators holding the `ROOT` role.
- Programmed auditing logs prefixing `[AUDIT] USER_COUNTRY_LOCK_UNLOCKED` when overrides are executed.
- Created lock policy documentation (`docs/governance/COUNTRY_LOCK_POLICY.md`).

### PATCH-04: Immutable Plan Snapshots
- Implemented `PlanFeatureSnapshot` creation linked directly to `Invoice.snapshotId` upon checkout and upgrade cycles.
- Ensured invoices reference frozen snapshots instead of current live plans to preserve historic billing records against future catalog updates.
- Created snapshot strategy documentation (`docs/architecture/PLAN_SNAPSHOT_STRATEGY.md`).

### PATCH-05: Lifecycle Automation Background Worker
- Created `SubscriptionLifecycleService` hosting a periodic scanning loop scheduled to execute hourly.
- Scans and enqueues background queue jobs of type `SUBSCRIPTION_TRANSITION` when trial, grace, or cancellation periods end.
- Built `SubscriptionTransitionWorker` to process transitions, applying atomic downgrades to `FREE` plans and updating subscriptions.
- Implemented job deduplication using deterministic idempotency keys.
- Created transition worker documentation (`docs/architecture/SUBSCRIPTION_LIFECYCLE_WORKER.md`).

---

## 2. Database Changes
All database migration scripts were successfully deployed and verified:
1. `enrich_payment_attempt_and_add_country_lock_fields`: Populated country locks and attempt counters.
2. `immutable_plan_feature_snapshot`: Linked snapshots to invoices.
3. `add_subscription_transition_queue_type`: Registered the transition job type in the database schema.

---

## 3. Tech Debt & Governance Updates
- **TD-018**: Registered "Payment Gateway Still Mock" (**Medium**, Backlog).
- **TD-019**: Registered "Tax Engine Missing" (**Low**, Backlog).
- **TD-020**: Registered "Coupon & Promotion Engine Missing" (**Low**, Backlog).
- **TD-021**: Registered "Subscription Lifecycle Scheduler Missing" as **RESOLVED** via the hourly transition scanner.

---

## 4. UI Adjustments
- **BillingPage**: Added a detailed, responsive table presenting all grouped payment attempts (Attempt Number, Gateway, Status, Error Code, Error Message, Attempted At).
- **SubscriptionPage**: Added a locked/unlocked Billing Country Badge and Lock Status indicator reflecting the soft lock status of the profile.

---
*Prepared by the Engineering and SRE teams for Sprint 08 Superadmin UI consumption.*
