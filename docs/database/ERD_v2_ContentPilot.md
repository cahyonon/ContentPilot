# 🗺️ ERD_v2 – ContentPilot SaaS (Revised Architecture)

# Version
MVP 2.0 – Production Ready & Future Agency Ready

---

# High-Level Entity Relationship Diagram (Crow's Foot Notation)

```text
                           [plans]
                              │ 1
                              │
                              ▼ 0..*
                       [plan_features]

                              ▲
                              │
                              │
                              │ 1
                           [users]
         ┌──────────────┬─────┼───────────────┬──────────────┐
         │              │     │               │              │
         │              │     │               │              │
         ▼ 0..*         ▼     ▼ 0..*          ▼ 0..*         ▼ 0..*
 [usage_counters] [activity_logs] [social_accounts]     [galleries]
                                      │                    │
                                      │                    │
                                      ▼ 0..*               │
                          [social_account_ownerships]      │
                                                           │
                                                           │
                                                           ▼ 0..*
                                                        [posts]
                                                           │
                                                           │
                                                           ▼ 0..*
                                                  [post_destinations]
                                                           │
                                     ┌─────────────────────┴────────────────────┐
                                     │                                          │
                                     ▼ 0..*                                     ▼ 0..*
                              [post_comments]                          [job_executions]
```

---

# Core Business Relationships

## 1. Plans → Plan Features

Relationship:

```text
plans (1) -------- (N) plan_features
```

Business Rules:

- Satu plan memiliki banyak feature.
- Feature disimpan secara key-value agar fleksibel.
- Tidak perlu mengubah schema database saat menambah paket baru.

Contoh:

```text
monthly_post_limit=30
allow_video=true
allow_tiktok=true
max_first_comments=3
```

---

## 2. Plans → Users

Relationship:

```text
plans (1) -------- (N) users
```

Business Rules:

- Satu plan digunakan banyak user.
- Satu user hanya memiliki satu plan aktif.
- `ON DELETE RESTRICT`.

---

## 3. Users → Usage Counters

Relationship:

```text
users (1) -------- (N) usage_counters
```

Business Rules:

- Tracking penggunaan bulanan.
- Digunakan untuk quota checking dan analytics.
- Menghindari query COUNT(*) yang mahal.

---

## 4. Users → Activity Logs

Relationship:

```text
users (1) -------- (N) activity_logs
```

Business Rules:

- Menyimpan audit trail.
- Digunakan untuk debugging dan dispute handling.

Contoh:

```text
CREATE_POST
DELETE_POST
CONNECT_SOCIAL
UPGRADE_PLAN
LOGIN
```

---

## 5. Users → Social Accounts

Relationship:

```text
users (1) -------- (N) social_accounts
```

Business Rules:

- User dapat memiliki banyak akun sosial media.
- Social account aktif hanya boleh dimiliki satu user pada satu waktu.
- Constraint:

```text
UNIQUE(platform, platform_user_id)
```

---

## 6. Social Accounts → Social Account Ownerships

Relationship:

```text
social_accounts (1) -------- (N) social_account_ownerships
```

Business Rules:

- Menggantikan historical_owner_ids JSONB.
- Menyimpan histori kepemilikan akun.
- Mendukung anti-fraud dan audit.

Contoh:

```text
User A
Connected : 2026-06-01
Disconnected : 2026-06-10

User B
Connected : 2026-06-15
Disconnected : NULL
```

---

## 7. Users → Galleries

Relationship:

```text
users (1) -------- (N) galleries
```

Business Rules:

- User dapat memiliki banyak media.
- Satu media hanya dimiliki satu user.
- Mendukung metadata:

- width
- height
- duration
- thumbnail
- checksum

---

## 8. Users → Posts

Relationship:

```text
users (1) -------- (N) posts
```

Business Rules:

- User dapat memiliki banyak campaign posting.
- Post dapat berada dalam status:

```text
draft
scheduled
queued
processing
partially_completed
completed
cancelled
failed
```

---

## 9. Galleries → Posts

Relationship:

```text
galleries (1) -------- (N) posts
```

Business Rules:

- Satu media dapat digunakan di banyak post.
- Post tetap ada walaupun media dihapus.

Recommended:

```text
ON DELETE SET NULL
```

---

## 10. Posts → Post Destinations

Relationship:

```text
posts (1) -------- (N) post_destinations
```

Business Rules:

Satu post:

↓

Facebook

Instagram

TikTok

Youtube

X

Masing-masing platform dipisahkan.

Keuntungan:

- Partial success
- Retry per platform
- Analytics per platform
- Error isolation

---

## 11. Social Accounts → Post Destinations

Relationship:

```text
social_accounts (1) -------- (N) post_destinations
```

Business Rules:

- Menyimpan histori pengiriman ke akun tertentu.
- Menyimpan:

```text
external_post_id
provider_metadata
error_message
execution_key
```

---

## 12. Post Destinations → Post Comments

Relationship:

```text
post_destinations (1) -------- (N) post_comments
```

Business Rules:

- Mendukung fitur First Comment.
- Delay anti-spam:

Comment 1:

```text
+90 detik
```

Comment 2-5:

```text
Acak 180–300 detik
```

---

## 13. Post Destinations → Job Executions

Relationship:

```text
post_destinations (1) -------- (N) job_executions
```

Business Rules:

- Menyimpan retry history.
- Mendukung observability.
- Mempermudah debugging.

Contoh:

```text
Attempt 1 → Timeout
Attempt 2 → API Rate Limit
Attempt 3 → Success
```

---

# Final Table List

```text
plans
plan_features

users
usage_counters
activity_logs

social_accounts
social_account_ownerships

galleries

posts
post_destinations
post_comments

job_executions
```

Total:

11 Tables

---

# Architecture Characteristics

✅ Lean MVP

✅ Production Ready

✅ Audit Ready

✅ Anti Fraud Ready

✅ Queue Friendly

✅ Analytics Ready

✅ Future Agency Ready

✅ Future Multi Tenant Ready

✅ Easier Monitoring & Debugging

✅ Easier Feature Expansion
