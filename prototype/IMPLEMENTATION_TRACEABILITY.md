# Implementation Traceability Matrix
**Prototype to Production Mapping**

This matrix establishes traceability from the high-fidelity UI/UX prototype screens through routes, API endpoints, database tables, and modules.

This matrix is part of the official **Single Source of Truth (SSOT)**.

---

## 🗺️ Traceability Table

| Prototype Screen | Route | API Endpoint | Database Table | Backend Module | Frontend Page |
|---|---|---|---|---|---|
| **Login** | `/login` | `POST /api/auth/login` | `users` | `AuthModule` | `LoginPage` |
| **Register** | `/register` | `POST /api/auth/register` | `users`, `workspaces` | `AuthModule` | `RegisterPage` |
| **Dashboard Overview** | `/dashboard` | `GET /api/dashboard/summary`<br>`GET /api/dashboard/calendar`<br>`GET /api/dashboard/upcoming-posts`<br>`GET /api/dashboard/provider-health` | `posts`, `audit_logs` | `DashboardModule` | `DashboardPage` |
| **Calendar Grid** | `/calendar` | `GET /api/posts/calendar` | `posts` | `CalendarModule` | `CalendarPage` |
| **Queue Monitor** | `/queue` | `GET /api/jobs`<br>`GET /api/jobs/:id`<br>`GET /api/jobs/:id/timeline`<br>`POST /api/jobs/:id/retry` | `job_executions` | `QueueModule` | `QueuePage` |
| **Social Accounts** | `/social` | `GET /api/social-accounts`<br>`POST /api/social/connect`<br>`DELETE /api/social/accounts/:id`<br>`POST /api/social/accounts/:id/refresh-token` | `social_accounts` | `ChannelModule` | `SocialAccountsPage` |
| **Gallery Library** | `/gallery` | `GET /api/media` | `media_assets` | `GalleryModule` | `GalleryPage` |
| **Post Scheduling** | `/posts` | `GET /api/posts`<br>`POST /api/posts`<br>`POST /api/posts/:id/retry`<br>`GET /api/posts/:id/destinations/:destinationId` | `posts` | `PostModule` | `PostsPage` |
| **Usage Metrics** | `/usage` | `GET /api/workspaces/usage` | `workspace_usages` | `UsageModule` | `UsagePage` |
| **Subscription Plan** | `/subscription` | `GET /api/plans`<br>`GET /api/plans/current`<br>`POST /api/subscriptions/checkout`<br>`POST /api/subscriptions/webhook` | `plans`, `subscriptions` | `BillingModule` | `SubscriptionPage` |
| **Audit Logs** | `/audit` | `GET /api/audit-logs` | `audit_logs` | `AuditModule` | `AuditPage` |
| **Settings** | `/settings` | `GET /api/users/me/settings`<br>`PATCH /api/users/me/settings` | `users`, `workspace_members` | `SettingsModule` | `SettingsPage` |
| **Superadmin Portal** | `/admin` | `GET /api/admin/plans`, `GET /api/admin/fraud-logs` | `plans`, `fraud_incidents` | `AdminModule` | `AdminPage` |
| **Wizard Post Setup** | `/wizard` | `POST /api/posts/schedule`<br>`POST /api/posts/preview`<br>`POST /api/ai/generate-caption`<br>`POST /api/ai/generate-comments` | `posts`, `job_executions` | `PostWizardModule` | `WizardPage` |
| **Wizard Success** | `/wizard-success` | `GET /api/posts/:id` | `posts` | `PostWizardModule` | `SuccessPage` |
