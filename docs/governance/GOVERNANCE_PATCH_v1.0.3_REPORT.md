# Governance Patch v1.0.3: Multi-Tenant, Pages, & Security Review

This verification and audit report supports the **ContentPilot Governance v1.0.3** patch checklist prior to Sprints initiation.

---

## 🗃️ 1. Multi-Tenant Verification Report

### Schema Analysis
A strict scan of `apps/api/prisma/schema.prisma` was conducted for the presence of `workspaceId` or `tenantId` fields across the requested entities:

| Model Entity | DB Map Table | `workspaceId` Field | `tenantId` Field |
|---|---|---|---|
| **User** | `users` | ❌ Absent | ❌ Absent |
| **SocialAccount** | `social_accounts` | ❌ Absent | ❌ Absent |
| **Gallery** | `galleries` | ❌ Absent | ❌ Absent |
| **Post** | `posts` | ❌ Absent | ❌ Absent |
| **PostDestination**| `post_destinations` | ❌ Absent | ❌ Absent |
| **PostComment** | `post_comments` | ❌ Absent | ❌ Absent |

### Business Impacts
1. **Single-User Workspace Limitation**: Currently, a User directly links to a Plan. There is no concept of a separate Workspace entity. A user *is* the workspace.
2. **Agency Scaling Debt**: The target audience includes "Agency Users". Under the current model, an agency user cannot invite multiple clients, nor can they isolate channels by client boundary without creating separate email logins.
3. **Data Leakage Risk**: Without a hard database-level tenant isolation indicator (`workspaceId` check), queries rely entirely on `userId` joins. In multi-user workspaces (e.g. teams), data leakage risks increase.

### Proposed Migration Strategy (Sprint 03 Target)
1. **Introduce a `Workspace` Model**:
   ```prisma
   model Workspace {
     id             String          @id @default(uuid()) @db.Uuid
     name           String
     country        String
     currency       String
     users          User[]
     socialAccounts SocialAccount[]
     posts          Post[]
     galleries      Gallery[]
     createdAt      DateTime        @default(now())
   }
   ```
2. **Establish Relations**: Add `workspaceId String @db.Uuid` to `users`, `social_accounts`, `posts`, and `galleries`.
3. **Transition Migration**:
   - Write a migration script that auto-generates a single default `Workspace` for each existing `User` record.
   - Set the `workspaceId` fields to point to these generated workspaces.
   - Enforce non-nullable constraints.

---

## 🖥️ 2. Page Structure Verification Report

A cross-check of `apps/web/src/pages/` versus the `prototype/screen-inventory.md` registry confirms that a 1 screen = 1 page match exists. However, three key components are flagged as potential **God Components** if implemented without strict subdivision:

### Flagged Components

#### 1. `SettingsPage.tsx`
*   **Inventory Context**: `/settings` (Access Role: USER, Layout: APP_LAYOUT)
*   **Complexity Drivers**: Needs to render Profile settings, timezones, Indonesian/International billing controls, currency locking rules, date formats, and week start days.
*   **Recommendation**: Break into localized feature sub-components:
    *   `ProfileSection.tsx`
    *   `RegionalConfigSection.tsx` (Handles country, timezone, language, formats)
    *   `WorkspaceBillingSection.tsx` (Handles locks & currency switches)

#### 2. `AdminPage.tsx`
*   **Inventory Context**: `/admin` (Access Role: ROOT, Layout: ADMIN_LAYOUT)
*   **Complexity Drivers**: Houses plan quotas configurations, payments providers keys configurations, Claude/Gemini AI API switches, onboarding monitors, and security audit logs.
*   **Recommendation**: Implement a tab-view separator split:
    *   `plans/PlansAdminTab.tsx`
    *   `gateways/GatewaysAdminTab.tsx`
    *   `ai/AiKeysAdminTab.tsx`
    *   `fraud/FraudLogsAdminTab.tsx`

#### 3. `WizardPage.tsx`
*   **Inventory Context**: `/wizard` (Access Role: USER, Layout: WIZARD)
*   **Complexity Drivers**: Coordinates 6 progressive state screens (Platforms, Media, AI Captions, First Comments, Previews, Timezones).
*   **Recommendation**: Do not embed step HTML blocks inline. Coordinate steps using a layout template container and export step rendering states into separate child components:
    *   `steps/PlatformSelectStep.tsx`
    *   `steps/MediaUploadStep.tsx`
    *   `steps/CaptionGenStep.tsx`
    *   `steps/FirstCommentStep.tsx`
    *   `steps/MobilePreviewStep.tsx`
    *   `steps/TimezoneSchedulerStep.tsx`

---

## 🛡️ 3. Prototype Route Security Recommendation

The interactive prototype is mapped to the `/prototype` route in `apps/web/src/routes/index.tsx` as a layout validation benchmark. To prevent leakages in production while maintaining standard developer onboarding:

### Recommendation
1.  **Vite Compile-Time Flagging**:
    Disable route inclusion entirely in production bundles unless explicitly authorized. Update `apps/web/src/routes/index.tsx` to conditionally include the route based on node environment variables:
    ```typescript
    const isDevelopment = import.meta.env.DEV;
    
    export const router = createBrowserRouter([
      // ... standard app routes ...
      ...(isDevelopment ? [{
        path: "/prototype",
        element: <PrototypeApp />
      }] : [])
    ]);
    ```
2.  **Role Access Limitation**:
    For staging or UAT validation builds, restrict route access by wrapping the prototype inside the `RootGuard` (Superadmin authorization check). This keeps the visual reference secure and inspectable by product designers.

---

## 🚀 4. Sprint 02 Backlog & Execution Order

### Database Order
1. Seed default `plans` configurations.
2. Initialize default `users` tables.
3. Configure `settings` structures.

### Backend Endpoints Order
1. `POST /auth/register` (register workspace account)
2. `POST /auth/login` (retrieve token pair)
3. `POST /auth/refresh` (extend session validity)
4. `POST /auth/logout` (session invalidation)
5. `GET /users/me` & `PATCH /users/me` (profile handling)
6. `GET /plans` & `GET /plans/current` (subscription limits query)
7. `GET /users/me/settings` & `PATCH /users/me/settings` (timezone, currency config)
8. `GET /dashboard/summary` (counters aggregation)
9. `GET /dashboard/calendar` (scheduler grid aggregation)
10. `GET /dashboard/upcoming-posts` (queue diagnostic)
11. `GET /dashboard/provider-health` (status monitoring)
