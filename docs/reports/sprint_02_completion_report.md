# Sprint 02: Authentication, User, Plan, Settings & Dashboard Core

This report documents the completion of Sprint 02 core implementations, establishing the authentication engine, localized workspace configuration settings, dashboard telemetry aggregation, and E2E frontend state wiring for **ContentPilot SaaS v1.0**.

---

## 🗄️ Database Synchronization & Seeding
1. **Schema Synchronization**:
   - Pushed the ERD schemas to the PostgreSQL container and successfully generated the local `contentpilot` database on `localhost:5432`.
   - Updated `prisma.config.ts` to load environment variables via `dotenv/config` to resolve schema validation issues with Prisma CLI.
2. **Self-Healing Runtime Plan Seeding**:
   - Programmed `PrismaService.onModuleInit()` to automatically upsert the foundational subscription plans:
     - **Free Tier** (`FREE`): 1 Social account, 100MB Storage, Basic AI.
     - **Pro Tier** (`PRO`): 5 Social accounts, 5GB Storage, Advanced AI.
     - **Business Tier** (`BUSINESS`): 20 Social accounts, 20GB Storage, Premium AI.

---

## 🛡️ Authentication Module
1. **Security Helpers**:
   - **PBKDF2 Password Hashing**: Utilized native Node.js `crypto` with `pbkdf2Sync` (SHA-512, 10,000 iterations, 64-byte key width) for high-entropy hashing.
   - **Custom JWT Handling**: Native signing and validation engine to avoid dependency overhead and lock-in.
2. **NestJS Guards & Param Decorators**:
   - **`JwtGuard`**: Restricts endpoints to requests with valid `Authorization: Bearer <token>` headers.
   - **`CurrentUser`**: Parameter decorator to easily fetch user payload context inside controllers.
3. **Auth Controllers**:
   - `/auth/register`: Normalized input values, checked email uniqueness, assigned the default `FREE` plan, mapped location defaults, and returned tokens.
   - `/auth/login`: Verified credentials, issued JWT Access & Refresh tokens.
   - `/auth/refresh`: Stateless token rotation issuing fresh access tokens.
   - `/auth/logout`: Clears user sessions.

---

## ⚙️ User Profile & Workspace Settings
1. **Localization Locking Rules**:
   - Dynamically locked currency representation based on country selection:
     - Country = **Indonesia**: Currency = **IDR (Rp)**, Gateways = **Midtrans / Xendit**.
     - Country != **Indonesia**: Currency = **USD ($)**, Gateways = **Paddle / Lemon Squeezy**.
2. **Settings API**:
   - `/users/me/settings` (`GET` / `PATCH`): Fetches and updates regional preferences (Country, Timezone, Language, Date Format, Week Start Day).

---

## 📊 Dashboard Telemetry & Services Health
1. **Aggregations Repository**:
   - Computes total posts count grouped by state (Draft, Scheduled, Queued, Published, Failed).
   - Counts active connected social channels.
   - Summarizes total file size vault storage.
2. **Scheduler & Provider Feeds**:
   - Returns the next 5 upcoming posts scheduled for publication.
   - Mocks live service telemetry checking for AI (Gemini, Claude) and payment providers.

---

## 🎨 Frontend Zustand & React Query Wiring
1. **Authentication Store**:
   - Implemented `useAuthStore` using **Zustand** to persist access tokens, refresh tokens, and user details in `localStorage`.
2. **Interceptors-enabled API Client**:
   - Created `api.service.ts` using native `fetch` to automatically append JWT headers and intercept `401 Unauthorized` responses to refresh access tokens silently.
3. **Custom React Query Hooks**:
   - `useAuth`: Registration, Login, and Logout mutations.
   - `useDashboard`: Summary metrics, Upcoming queue, and Health telemetry queries.
   - `useSettings`: GET settings, PATCH settings mutations.
   - `usePlans`: Available plans and current quota details queries.
4. **Zod Validation & Forms**:
   - Bound Zod schemas (`loginSchema`, `registerSchema`, `settingsSchema`) to forms using **React Hook Form**.
   - Fully wired: `LoginPage`, `RegisterPage`, `SettingsPage`, and `DashboardPage`.

---

## 🧪 Verification & Diagnostics
- **NestJS Server Build**: Compiled successfully (`Exit 0`).
- **Prisma Client Code Generation**: Completed successfully (`Exit 0`).
- **Route Protection**: Implemented `ProtectedRoute` and `GuestRoute` wrappers inside the router map.
