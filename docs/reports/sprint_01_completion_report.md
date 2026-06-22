# Sprint 01: Project Bootstrap & Monorepo Foundation

This report documents the bootstrap implementation of the production-grade foundation for the **ContentPilot SaaS v1.0**.

---

## 📁 Repository Structure
A clean workspaces monorepo architecture was established:

```
ContentPilot/
├── apps/
│   ├── api/                     # NestJS Backend API
│   │   ├── prisma/              # Prisma DB schemas & migrations
│   │   └── src/                 # Global filters, middlewares, modules
│   └── web/                     # React / Vite / TypeScript / Tailwind CSS
│       ├── src/                 # Layouts, pages, route configurations
│       └── public/              # Public assets and icons
├── packages/
│   ├── tsconfig/                # Shareable TS compiler configurations
│   ├── eslint-config/           # Shareable code quality lint configurations
│   ├── types/                   # Unified TypeScript Domain Type declarations
│   └── ui/                      # Shared UI design system tokens placeholder
├── docs/                        # Specifications, manuals, and developer notes
├── docker/                      # Development and deployment containers
│   └── docker-compose.yml       # Local PostgreSQL database definition
├── package.json                 # Monorepo workspaces coordinator
└── .env.example                 # Standardized environment template configuration
```

---

## 🗄️ Database & Prisma Schema
The database schema (`apps/api/prisma/schema.prisma`) represents the ERD-aligned data mapping:
- **`plans`**: Unified subscription tiers storing localized prices (USD/IDR), quotas, and features list.
- **`users`**: Customer workspace accounts with role, timezone, country, and regional preferences.
- **`social_accounts`**: OAuth tracking for multi-channel posts (TikTok, Facebook, Instagram, YouTube, X).
- **`galleries`**: File storage metadata tracking uploaded image and video assets.
- **`posts`**: Core publication scheduling entity with AI prompt captions.
- **`post_destinations`**: Tracking publication execution statuses per channel.
- **`post_comments`**: AI-generated first comment delays and posting queues.

---

## 🚀 Shared Workspaces Packages
1. **`@contentpilot/types`**: Declares shared model interface shapes for cross-tier communication safety.
2. **`@contentpilot/tsconfig`**: Distributes shared compile targets (`es2022`, `NodeNext`).
3. **`@contentpilot/eslint-config`**: Shares standard lint rules across API and web workspaces.

---

## 🛠️ Global API Infrastructure
NestJS bootstrap configurations established:
- **`RequestIdMiddleware`**: Attaches tracing metadata header `x-request-id` to every incoming request.
- **`HttpExceptionFilter`**: Standardizes error objects output formats.
- **`ResponseInterceptor`**: Wraps success responses with tracing contexts.
- **`CustomValidationPipe`**: Parses and validates query/payload inputs using `class-validator`.
- **`SwaggerModule`**: Generates interactive REST API endpoints documentation pages under `/docs`.
- **`TimezoneHelper`**: Support converting timezone local execution points into UTC.
- **`CountryResolverHelper`**: Localizes pricing multipliers and payment gateway options.

---

## 🎨 Clickable Prototype Reference & Routing
The React web workspace compiles with the full route map:
- Public: `/login`, `/register`
- Protected Application: `/dashboard`, `/calendar`, `/queue`, `/social`, `/gallery`, `/posts`, `/usage`, `/subscription`, `/audit`, `/settings`, `/wizard`, `/wizard-success`
- Root Administration: `/admin`
- **Prototype Reference (`/prototype`)**: The original mockup prototype is fully accessible under this route to serve as the absolute Single Source of Truth reference for developers during active feature sprints.

---

## 🧪 Verification & Compilation Diagnostics
Both backend and frontend packages built successfully:
- **Prisma Client Code Generation**: Completed successfully (`Exit 0`).
- **NestJS Server Build**: Compiled cleanly (`Exit 0`).
- **Vite Web Bundle**: Production build packaged successfully (`Exit 0`).
