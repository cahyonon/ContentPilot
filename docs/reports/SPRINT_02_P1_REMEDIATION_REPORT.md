# Sprint 02 P1 Remediation Report

This report documents the design changes, implementation tasks, and security hardening executed during the **Sprint 02 P1 Remediation** phase.

---

## 🔒 Security Hardening

### 1. JWT Migration Summary
- **Before**: ContentPilot used a custom lightweight JWT signature helper using Node's `crypto` module.
- **After**: Migrated the authentication system to industry-standard NestJS/Passport modules:
  - **`@nestjs/jwt`**: Used for issuing access tokens (15-minute expiry) and refresh tokens (30-day expiry).
  - **`passport-jwt`**: Authenticates requests statefully.
  - **`JwtStrategy`**: Validates the Bearer access token on secured routes.
  - **`JwtGuard`**: Restricts controller actions to authorized users.

### 2. Password Migration Summary
- **Before**: Password hashing used native `pbkdf2Sync` with SHA-512.
- **After**: Replaced PBKDF2 with **`bcrypt`** (work factor cost = 12).
- **Centralization**: Created a dedicated `PasswordService` to encapsulate all hashing and verification logic.
  - Hashing and verify calls are removed from repositories and controllers, adhering to a strict separation of concerns.

### 3. Stateful Refresh Token Strategy
- **Database Persistence**: Added `refreshTokenHash String?` to the `User` model in `schema.prisma` to hold the bcrypt hash of active refresh tokens.
- **`RefreshTokenGuard`**:
  - Intercepts requests on `POST /auth/refresh`.
  - Verifies token integrity and expiration.
  - Queries the database for the user, then uses `bcrypt.compare` to validate the incoming refresh token against the stored hash.
- **Logout Flow**:
  - `POST /auth/logout` explicitly deletes the `refreshTokenHash` from the database.
  - Revokes session access on next refresh attempt (prevents replay attacks).
  - Enforces stateful logout.

---

## 🌐 ADR-007: Single Workspace Per User

### Decision Summary
ContentPilot v1.0 enforces a **Single Workspace Per User** architecture. 
- Removed all concepts of multi-tenancy (`tenant_id`, `workspace_id`, `organization_id`, `workspace_members`, etc.).
- All posts, assets, and localization settings map directly to the authenticated `user_id`.

### Reason
- Simplifies authorization models.
- Lowers operational overhead.
- Direct alignment with the creator/solo affiliate target audience.

---

## 📁 Files Modified

| File Path | Description of Changes |
| --- | --- |
| `apps/api/prisma/schema.prisma` | Added `refreshTokenHash String?` to the `User` model. |
| `docs/database/schema.prisma.snapshot` | Removed outdated `workspaceId` definition. |
| `docs/database/Database_Schema_v2_ContentPilot.md` | Removed `workspace_id` column. |
| `apps/api/src/modules/auth/password.service.ts` | **(New)** Implemented bcrypt password service. |
| `apps/api/src/modules/auth/jwt.strategy.ts` | **(New)** Implemented passport-jwt validation strategy. |
| `apps/api/src/modules/auth/jwt.guard.ts` | **(New)** Standardized route protection. |
| `apps/api/src/modules/auth/refresh-token.guard.ts` | **(New)** Stateful database-lookup validation. |
| `apps/api/src/modules/auth/auth.service.ts` | Refactored registration/login/refresh logic to use `PasswordService`, `JwtService`, and database hashing. |
| `apps/api/src/modules/auth/auth.controller.ts` | Wired guarded logout, stateful refresh, and current user info endpoints. |
| `apps/api/src/modules/auth/auth.module.ts` | Registered `PassportModule`, `JwtModule`, strategies, and guards. |
| `apps/api/src/modules/plan/plan.module.ts` | Updated module imports to depend on `AuthModule` for guards. |
| `apps/api/src/modules/settings/settings.module.ts` | Updated module imports to depend on `AuthModule`. |
| `apps/api/src/modules/dashboard/dashboard.module.ts` | Updated module imports to depend on `AuthModule`. |
| `apps/api/src/modules/user/user.module.ts` | Updated module imports to include `AuthModule` via `forwardRef`. |
| `docs/decisions/ADR-007-Single-Workspace-Per-User.md` | **(New)** Documented architecture decision record. |

---

## 🚀 Migration & Verification Steps

1. **Install Dependencies**:
   ```bash
   npm install @nestjs/jwt @nestjs/passport passport passport-jwt jsonwebtoken bcrypt --workspace=api
   npm install -D @types/bcrypt @types/passport-jwt @types/jsonwebtoken --workspace=api
   ```
2. **Apply Database Migration**:
   ```bash
   npx prisma db push --accept-data-loss
   ```
3. **Verify API Compilation**:
   ```bash
   npm run build --workspace=api
   ```

---
**Status:** Sprint 02 P1 Remediation Complete  
**Security:** Hardened  
**ADR-007:** Accepted  
**Build:** Passed  
