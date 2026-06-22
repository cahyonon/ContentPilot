# Social Credential Encryption Strategy

This document outlines the cryptographic architecture, credential management, key rotation policies, and disaster recovery procedures of **ContentPilot SaaS v1.0**.

---

## 🔒 Cryptographic Configuration

To ensure absolute confidentiality and integrity of third-party social credentials (e.g., TikTok access/refresh tokens), we use **Authenticated Encryption with Associated Data (AEAD)**:

- **Algorithm**: `AES-256-GCM` (Galois/Counter Mode)
- **Key Length**: 32 bytes (256 bits)
- **Initialization Vector (IV)**: 12 bytes (cryptographically secure random bytes generated on every encryption operation)
- **Authentication Tag**: 16 bytes (verifies cipher text integrity and source authenticity)

---

## 🔑 Secret Management & Environment Variables

Key settings are injected via secure runtime environment variables:

- `SOCIAL_TOKEN_SECRET`: The primary encryption key currently used to encrypt new credentials.
- `SOCIAL_TOKEN_SECRET_PREVIOUS`: The previous encryption key. Retained as a fallback during rotation transitions.

> [!WARNING]
> Both keys must be exactly 32 ASCII characters (32 bytes) long. If keys do not meet the length check, they are ignored.

---

## 🔄 Key Rotation Strategy

When a secret key rotation event is triggered:

```
Step 1: Set SOCIAL_TOKEN_SECRET_PREVIOUS = (old primary key)
Step 2: Generate a new 32-byte cryptographically secure string
Step 3: Set SOCIAL_TOKEN_SECRET = (new primary key)
Step 4: Deploy configuration updates to API servers
```

### Fallback Decryption Cycle
1. **Primary Check**: API attempts decryption using the primary `SOCIAL_TOKEN_SECRET`.
2. **Fallback Check**: If authentication tag check fails (throws error), the decryptor catches the exception and immediately attempts decryption using `SOCIAL_TOKEN_SECRET_PREVIOUS`.
3. **Failure State**: If all keys fail, an explicit error is returned, indicating invalid credentials.

### Future Re-encryption Job (Sprint 06)
A background worker will scan database records. Any record successfully decrypted with `SOCIAL_TOKEN_SECRET_PREVIOUS` will be immediately re-encrypted using the new `SOCIAL_TOKEN_SECRET` and saved, purging old keys.

---

## 🛠️ Disaster Recovery & Failure Strategy

### 1. Key Backups & Recovery
- Keys must never be stored inside the git repository.
- Use a Secure Vault service (e.g., AWS Secrets Manager, Vault, or HashiCorp Vault) to snapshot secrets.
- In the event of config loss, restore the environment settings from vault snapshots.

### 2. Incident Response (Compromise)
If an encryption key is exposed:
1. Revoke all user sessions.
2. Invalidate social credentials by notifying users to disconnect and reconnect their integrations.
3. Deploy a new primary key, and wipe compromised records from database tables.

### 3. Decryption Failures
If a database record payload is corrupted or decrypted with an invalid key:
- Throw a clear `Decryption failed` error.
- Mark the `SocialAccount` status as `EXPIRED` or `ERROR`.
- Prompt the user to re-authenticate (reconnect) their platform inside the UI dashboard.

---
*Verified: 2026-06-20*  
*Principal Security Architect Board*
