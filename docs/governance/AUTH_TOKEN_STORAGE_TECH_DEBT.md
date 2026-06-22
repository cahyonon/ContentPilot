# Technical Debt: Authentication Token Storage Location

## Status
ACCEPTED TECHNICAL DEBT

## Current Implementation
- **Access Token**: Stored in `localStorage` (`cp_access_token`).
- **Refresh Token**: Stored in `localStorage` (`cp_refresh_token`).

Both tokens are read by the frontend store (`auth.store.ts`) and injected as request authorization headers.

---

## ⚠️ Security Risks

### 1. Cross-Site Scripting (XSS) Vulnerability
Since `localStorage` is fully accessible to any JavaScript running on the page, an XSS injection (e.g., via compromised dependencies, content-security-policy bypass, or unescaped user inputs) would allow an attacker to:
- Instantly extract both active access tokens and refresh tokens.
- Exfiltrate tokens to remote servers without user detection.

### 2. Session Hijacking & Persistent Access
Because the refresh token has a **30-day lifetime**, an exfiltrated refresh token allows an attacker to generate new access tokens on behalf of the user continuously. Even though refresh token rotation (RTR) is active, if the client is offline, the attacker's first rotated refresh call wins, locking out the legitimate user and compromising the account.

### 3. Lack of Client Isolation
Unlike HttpOnly cookies, tokens in `localStorage` do not benefit from native browser security properties (e.g., `Secure`, `SameSite`, `HttpOnly`).

---

## 🔒 Target Future Architecture

To harden session management to bank-grade standards, the token storage will be refactored as follows:

```
┌────────────────────────┐         ┌────────────────────────┐
│     Zustand Store      │         │   HttpOnly Cookie      │
│  (In-Memory JS State)  │         │  (Secure, SameSite)    │
├────────────────────────┤         ├────────────────────────┤
│   Access Token (AT)    │         │   Refresh Token (RT)   │
│  - Expiry: 15 minutes  │         │  - Expiry: 30 days     │
│  - Cleared on refresh  │         │  - Read/Write: Browser │
└────────────────────────┘         └────────────────────────┘
```

1. **Access Token**:
   - **Storage**: Kept strictly **in-memory** within the Zustand state machine.
   - **XSS Mitigation**: If an attacker gets XSS access, they cannot query local storage for active tokens. They can only capture the in-memory token, which expires in 15 minutes.

2. **Refresh Token**:
   - **Storage**: Stored in a browser-managed cookie.
   - **Security Flags**:
     - `HttpOnly`: Makes the cookie invisible to client-side scripts, completely blocking XSS extraction.
     - `Secure`: Restricts transmission to HTTPS channels only.
     - `SameSite=Lax` / `SameSite=Strict`: Prevents Cross-Site Request Forgery (CSRF) token extraction during third-party site requests.
   - **Verification**: The `/auth/refresh` endpoint reads the cookie directly from the HTTP headers, performs the DB hash comparison, and returns the new access token in the JSON body, writing the rotated refresh token back to the secure cookie.

---

## 🗓️ Migration Schedule & Action Plan

- **Target Phase**: **Sprint 06** or **Production Hardening Phase**.
- **Scope of Work**:
  - Refactor `/auth/login` and `/auth/refresh` controllers to set headers with `Set-Cookie`.
  - Refactor `/auth/logout` to clear cookie headers via `Max-Age=0`.
  - Refactor frontend `api.service.ts` to request refresh without body payloads.
  - Implement a silent-auth initializer component to retrieve a fresh access token on site load (as Zustand in-memory state clears on page reloads).

---
*Accepted: 2026-06-20*  
*Security Architecture Governance Board*
