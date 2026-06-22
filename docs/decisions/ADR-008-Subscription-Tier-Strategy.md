# ADR-008 – Subscription Tier Strategy

- **Status**: ACCEPTED
- **Date**: 2026-06-20

---

## 1. Context
ContentPilot SaaS v1.0 requires a scalable subscription strategy aligned with its primary target market:
- Content Creators
- TikTok Affiliates
- Solo Entrepreneurs
- Small Businesses
- Agencies

The previous subscription proposal (`FREE`, `PRO`, `BUSINESS`) was considered insufficient because it did not clearly separate individual creators, professional creators, and agencies.

---

## 2. Decision
ContentPilot adopts four subscription tiers:
1. **FREE**
2. **CREATOR**
3. **PRO**
4. **AGENCY**

```
FREE ──► CREATOR ──► PRO ──► AGENCY
```

---

## 3. Target Persona

### FREE
- **Target**: New creators, trial users, students, platform evaluators.
- **Purpose**: Product onboarding, feature discovery, conversion funnel.

### CREATOR
- **Target**: TikTok Affiliates, YouTube Creators, Solo Content Creators, Side Hustlers.
- **Purpose**: Core target market, primary conversion plan.

### PRO
- **Target**: Full-time creators, SMEs, professional marketers, multi-channel operators.
- **Purpose**: Power users, higher automation usage.

### AGENCY
- **Target**: Agencies, Social Media Managers, multi-brand operators, teams managing many accounts.
- **Purpose**: Highest tier, maximum quotas, advanced automation features.

---

## 4. Initial Quota Recommendation

| Feature | FREE | CREATOR | PRO | AGENCY |
| --- | ---: | ---: | ---: | ---: |
| Social Accounts per Platform | 1 | 2 | 5 | 10 |
| Monthly Scheduled Posts | 50 | 500 | 2,000 | Unlimited |
| Gallery Storage | 1 GB | 10 GB | 50 GB | 200 GB |
| AI Caption Generation | Limited | Standard | Advanced | Unlimited |
| AI First Comment | ❌ | ✅ | ✅ | ✅ |
| Team Features | ❌ | ❌ | ❌ | Future v2 |

---

## 5. Localization & Payment Integration

### Indonesia (IDR)
- **Currency**: `IDR`
- **Payment Providers**: Midtrans, Xendit

### International (USD)
- **Currency**: `USD`
- **Payment Providers**: Paddle, Lemon Squeezy

---

## 6. Consequences & System Alignment
The following artifacts must comply with this decision:
- **Prisma Enum**: `PlanCode`
- **seed.ts**: Setup standard tier parameters
- **SubscriptionPage**: Display these pricing packages
- **PlanService & pricing rules**: Perform lookup calculations
- **QuotaService**: Validate and enforce channel/scheduling boundaries
- **Payment Routing**: Region gateway selector
- **Dashboard Usage Metrics**: Storage bar progress calculations
- **API Documentation**: Swagger and specs schema updates
- **Prototype Text & future billing modules**

---

## 7. Future Roadmap (v2 Add-ons)
- Extra Social Accounts
- Extra Storage
- AI Credits
- Agency Seat Packs

## 8. AGENCY v2 Roadmap
AGENCY is positioned as:
- **"Social Media Operating System"**

- **Purpose**: Enable users to manage:
  - Organic Content
  - Paid Ads
  - Analytics
  - Multi-brand Operations
  - Team Collaboration

- **Future v2 Features**:
  - `analytics`: Advanced social analytics and ROI dashboard.
  - `multi-brand`: Manage multiple brands/businesses from one account.
  - `priority-support`: Dedicated support and onboarding.
  - `boost-post`: Convert published organic posts into paid campaigns.
  - `meta-ads-manager`: Create and manage Meta Ads campaigns without leaving ContentPilot.
  - `campaign-analytics`: Track paid campaign performance and attribution.
  - `team-seat`: Team collaboration and role-based access.

> [!IMPORTANT]
> These features are strictly part of the **Future v2 Roadmap Only**.
> - DO NOT implement these in v1.
> - DO NOT modify the current v1 prototype.
> - DO NOT introduce database schema changes or API endpoints for these features.

---
*Architecture Review Board*  
*ContentPilot SaaS v1.0*
