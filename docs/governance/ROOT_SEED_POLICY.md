# Root User Bootstrapping & Seeding Policy

This policy governs the security, environment boundaries, and execution constraints for provisioning the initial administrative `ROOT` account within the ContentPilot SaaS platform.

---

## 🔒 1. Core Principles

* **Zero Hardcoded Credentials**: No default passwords, static email targets, or production-ready bypass keys are permitted in any source code, database migration files, or local seeding templates.
* **Environment Isolation**: Administrative bootstrap seeding is strictly constrained by environment flag verification. Seeding is permitted only in local development or sandboxed staging instances.
* **Strict Idempotency**: Administrative provisioning loops must execute using upsert operators or existence checks to prevent duplicate users or state corruption.
* **Seeding Control Flow**: The bootstrap script checks:
  1. If `ENABLE_ROOT_SEED` is explicitly set to `"true"`.
  2. If the current environment is not production (`NODE_ENV !== 'production'`).
  3. If a user with the specified `ROOT_EMAIL` already exists.

---

## ⚙️ 2. Environment Variables Specification

The API container retrieves root seeding properties from secure environment variables:

| Variable | Description | Security Requirement |
| :--- | :--- | :--- |
| `ENABLE_ROOT_SEED` | Toggles the seeding feature (`true`/`false`) | Must be `false` in production. |
| `ROOT_EMAIL` | The target email address for the root admin. | Must be a valid email structure. |
| `ROOT_PASSWORD` | The raw password to hash during bootstrap. | Minimum 12 characters, complex structure. |

---

## 🛡️ 3. Execution Constraints & Audit Trail

1. **Password Hashing**: The seeding flow must use standard secure hashing (e.g., bcrypt with salt factor 10).
2. **Audit Logging**: Successful provisioning of a root account triggers an entry in the `AuditLog` table with the action label `ROOT_SEED_PROVISIONED`.
3. **Fail-Safe Mechanism**: If `ENABLE_ROOT_SEED` is `true` but either variable is empty, the seed script will terminate immediately with an error rather than using fallback values.
