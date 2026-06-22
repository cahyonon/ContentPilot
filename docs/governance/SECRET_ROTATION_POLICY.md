# Platform Secret Rotation Policy

This policy governs the configuration, encryption, and lifecycle rotation requirements for platform-level integration API credentials (e.g., OpenAI, Claude, Meta Ads) within the ContentPilot system.

---

## 🔒 1. Cryptographic Protection & Access Controls

* **Enforced Encryption**: All secret values must be encrypted using AES-256-GCM before writing to the database table (`platform_secrets`).
* **Root-Only Permissions**: Read access to masked values and write access to trigger rotations are strictly restricted to authenticated users containing the `ROOT` role.
* **No Client Exfiltration**: Plaintext values are never returned to client interfaces; they must be masked (e.g., `sk-proj-••••••••••••abcd`) in all response payloads.

---

## 🔄 2. Rotation Lifecycle & Version Control

To prevent downtime and trace audit trails, secret rotation adheres to a strict multi-versioning schema:

1. **Transactional Atomicity**: Any rotation must run within a database transaction block (`$transaction`).
2. **Soft Decommissioning**: When a new secret is provisioned, the current active secret row is set to `isActive = false`. No rows are physically deleted.
3. **Version Increment**: The system reads the version of the current active secret and increments it (`newVersion = oldVersion + 1`).
4. **Active Expiry**: If a secret contains an `expiresAt` timestamp, the scheduler or application must reject its usage if the current date exceeds the expiration.
5. **Auditing**: Every rotation event generates an `AuditLog` record containing:
   - Action type: `API_KEY_ROTATED`
   - Metadata payload: `{ provider: "OpenAI", oldVersion: 1, newVersion: 2 }`

---

## ⚠️ 3. Disaster Recovery & Rollback

* In the event that a rotated key fails connectivity checks, administrators can trigger a manual fallback rotation back to the previous known-good value by creating a new version containing the prior key content.
