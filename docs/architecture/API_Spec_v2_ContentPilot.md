# 📑 API_Spec_v2_ContentPilot
Version: v2.0
Architecture: RESTful API
Format: JSON
Base URL: https://api.contentpilot.io/api/v2

# Design Principles
- UUID for all entities
- JWT Authentication
- Usage tracking support
- Audit log integration
- Queue observability
- Future Agency Ready
- Idempotent scheduling APIs

---

# 1. AUTHENTICATION

## POST /auth/register

Request
```json
{
  "name": "Nono Cahyono",
  "email": "nono@example.com",
  "password": "PasswordRahasia123!"
}
```

Response
```json
{
  "success": true,
  "data": {
    "user_id": "uuid",
    "plan": "Free"
  }
}
```

---

## GET /auth/verify-email

Query:
```text
?token=xxxxx
```

---

## POST /auth/login

Response
```json
{
  "success": true,
  "token": "jwt-token",
  "user": {
    "id": "uuid",
    "name": "Nono Cahyono",
    "email": "nono@example.com",
    "timezone": "Asia/Jakarta",
    "country": "Indonesia",
    "plan_name": "Free"
  }
}
```

---

## GET /auth/me

Response
```json
{
  "id": "uuid",
  "name": "Nono Cahyono",
  "email": "nono@example.com",
  "plan_name": "Creator",
  "plan_expires_at": "2026-07-19T00:00:00Z"
}
```

---

# 2. DASHBOARD

## GET /dashboard/summary

Response
```json
{
  "posts_used": 12,
  "posts_limit": 30,
  "comments_used": 4,
  "comments_limit": 10,
  "storage_used": 52428800,
  "storage_limit": 1073741824,
  "connected_accounts": 4,
  "scheduled_posts": 8,
  "failed_posts": 1
}
```

---

# 3. PLAN MANAGEMENT

## GET /plans

## GET /plans/current

## POST /plans/upgrade

Request
```json
{
  "plan_id": "uuid"
}
```

---

# 4. SOCIAL ACCOUNTS

## GET /social/accounts

Response
```json
{
  "data": [
    {
      "id": "uuid",
      "platform": "IG",
      "username": "@nonocahyono",
      "account_name": "Nono Cahyono",
      "avatar_url": "https://...",
      "token_status": "valid",
      "last_sync_at": "2026-06-19T10:00:00Z"
    }
  ]
}
```

---

## GET /social/connect/{platform}

Response
```json
{
  "redirect_url": "https://oauth-provider"
}
```

---

## POST /social/callback

Request
```json
{
  "platform": "IG",
  "code": "oauth-code"
}
```

---

## DELETE /social/accounts/{id}

---

## GET /social/accounts/{id}/ownership-history

Response
```json
{
  "data": [
    {
      "user_id": "uuid",
      "connected_at": "2026-06-01",
      "disconnected_at": "2026-06-15"
    }
  ]
}
```

---

# 5. GALLERY

## POST /gallery/upload

Multipart:
- file

Response
```json
{
  "gallery_id": "uuid",
  "file_path": "https://...",
  "thumbnail_path": "https://...",
  "mime_type": "image/png",
  "width": 1080,
  "height": 1920,
  "file_size": 1048576
}
```

---

## GET /gallery

Supports:
```text
?page=
&limit=
&type=image
```

---

## GET /gallery/{id}

## DELETE /gallery/{id}

---

# 6. POSTS

## GET /posts

Filters:

```text
?page=
&limit=
&status=
&platform=
```

---

## GET /posts/{id}

---

## POST /posts

Create draft.

Request
```json
{
  "title": "Promo Affiliate Juni",
  "gallery_id": "uuid",
  "caption": "Caption draft..."
}
```

---

## PUT /posts/{id}

Update draft.

---

## DELETE /posts/{id}

---

## POST /posts/schedule

Request
```json
{
  "title": "Promo Affiliate Juni",
  "gallery_id": "uuid",
  "caption": "Final caption",
  "timezone": "Asia/Jakarta",
  "scheduled_at": "2026-06-25T10:00:00Z",
  "social_account_ids": [
    "uuid",
    "uuid"
  ],
  "first_comment": {
    "enable": true,
    "comments": [
      "Komentar pertama",
      "Komentar kedua"
    ]
  }
}
```

Response
```json
{
  "post_id": "uuid",
  "status": "scheduled",
  "execution_key": "uuid"
}
```

---

## POST /posts/{id}/cancel

---

## POST /posts/{id}/retry

---

## POST /posts/{id}/clone

---

# 7. POST DESTINATIONS

## GET /posts/{id}/destinations

Response
```json
{
  "data": [
    {
      "id": "uuid",
      "platform": "FB",
      "status": "success",
      "external_post_id": "12345",
      "error_message": null,
      "executed_at": "2026-06-25T10:00:10Z"
    }
  ]
}
```

---

# 8. FIRST COMMENTS

## GET /posts/{id}/comments

## POST /posts/{id}/comments/retry

---

# 9. AI MODULE

## POST /ai/generate-caption

Request
```json
{
  "topic": "5 tips productivity",
  "target_platforms": [
    "IG",
    "X"
  ]
}
```

Response
```json
{
  "suggested_caption": "Generated caption..."
}
```

---

## POST /ai/generate-comments

Request
```json
{
  "caption": "Final caption",
  "amount": 3
}
```

---

## GET /ai/usage

Response
```json
{
  "requests_used": 42,
  "requests_limit": 100
}
```

---

# 10. USAGE

## GET /usage

Response
```json
{
  "posts_used": 12,
  "comments_used": 3,
  "storage_used": 52428800,
  "ai_requests_used": 42
}
```

---

# 11. ACTIVITY LOGS

## GET /activity-logs

Supports:
```text
?page=
&limit=
&action=
```

Response
```json
{
  "data": [
    {
      "action": "CREATE_POST",
      "entity_type": "post",
      "entity_id": "uuid",
      "created_at": "2026-06-19T10:00:00Z"
    }
  ]
}
```

---

# 12. JOB EXECUTIONS

## GET /jobs

## GET /jobs/{id}

Response
```json
{
  "id": "uuid",
  "entity_type": "post_destination",
  "entity_id": "uuid",
  "attempt": 2,
  "status": "retrying",
  "error_message": "Meta API timeout"
}
```

---

# 13. PAYMENT WEBHOOKS

## POST /webhooks/payment/global

Headers
```text
X-Signature
```

Supported providers:

- Lemon Squeezy
- Paddle
- Midtrans
- Xendit

---

# Recommended Module Structure

Auth Module
Dashboard Module
Plan Module
SocialAccount Module
Gallery Module
Post Module
Comment Module
AIModule
Usage Module
ActivityLog Module
JobExecution Module
Payment Module

---

# Architecture Characteristics

✅ UUID Ready

✅ Audit Ready

✅ Usage Tracking Ready

✅ Queue Observability Ready

✅ Future Agency Ready

✅ Production Ready
