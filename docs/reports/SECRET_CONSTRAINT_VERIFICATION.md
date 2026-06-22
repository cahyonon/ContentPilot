# Platform Secret Active Constraint Verification Report

This report outlines the design, implementation, and E2E verification results of the security constraint preventing multiple active secrets from existing simultaneously for a single provider.

## 🛡️ Constraint Requirement

At any given point, a provider (e.g., `OpenAI`) must have at most **one active secret** registered in the database.
* **Invalid State:**
  ```text
  OpenAI
   ├── v1 ACTIVE
   └── v2 ACTIVE
  ```
* **Valid State:**
  ```text
  OpenAI
   ├── v1 INACTIVE
   └── v2 ACTIVE
  ```

## ⚙️ Locking & Transactional Implementation

Because standard Prisma uniqueness constraints do not support PostgreSQL-specific partial indexes natively in a database-agnostic schema file, a **Transactional Guard with Pessimistic Row Locking** has been implemented.

* **Target Method:** `rotateSecret(user, data)` in `AdminService`
* **Implementation Details:**
  1. Starts a database transaction (`$transaction`).
  2. Runs a transaction-level advisory lock using the provider name's hash to serialize rotations for a brand new provider:
     ```sql
     SELECT pg_advisory_xact_lock(hashtext('OpenAI'))
     ```
  3. Executes a row-level lock on existing platform secrets for the provider to block concurrent updates:
     ```sql
     SELECT id FROM platform_secrets WHERE provider = 'OpenAI' FOR UPDATE
     ```
  4. Finds and deactivates any existing active secret for this provider.
  5. Inserts the new secret with `isActive = true` and an incremented version.
  6. Commits atomically.

## 🧪 Verification Test Cases & Results

All cases were verified through simulated E2E runs via `src/test-root-guard.ts`.

### Case 1: Rotate OpenAI Secret
* **Action:** Repeatedly rotated the secret for a test provider.
* **Expected Result:** Only the latest version is marked `isActive = true` while previous ones are deactivated.
* **Database State:** Verified that version 1 was set to `isActive = false` and version 2 was set to `isActive = true`.
* **Verification Status:** **PASSED**

### Case 2: Parallel Rotation Requests
* **Action:** Dispatched 5 concurrent API requests to rotate the same provider's secret simultaneously.
* **Expected Result:** Database serialization occurs; no race conditions occur and only 1 secret remains active.
* **Database State:** Verified that exactly one row has `isActive = true`. All other parallel versions were correctly deactivated in order.
* **Verification Status:** **PASSED**

### Case 3: Rollback During Failure
* **Action:** Triggered a rotation using an invalid date string for `expiresAt` (causing a PostgreSQL data parsing exception).
* **Expected Result:** The entire transaction fails and rolls back; the previously active secret remains active.
* **Database State:** Verified that the initial active secret remains `isActive = true` and no corrupted/new rows are left active.
* **Verification Status:** **PASSED**
