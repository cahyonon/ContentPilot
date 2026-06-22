# ADR-007: Single Workspace Per User

## Status
ACCEPTED

## Context
Initial specifications for ContentPilot SaaS v1.0 included mentions of multi-tenancy, workspace structures, workspace member roles, and organization references. However, the system's target audience consists of individual content creators, small business owners, and TikTok affiliates who work as individuals.

To deliver a high-performance, secure, and lean MVP with minimum operational and development overhead, we need to simplify the database authorization model and remove multi-tenant scope fields that introduce security risk and implementation debt.

## Decision
We will enforce a **Single Workspace Per User** architecture. 
- There is NO multi-tenant architecture.
- We will NOT implement `tenant_id`, `workspace_id`, `organization_id`, `workspace_members`, or team collaboration tables.
- All application resources (posts, social accounts, comments, assets, and settings) must be owned and scoped directly by the authenticated `user_id`.

## Reason
- **Target Market Alignment**: The primary target market consists of individual creators and solo affiliates who do not require complex team roles or shared workspaces.
- **Faster MVP Delivery**: Removing multi-tenant mapping minimizes database querying complexity and reduces potential points of failure.
- **Lower Complexity**: Codebase maintains a clean, understandable 1-to-1 relationship between a user and their workspace config/data.
- **Easier Authorization Model**: Authorization logic only needs to verify resource ownership using the authenticated user's ID (`user_id`).
- **Lower Infrastructure Cost**: Reduced schema size and simpler query indexes lead to better database efficiency and lower compute requirements.

## Consequences
- **User as Owner**: The `User` model acts as the primary ownership boundary for all data.
- **Direct Relationships**: Models like `SocialAccount`, `Gallery`, and `Post` link directly to `User` via `userId`.
- **No Middleware Debt**: No tenant resolution middleware, context objects, or global tenant filters are required.
- **Index Optimization**: Database indexes will be scoped to query directly on `userId`.

## Future Upgrade Path
If agency/team features are introduced in a future v2 version of ContentPilot:
1. Introduce an `Organization` or `Workspace` entity.
2. Migrations will map existing users to a default single-member workspace, transitioning relationships from `userId` to `workspaceId` cleanly without data loss.

---
*Created: 2026-06-20*  
*Version: v1.0*
