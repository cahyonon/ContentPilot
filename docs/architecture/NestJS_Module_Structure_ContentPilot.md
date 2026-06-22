# 🏗️ NestJS_Module_Structure_ContentPilot
Version: v1.0
Architecture: Modular Monolith
Framework: NestJS + Prisma + PostgreSQL + Redis Queue

---

# Design Principles

✅ Modular Monolith

✅ Feature Based Modules

✅ Domain Driven Folder Structure

✅ Queue Ready

✅ Provider Adapter Ready

✅ Testable

✅ Future Agency Ready

---

# Project Structure

```text
src
│
├── app.module.ts
├── main.ts
│
├── common
│   ├── decorators
│   ├── dto
│   ├── exceptions
│   ├── filters
│   ├── guards
│   ├── interceptors
│   ├── middleware
│   ├── pipes
│   ├── constants
│   ├── enums
│   ├── helpers
│   └── utils
│
├── config
│   ├── app.config.ts
│   ├── auth.config.ts
│   ├── database.config.ts
│   ├── queue.config.ts
│   ├── storage.config.ts
│   ├── provider.config.ts
│   └── ai.config.ts
│
├── infrastructure
│   ├── prisma
│   ├── cache
│   ├── queue
│   ├── storage
│   ├── mail
│   ├── logger
│   └── encryption
│
├── modules
│
│   ├── auth
│   ├── users
│   ├── plans
│   ├── dashboard
│   ├── usage
│   ├── activity-log
│   ├── social-accounts
│   ├── galleries
│   ├── posts
│   ├── comments
│   ├── ai
│   ├── jobs
│   ├── payments
│   └── health
│
├── providers
│   ├── social
│   │   ├── meta
│   │   ├── tiktok
│   │   ├── youtube
│   │   └── x
│   │
│   ├── ai
│   ├── payment
│   └── storage
│
└── workers
    ├── scheduler
    ├── post-dispatcher
    └── comment-dispatcher
```

---

# Module Structure Pattern

Every feature module follows:

```text
module-name
│
├── controllers
├── services
├── repositories
├── dto
├── entities
├── mappers
├── policies
├── interfaces
├── events
└── module.ts
```

---

# Auth Module

```text
auth
│
├── controllers
│   └── auth.controller.ts
│
├── services
│   ├── auth.service.ts
│   ├── jwt.service.ts
│   └── password.service.ts
│
├── dto
│   ├── register.dto.ts
│   ├── login.dto.ts
│   └── verify-email.dto.ts
│
└── auth.module.ts
```

Responsibilities:

- Register
- Login
- JWT
- Email Verification
- Password Hashing

---

# Users Module

Responsibilities:

- User Profile
- Current Plan
- Timezone
- Country
- Workspace Metadata

---

# Plans Module

Responsibilities:

- Plan CRUD
- Plan Features
- Upgrade
- Quota Validation

Services:

```text
PlanService
PlanFeatureService
PlanQuotaService
```

---

# Dashboard Module

Responsibilities:

- Dashboard Summary
- Usage Statistics
- Provider Health
- Queue Metrics

---

# Usage Module

Responsibilities:

- Monthly Counters
- Storage Usage
- AI Usage
- Comment Usage

Services:

```text
UsageCounterService
UsageCalculatorService
```

---

# Activity Log Module

Responsibilities:

- Audit Trail
- Security Events
- User Activities

Services:

```text
ActivityLogService
```

---

# Social Accounts Module

```text
social-accounts
│
├── controllers
├── services
├── repositories
├── dto
├── policies
└── social-accounts.module.ts
```

Responsibilities:

- OAuth
- Connect
- Disconnect
- Ownership History
- Token Validation

Services:

```text
SocialAccountService
OAuthService
OwnershipService
TokenService
```

---

# Galleries Module

Responsibilities:

- Upload
- Metadata Extraction
- Thumbnail Generation
- Storage Management

Services:

```text
GalleryService
ThumbnailService
StorageService
MetadataService
```

---

# Posts Module

Responsibilities:

- Draft
- Schedule
- Clone
- Retry
- Cancel
- Partial Success Logic

Services:

```text
PostService
PostScheduleService
PostValidationService
PostCloneService
```

---

# Comments Module

Responsibilities:

- First Comment
- Delay Strategy
- Anti Spam Logic

Services:

```text
CommentService
CommentDelayService
```

---

# AI Module

Responsibilities:

- Caption Generation
- Comment Generation
- Usage Tracking

Services:

```text
AICaptionService
AICommentService
AIUsageService
```

---

# Jobs Module

Responsibilities:

- Job Execution
- Retry
- Monitoring
- Dead Letter Queue

Services:

```text
JobExecutionService
RetryService
DLQService
```

---

# Payments Module

Responsibilities:

- Upgrade Plan
- Webhooks
- Subscription Management

Services:

```text
PaymentService
WebhookService
SubscriptionService
```

---

# Health Module

Responsibilities:

- Health Check
- Queue Status
- Provider Status
- Database Status

Endpoints:

```text
GET /health
GET /health/queue
GET /health/providers
```

---

# Provider Layer

```text
providers
│
├── social
│   ├── social-provider.interface.ts
│   ├── meta-provider.service.ts
│   ├── tiktok-provider.service.ts
│   ├── youtube-provider.service.ts
│   └── x-provider.service.ts
│
├── payment
│   ├── paddle.service.ts
│   ├── lemonsqueezy.service.ts
│   ├── midtrans.service.ts
│   └── xendit.service.ts
│
└── ai
    └── anthropic.service.ts
```

Benefits:

- Provider Agnostic
- Easy API Upgrade
- Easier Unit Testing

---

# Worker Structure

```text
workers
│
├── scheduler
│   └── scheduler.worker.ts
│
├── post-dispatcher
│   └── post-dispatcher.worker.ts
│
└── comment-dispatcher
    └── comment-dispatcher.worker.ts
```

---

# Recommended Dependency Flow

```text
Controller
      │
      ▼
Service
      │
      ▼
Repository
      │
      ▼
Prisma
```

External Integrations:

```text
Service
      │
      ▼
Provider Adapter
      │
      ▼
Third Party API
```

---

# App Module Import Order

```text
ConfigModule
PrismaModule
AuthModule
UsersModule
PlansModule
UsageModule
ActivityLogModule
SocialAccountsModule
GalleriesModule
PostsModule
CommentsModule
AIModule
JobsModule
PaymentsModule
DashboardModule
HealthModule
```

---

# Architecture Characteristics

✅ Modular Monolith

✅ Production Ready

✅ Test Friendly

✅ Queue Ready

✅ Provider Agnostic

✅ Future Agency Ready

✅ Easy Horizontal Scaling

✅ Easy Maintenance
