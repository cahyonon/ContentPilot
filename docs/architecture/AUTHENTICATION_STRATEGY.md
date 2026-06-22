# Authentication Strategy & Session Lifecycle

This document describes the authentication architecture, security parameters, and session management logic of **ContentPilot SaaS v1.0**.

---

## 🔄 Authentication & Session Flow

```
Register (bcrypt cost=12)
   │
   ▼
Login (Verify & generate AT [15m] + RT [30d])
   │
   ▼
Authenticated API Requests (Bearer Access Token)
   │
   ▼
Access Token Expired (401 response from JwtGuard)
   │
   ▼
Token Refresh Request (POST /auth/refresh + Body RT1)
   ├── RefreshTokenGuard: checks token integrity & DB hash matches
   └── Success: Generates AT2 + RT2, hashes RT2 in DB, invalidates RT1
   │
   ▼
Logout (POST /auth/logout + JwtGuard)
   └── Server clears refreshTokenHash (Sets to null), revoking session
```

---

## 🛡️ Core Authentication Components

### 1. Centralized Hashing (`PasswordService`)
- All password operations are isolated in `PasswordService` to ensure separation of concerns.
- **Bcrypt (Cost Factor = 12)**: Used instead of PBKDF2. It incorporates a salt automatically to prevent rainbow table attacks and introduces a CPU work factor cost protecting against brute-force attacks.

### 2. Session Integrity Guards
- **`JwtGuard`**: Extends `@nestjs/passport`'s `AuthGuard("jwt")`. It validates incoming Bearer access tokens on all protected endpoints, extracting the payload into `request.user`.
- **`RefreshTokenGuard`**: Custom `CanActivate` guard for `/auth/refresh`. It extracts the refresh token from the request body, verifies its cryptographic signature, checks that its payload matches `{ type: "refresh" }`, and uses `bcrypt.compare` to compare the token against the user's stored `refreshTokenHash`.

### 3. Stateful Token Rotation (RTR)
- Every time a token is refreshed, a **new** access token and a **new** refresh token are issued.
- The new refresh token's bcrypt hash replaces the old hash in the database.
- The old refresh token is immediately invalidated. Even if an attacker steals a refresh token, they can only use it once. If the legitimate user attempts a refresh afterwards, the hashes mismatch and the server detects session reuse, prompting immediate revocation.

### 4. Stateful Session Revocation (Logout)
- Unlike stateless architectures where JWTs cannot be revoked, logout statefully updates the `User` database record:
  ```sql
  UPDATE users SET "refreshTokenHash" = NULL WHERE id = $userId;
  ```
- This permanently invalidates the session and blocks any future access attempts using that refresh token.

---

## 🔒 Threat Mitigation Matrix

| Security Threat | Mitigation Strategy | Implementation Details |
| --- | --- | --- |
| **Brute Force Hashing** | Bcrypt Cost = 12 | Work factor increases the computing time required to hash passwords, making offline attacks unfeasible. |
| **Replay Attacks** | Token Rotation (RTR) | Each refresh token is single-use. The old token hash is overwritten in the DB on every rotation. |
| **Session Hijacking** | Short Access Token Expiration | Access tokens expire in 15 minutes, limiting the window of vulnerability. |
| **Database Compromise** | Hashed Refresh Tokens | If the database is compromised, attackers cannot read refresh tokens, as they are stored as bcrypt hashes. |

---

## 🔮 Future HttpOnly Migration Target (Sprint 06)

To completely mitigate the risk of Cross-Site Scripting (XSS) extraction:
- **Refresh Token Storage**: Will be shifted from client-side `localStorage` to a secure browser cookie.
- **Cookie Flags**:
  - `HttpOnly`: Client-side scripts cannot access the cookie, preventing theft via XSS.
  - `Secure`: Transmitted only over encrypted SSL/TLS channels.
  - `SameSite=Lax`: Defends against CSRF session hijacking.
- **Access Token**: Will remain strictly in-memory (JS runtime variables) via Zustand state.

---
*Verified: 2026-06-20*  
*Security Architect Board*
