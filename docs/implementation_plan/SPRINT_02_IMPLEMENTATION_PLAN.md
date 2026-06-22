# Sprint 02 Implementation Plan: Auth, Profile, & Regional Workspace Engine

This document provides a comprehensive execution specification for **Sprint 02**, defining the modules, database schema initialization steps, API endpoints, serialization DTOs, and frontend state management wrappers.

---

## 📅 Sprint 02 Overview
*   **Theme**: Authentication, User, Plan & Settings Foundation
*   **Version**: Governance v1.0.3 (Ready for Sprint 02)
*   **Database Schema Version**: v1.0

---

## 🛠️ Module Scaffold Definitions

```mermaid
graph TD
    AuthModule --> UserModule
    UserModule --> PlanModule
    UserModule --> SettingsModule
    DashboardModule --> DatabaseModule
```

### 1. `AuthModule`
Provides customer workspace registration, session validation, access token generation, and secure password storage.
*   **Guards**: `JwtGuard`, `RootGuard`, `GuestOnly` (for authentication screens).
*   **Hashing**: bcrypt / argon2 for password security.

### 2. `UserModule`
Manages customer profile details, email addresses, full name modifications, and administrator assignments.

### 3. `PlanModule`
Handles subscription limits, platform features quotas (number of channels, storage volumes), and localized pricing tiers.

### 4. `SettingsModule`
Responsible for workspace settings localization (timezone offsets, currency locks, languages, date formats).

### 5. `DashboardModule`
Coordinates summary counts and scheduled job calendar feeds.

---

## 🗄️ Database Initialization & Seeding Order

To satisfy referential integrity, databases must be initialized in this sequence:

```
1. Plans Table (plans) -> Seed defaults (Free, Creator Pro, Agency)
2. Users Table (users) -> Default workspace administrator account
3. Session Tokens (refresh_tokens) -> Session tracking
```

### Plan Seed Data Definition
The seed file (`apps/api/prisma/seed.ts`) will insert these standard plans:

| Plan ID | Name | Price USD | Price IDR | Channels Quota | Storage Quota | Features |
|---|---|---|---|---|---|---|
| `plan_free` | Free Starter | `$0.00` | `Rp 0` | 1 | 100 MB | `["manual-scheduling"]` |
| `plan_creator`| Creator Pro | `$29.00` | `Rp 435.000` | 5 | 5 GB | `["auto-queue", "ai-assist", "first-comment"]` |
| `plan_agency` | Agency Hub | `$99.00` | `Rp 1.485.000` | 15 | 50 GB | `["auto-queue", "ai-assist", "first-comment", "team-access", "analytics"]` |

---

## 🚀 API Endpoint Implementation Details

### Phase 1: Authentication Engine

#### 1. `POST /auth/register`
Creates a user account, assigns the `plan_free` tier by default, and sets regional fields based on IP location or request body.
```typescript
class RegisterDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(8)
  password: string;

  @IsString()
  fullName: string;

  @IsString()
  country: string; // e.g. "Indonesia" or "United States"
}
```

#### 2. `POST /auth/login`
Validates user credentials and returns access & refresh token structures.
```typescript
class LoginDto {
  @IsEmail()
  email: string;

  @IsString()
  password: string;
}
```

#### 3. `POST /auth/refresh`
Validates the refresh token cookie and issues a new short-lived JWT token.

#### 4. `POST /auth/logout`
Revokes active refresh tokens.

---

### Phase 2: Profiles & Identities

#### 1. `GET /users/me`
Retrieves the profile payload of the authenticated user.

#### 2. `PATCH /users/me`
Updates core metadata such as fullName and email address.

---

### Phase 3: Subscription & Quota Queries

#### 1. `GET /plans`
Returns the list of plans.

#### 2. `GET /plans/current`
Returns the user's active plan limits and quotas.

---

### Phase 4: Localization & Settings Control

#### 1. `GET /users/me/settings`
Returns active regional options.
```json
{
  "country": "Indonesia",
  "timezone": "Asia/Jakarta",
  "language": "id",
  "currency": "IDR",
  "dateFormat": "DD-MM-YYYY",
  "weekStartDay": 1
}
```

#### 2. `PATCH /users/me/settings`
Enforces regional validation rules:
- **Indonesia Billing Lock**: If country = `"Indonesia"`, then currency is locked to `"IDR"` and payments fallback to `"Midtrans"` or `"Xendit"`.
- **Payment Gateway Lock**: If country !== `"Indonesia"`, then currency is set to `"USD"`, and gateways fallback to `"Paddle"` or `"Lemon Squeezy"`.
- **Lock-in Period**: Once a successful payment has been processed, the `country` field is locked.

---

### Phase 5: Dashboard Overview Feeders

#### 1. `GET /dashboard/summary`
Returns dashboard counter stats:
```json
{
  "activeChannelsCount": 4,
  "channelsQuota": 5,
  "scheduledPostsCount": 24,
  "storageUsedBytes": 13002342,
  "storageQuotaBytes": 5368709120
}
```

#### 2. `GET /dashboard/calendar`
Aggregates post schedules grouped by date.

#### 3. `GET /dashboard/upcoming-posts`
Returns the feed of next 5 scheduled publications.

#### 4. `GET /dashboard/provider-health`
Monitors API connectivity:
- Google/TikTok Graph status.
- AI synthesis engines (Gemini/Claude) ping.

---

## 🎨 Frontend State & Client Setup

### 1. Unified State Store (Zustand)
Create `apps/web/src/store/useAuthStore.ts` to manage auth tokens, current user, and workspace locale:
```typescript
interface AuthState {
  token: string | null;
  user: any | null;
  settings: any | null;
  setSession: (token: string, user: any) => void;
  updateLocale: (settings: any) => void;
  clearSession: () => void;
}
```

### 2. Client Queries (React Query)
Integrate `@tanstack/react-query` to handle caching:
- `useQuery({ queryKey: ['profile'], queryFn: getProfile })`
- `useMutation({ mutationFn: updateSettings })`

### 3. Client Schema Validation (Zod)
Define Zod schemas inside `apps/web/src/types/schemas.ts` for profile form submissions:
```typescript
import { z } from "zod";

export const ProfileUpdateSchema = z.object({
  fullName: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
});
```

---

## 📑 Definition of Done (DoD)
A module is marked as **COMPLETE** when it satisfies:

- [ ] **AuthModule**: Register, login, refresh, and logout endpoints function. Access tokens validate via authorization headers. Passwords store as salted hashes.
- [ ] **UserModule**: `/users/me` endpoint returns verified profile data.
- [ ] **PlanModule**: Default subscription tiers seed successfully.
- [ ] **SettingsModule**: Locale setting validations lock country configurations during active billing.
- [ ] **DashboardModule**: Summaries and scheduler date aggregations calculate accurately.
- [ ] **NFRs**: Custom error messages return standard JSON, REST operations show Swagger specs, and test specs pass.
