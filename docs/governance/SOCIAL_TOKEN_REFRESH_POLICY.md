# Social Token Expiration & Refresh Policy

This document defines the governance rules, retry criteria, invalidation triggers, and scheduled rotation policies for third-party social credentials in **ContentPilot SaaS v1.0**.

---

## 📅 Roadmap Lifecycle

```
Phase 1: Manual Refresh (Current - MVP)
  └─ User manually reconnects their account if the connection fails or credentials expire.

Phase 2: Automatic Token Refresh Scheduler (Sprint 06 - Target)
  └─ Background Queue Worker -> Scheduled cron checks -> Token rotation exchange.
```

---

## 🛠️ Token Refresh & Expiration Rules

### 1. Verification Window
- Access tokens expire within 1 hour to 60 days depending on the platform (e.g. TikTok uses 24-hour tokens, X uses 2-hour tokens).
- A scheduler checks for records where `tokenExpiresAt` is less than **30 minutes** in the future.

### 2. Auto-Refresh Workflow (Target Sprint 06)
1. Query accounts nearing expiration.
2. Decrypt `refreshTokenEncrypted` using the cryptographic helper.
3. Post token exchange payload to provider endpoints.
4. On success:
   - Encrypt new access/refresh tokens.
   - Update `tokenExpiresAt` and set status to `ACTIVE`.
5. On failure, execute the retry rules.

---

## 🔁 Retry, Failure & Notification Rules

### 1. Retry Rules
- In the event of network timeouts or temporary server errors (HTTP 5xx), the scheduler retries the request.
- **Backoff schedule**: Exponential backoff (15 min, 1 hour, 4 hours, 12 hours). Maximum of 4 attempts.

### 2. Invalidation & Disconnection Rules
If the provider returns an authentication failure (HTTP 400/401/403 with `invalid_grant`, `token_expired`, or similar):
- **Immediate Invalidation**: The token is immediately marked as invalid.
- **Status Change**: `SocialAccount` status is set to `EXPIRED`.
- **System Notification**: Trigger user dashboard alert requesting manual reconnection.
- **Queue Suppression**: Stop any scheduled publishing jobs associated with this channel.

### 3. User Notification Rules
- If an auto-refresh fails completely:
  - Deliver in-app alert warning the user.
  - Send an automated email: `"Action Required: Reconnect your {Platform} Account to avoid scheduling interruptions"`.

---
*Verified: 2026-06-20*  
*Product Architecture Board*
