# Route Map Registry

This document defines the routing table and path access controls for the ContentPilot system. 

All paths are **LOCKED** and must be enforced during application routing implementation.

---

## 🚦 Route Table

| Route Path | Route Type | Auth Guard | Screen / Target View | Access Role | Description | Status |
|---|---|---|---|---|---|---|
| `/login` | PUBLIC | GuestOnly | Login Page | Anonymous | Guest access for account login and entry credentials | LOCKED |
| `/register` | PUBLIC | GuestOnly | Register Page | Anonymous | Guest access to set up accounts and configure initial workspace settings | LOCKED |
| `/dashboard` | PROTECTED | JwtGuard | Dashboard Overview | User / Root | Workspace metrics, upcoming queue runs, and summary graphs | LOCKED |
| `/calendar` | PROTECTED | JwtGuard | Calendar Grid | User / Root | Interactive calendar display of social queue schedules | LOCKED |
| `/queue` | PROTECTED | JwtGuard | Queue Monitor | User / Root | Database-backed queue jobs and worker execution monitoring. | LOCKED |
| `/social` | PROTECTED | JwtGuard | Social Accounts | User / Root | Accounts connection page with platform limit CTA check overlay | LOCKED |
| `/gallery` | PROTECTED | JwtGuard | Gallery Library | User / Root | Assets library showing grid details and upload buttons | LOCKED |
| `/posts` | PROTECTED | JwtGuard | Post Scheduling | User / Root | List of draft, scheduled, queued, and dispatched posts | LOCKED |
| `/usage` | PROTECTED | JwtGuard | Usage Metrics | User / Root | Workspace API usage counts, storage meters, and limits comparisons | LOCKED |
| `/subscription`| PROTECTED | JwtGuard | Subscription Plan | User / Root | Locally adjusted billing packages comparisons and checkout flow | LOCKED |
| `/audit` | PROTECTED | JwtGuard | Audit Logs | User / Root | Historical operations listing for auditing security logs | LOCKED |
| `/settings` | PROTECTED | JwtGuard | Settings Control | User / Root | Tabset for profile data, team member invites, and workspace setup | LOCKED |
| `/admin` | ROOT_ONLY | RootGuard | Superadmin Portal | Root | Vault credentials setups, pricing adjusters, and fraud prevention | LOCKED |
| `/wizard` | PROTECTED | JwtGuard | Post Creation Wizard| User / Root | Steps selector view for platforms, media, and captions | LOCKED |
| `/wizard-success`| PROTECTED | JwtGuard | Post Success View | User / Root | Enqueued post completion banner and redirect links | LOCKED |
