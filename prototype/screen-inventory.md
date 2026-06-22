# Screen Inventory Registry

This registry lists all approved screens, sub-views, wizard steps, and modals within the ContentPilot prototype. 

All inventory entries are marked as **LOCKED** and cannot be altered without an approved Change Request.

---

## 🖥️ Screen List

| Screen Name | Route Path | Access Role | Layout Type | Responsive Requirement | State Requirement | Freeze Level | Status |
|---|---|---|---|---|---|---|---|
| **Login** | `/login` | PUBLIC | AUTH_LAYOUT | Desktop / Tablet / Mobile | Loading / Success / Error | HARD_LOCK | LOCKED |
| **Register** | `/register` | PUBLIC | AUTH_LAYOUT | Desktop / Tablet / Mobile | Loading / Success / Error | HARD_LOCK | LOCKED |
| **Dashboard Overview** | `/dashboard` | USER | APP_LAYOUT | Desktop / Tablet / Mobile | Loading / Empty / Success / Error | HARD_LOCK | LOCKED |
| **Calendar Grid** | `/calendar` | USER | APP_LAYOUT | Desktop / Tablet / Mobile | Loading / Empty / Success / Error | HARD_LOCK | LOCKED |
| **Queue Monitor** | `/queue` | USER | APP_LAYOUT | Desktop / Tablet / Mobile | Loading / Empty / Success / Error / Retrying / Failed / Processing | HARD_LOCK | LOCKED |
| **Social Accounts** | `/social` | USER | APP_LAYOUT | Desktop / Tablet / Mobile | Loading / Empty / Success / Error / Token Expired / Permission Missing | HARD_LOCK | LOCKED |
| **Gallery Library** | `/gallery` | USER | APP_LAYOUT | Desktop / Tablet / Mobile | Loading / Empty / Success / Error | HARD_LOCK | LOCKED |
| **Post Scheduling** | `/posts` | USER | APP_LAYOUT | Desktop / Tablet / Mobile | Loading / Empty / Success / Error | HARD_LOCK | LOCKED |
| **Usage Metrics** | `/usage` | USER | APP_LAYOUT | Desktop / Tablet / Mobile | Loading / Success / Error | HARD_LOCK | LOCKED |
| **Subscription Plan** | `/subscription` | USER | APP_LAYOUT | Desktop / Tablet / Mobile | Loading / Success / Error | HARD_LOCK | LOCKED |
| **Audit Logs** | `/audit` | USER | APP_LAYOUT | Desktop / Tablet / Mobile | Loading / Empty / Success / Error | HARD_LOCK | LOCKED |
| **Settings Control** | `/settings` | USER | APP_LAYOUT | Desktop / Tablet / Mobile | Loading / Success / Error | HARD_LOCK | LOCKED |
| **Superadmin Portal** | `/admin` | ROOT | ADMIN_LAYOUT | Desktop / Tablet / Mobile | Loading / Success / Error | HARD_LOCK | LOCKED |

---

## 🧙 Wizard Step Sub-views

| Step | Sub-view Name | Target Route | Access Role | Layout Type | Responsive Requirement | State Requirement | Freeze Level | Status |
|---|---|---|---|---|---|---|---|---|
| Step 1 | **Platform Select** | `/wizard` | USER | WIZARD | Desktop / Tablet / Mobile | Loading / Success / Error / Draft | SOFT_LOCK | LOCKED |
| Step 2 | **Media Upload** | `/wizard` | USER | WIZARD | Desktop / Tablet / Mobile | Loading / Success / Error / Draft | SOFT_LOCK | LOCKED |
| Step 3 | **AI Caption Generate** | `/wizard` | USER | WIZARD | Desktop / Tablet / Mobile | Loading / Success / Error / Draft | SOFT_LOCK | LOCKED |
| Step 4 | **First Comment AI** | `/wizard` | USER | WIZARD | Desktop / Tablet / Mobile | Loading / Success / Error / Draft | SOFT_LOCK | LOCKED |
| Step 5 | **Mobile Preview** | `/wizard` | USER | WIZARD | Desktop / Tablet / Mobile | Loading / Success / Error / Draft / Partially Completed | SOFT_LOCK | LOCKED |
| Step 6 | **Scheduler Timezone** | `/wizard` | USER | WIZARD | Desktop / Tablet / Mobile | Loading / Success / Error / Scheduled | SOFT_LOCK | LOCKED |
| Success | **Schedule Success** | `/wizard-success` | USER | WIZARD | Desktop / Tablet / Mobile | Success | SOFT_LOCK | LOCKED |

---

## 💬 Modals & Overlays

| Overlay Name | Trigger Condition | Access Role | Layout Type | Responsive Requirement | State Requirement | Freeze Level | Status |
|---|---|---|---|---|---|---|---|
| **Connect Account Modal** | Clicking "Connect" on Social Accounts page | USER | MODAL | Desktop / Tablet / Mobile | Loading / Success / Error | SOFT_LOCK | LOCKED |
| **Media Detail Modal** | Clicking a thumbnail in Gallery Grid | USER | MODAL | Desktop / Tablet / Mobile | Loading / Success / Error | SOFT_LOCK | LOCKED |
| **Post Detail Modal** | Clicking a post item in Post Grid | USER | MODAL | Desktop / Tablet / Mobile | Loading / Success / Error | SOFT_LOCK | LOCKED |
| **Upgrade Plan Modal** | Exceeding limits / Clicking checkout options | USER | MODAL | Desktop / Tablet / Mobile | Loading / Success / Error | SOFT_LOCK | LOCKED |
