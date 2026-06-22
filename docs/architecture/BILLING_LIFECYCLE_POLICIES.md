# Subscription Engine & Billing Lifecycle Policies

This document outlines the architecture, data models, state transitions, regional routing policies, and security guardrails governing the subscription engine of the **ContentPilot** SaaS platform.

---

## 1. Plan Hierarchies and Feature Quotas

ContentPilot supports four subscription tiers as approved in **ADR-008**:

| Plan Name | Monthly Price (USD) | Monthly Price (IDR) | Social Channels Limit | Storage Quota (Bytes) | Monthly Post Limit | Key Features | AI / Analytics Level |
| :--- | :--- | :--- | :---: | :--- | :---: | :--- | :--- |
| **FREE** | $0.00 | Rp 0 | 1 | 1 GB (1,073,741,824) | 50 | Manual Scheduling | LIMITED AI |
| **CREATOR** | $15.00 | Rp 225,000 | 2 | 10 GB (10,737,418,240) | 500 | Manual Scheduling, AI comments | STANDARD AI |
| **PRO** | $29.00 | Rp 435,000 | 5 | 50 GB (53,687,091,200) | 2,000 | Auto-queue, AI caption & comments | ADVANCED AI |
| **AGENCY** | $99.00 | Rp 1,485,000 | 10 | 200 GB (214,748,364,800) | Unlimited | Auto-queue, AI comment, Analytics | UNLIMITED AI |

---

## 2. Regional Pricing and Gateway Routing

To optimize payment success rates and support regional user onboarding, ContentPilot enforces strict country-locked billing rules:

### A. Routing Constraints
- **Indonesian Accounts (Country: ID / Indonesia)**
  - Currency: **IDR** (Indonesian Rupiah).
  - Allowed Gateways: **Midtrans**, **Xendit**.
- **Global Accounts (Country != Indonesia)**
  - Currency: **USD** (US Dollar).
  - Allowed Gateways: **Paddle**, **Lemon Squeezy**.

### B. Country Locking Policy
- Upon first successful payment, the user's billing country is **permanently locked**.
- Any future checkouts or upgrades are restricted to the locked country and currency to prevent arbitrage and ensure tax compliance.

---

## 3. Subscription State Machine

Subscriptions transition through several distinct states to handle trials, payment failures, grace periods, and cancellations.

```mermaid
stateDiagram-v2
    [*] --> TRIAL : Checkout
    TRIAL --> ACTIVE : Webhook Success (Paid)
    TRIAL --> GRACE_PERIOD : Trial Ends without Payment
    ACTIVE --> GRACE_PERIOD : Expiration / Failed Renewal
    GRACE_PERIOD --> ACTIVE : Settle Invoice (Success)
    GRACE_PERIOD --> EXPIRED : Grace ends (3 days)
    ACTIVE --> CANCELLED : Cancel Renewal (Expires)
    CANCELLED --> EXPIRED : Period Ends
    EXPIRED --> [*]
```

### State Definitions
1. **TRIAL**: Initial state upon checkout. Lasts for **7 days**. Access to plan features is granted.
2. **ACTIVE**: Granted upon successful payment webhook. Auto-renews every **30 days**.
3. **GRACE_PERIOD**: Triggers if renewal fails or trial ends without payment. Lasts for **3 days**.
   - **Restrictions**: No new post creation, no new media uploads, no new social channel connections.
   - **Accessible Data**: Existing media, calendars, and dashboards remain visible (read-only).
4. **EXPIRED**: Triggered if grace period ends without payment. Active feature blocks remain in place.
5. **CANCELLED**: Set if the user disables auto-renewal. The subscription remains active until `expiresAt`, after which it transitions to `EXPIRED`.

---

## 4. Upgrade and Downgrade Flow

1. **Upgrades (Moving to a higher tier)**
   - Applied **immediately**.
   - Current plan updates immediately, and features are provisioned.
   - A prorated invoice is generated, and a checkout session is launched.
2. **Downgrades (Moving to a lower tier)**
   - Applied at the **next billing cycle** to avoid losing remaining usage days.
   - Sets the `pendingPlanId` column on the user's active subscription.
   - On subscription expiration, the scheduler automatically transitions the subscription to the new plan.

---

## 5. Security Guardrails: SubscriptionGuard

The `SubscriptionGuard` executes before guarded routes to evaluate whether user actions fit within plan constraints:

- **Storage Enforcement**: Sums total active file sizes in the user's media vault. If it exceeds the plan storage bytes quota, uploads are blocked with a `403 Forbidden` response.
- **Social Account Enforcement**: Counts connected social accounts. Connection attempts are blocked if they exceed the plan's social channels quota.
- **AI Assist Checking**: Evaluates if the path involves AI generation (`posts/ai/*` or `ai/*`). Restricts access if the active plan features do not include `ai-assist`.
