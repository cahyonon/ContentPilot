# OAuth Security Strategy

This document details the security mitigations, threat vectors, and transaction sequence of the third-party OAuth connection engine of **ContentPilot SaaS v1.0**.

---

## ⚡ Threats & Mitigations Matrix

| Threat Vector | Description | Mitigation Strategy |
| --- | --- | --- |
| **Cross-Site Request Forgery (CSRF)** | Attacker tricks a user into completing the OAuth flow with the attacker's authorization code, binding the attacker's social channel to the user's account. | **State Validation**: Server generates a secure state token bound to the authenticated user's ID, validating it on callback. |
| **Replay Attacks** | An eavesdropper intercepts an authorization callback code and attempts to re-submit it. | **One-Time Consumption**: The generated state parameter is immediately popped (deleted) from storage upon validation check. |
| **Token Leakage (Browser)** | Credentials are leaked via query parameters, browser logs, or client storage. | **Encrypted Storage & Sanitized Payloads**: Access tokens are AES-256-GCM encrypted. API endpoints strip all tokens before responding to client requests. |
| **State Manipulation** | Attackers craft custom, predictable, or pre-selected state parameters. | **Cryptographic Entropy**: States are generated using `crypto.randomBytes(32)` providing high cryptographic entropy. |
| **Callback Tampering** | Attackers intercept or edit callback redirects to inject modified fields. | **Redirect URI Whitelisting**: Strict whitelisting of redirect URIs registered on the third-party developer consoles. |

---

## 🔄 OAuth Connection Sequence

```mermaid
sequenceDiagram
    autonumber
    actor User as Content Creator
    participant Web as Web Dashboard
    participant API as API Server
    participant StateSvc as OAuthStateService
    participant Platform as OAuth Provider (e.g. TikTok)
    participant DB as Postgres Database

    User->>Web: Click "Connect Channel"
    Web->>API: POST /social/connect (platform)
    API->>StateSvc: generate(userId)
    StateSvc-->>API: returns secure state token
    API->>Platform: Get authorize URL (state)
    API-->>Web: returns OAuth redirect URL
    Web->>User: Redirects to Provider Authorization Dialog
    User->>Platform: Clicks "Authorize App"
    Platform-->>Web: Redirects to Callback URI (code, state)
    Web->>API: POST /social/callback (platform, code, state)
    API->>StateSvc: consume(state, userId)
    alt State is invalid / expired
        StateSvc-->>API: returns false
        API-->>Web: HTTP 400 Bad Request
    else State is valid
        StateSvc-->>API: returns true
        API->>Platform: Exchange code for Access/Refresh Tokens
        Platform-->>API: returns tokens & profiles
        API->>API: AES-256-GCM encrypt tokens
        API->>DB: Upsert SocialAccount (platform, providerUserId, encrypted keys)
        DB-->>API: confirm save
        API-->>Web: HTTP 201 Created (sanitized profile fields)
        Web->>User: Show "Connection Successful!"
    end
```

---
*Verified: 2026-06-20*  
*Principal OAuth Security Architect*
