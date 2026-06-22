# 📑 Database Schema v2 – ContentPilot SaaS (Revised Architecture)

## Design Principles
- UUID Primary Key for all business entities
- Auditability & observability first
- Future Agency / Multi-Tenant ready
- Flexible Plan Features
- Queue execution logging
- Rich media metadata
- Social account ownership history
- Usage tracking and analytics ready

---

# Core Tables

## plans
```sql
id UUID PRIMARY KEY
name VARCHAR(100)
description TEXT
is_active BOOLEAN DEFAULT TRUE
created_at TIMESTAMP
updated_at TIMESTAMP
```

## plan_features
```sql
id UUID PRIMARY KEY
plan_id UUID REFERENCES plans(id)
feature_key VARCHAR(100)
feature_value TEXT
created_at TIMESTAMP
```

Examples:

monthly_post_limit=30

max_first_comments=3

allow_video=true

allow_tiktok=true

max_accounts_per_platform=5

---

## users
```sql
id UUID PRIMARY KEY
name VARCHAR(100)
email VARCHAR(150) UNIQUE
password VARCHAR(255)
timezone VARCHAR(50)
country VARCHAR(50)
is_active BOOLEAN
confirmation_token VARCHAR(255)
plan_id UUID REFERENCES plans(id)
plan_expires_at TIMESTAMP
created_at TIMESTAMP
updated_at TIMESTAMP
```

---

## usage_counters
```sql
id UUID PRIMARY KEY
user_id UUID REFERENCES users(id)
period VARCHAR(20)
posts_used INT DEFAULT 0
comments_used INT DEFAULT 0
storage_used BIGINT DEFAULT 0
ai_requests_used INT DEFAULT 0
created_at TIMESTAMP
updated_at TIMESTAMP
```

---

## activity_logs
```sql
id UUID PRIMARY KEY
user_id UUID REFERENCES users(id)
entity_type VARCHAR(50)
entity_id UUID
action VARCHAR(100)
metadata JSONB
ip_address VARCHAR(100)
created_at TIMESTAMP
```

---

# Social Media Module

## social_accounts
```sql
id UUID PRIMARY KEY
user_id UUID REFERENCES users(id)
platform VARCHAR(20)
platform_user_id VARCHAR(100)
username VARCHAR(100)
account_name VARCHAR(100)
avatar_url TEXT
account_type VARCHAR(50)
page_id VARCHAR(100)
business_id VARCHAR(100)
access_token TEXT
refresh_token TEXT
token_expires_at TIMESTAMP
token_status VARCHAR(20)
scope JSONB
last_sync_at TIMESTAMP
last_error TEXT
provider VARCHAR(50)
provider_version VARCHAR(50)
provider_metadata JSONB
is_valid BOOLEAN DEFAULT TRUE
created_at TIMESTAMP
updated_at TIMESTAMP
```

Unique:
```sql
UNIQUE(platform, platform_user_id)
```

---

## social_account_ownerships
```sql
id UUID PRIMARY KEY
social_account_id UUID REFERENCES social_accounts(id)
user_id UUID REFERENCES users(id)
connected_at TIMESTAMP
disconnected_at TIMESTAMP NULL
created_at TIMESTAMP
```

---

# Media Module

## galleries
```sql
id UUID PRIMARY KEY
user_id UUID REFERENCES users(id)
file_path TEXT
thumbnail_path TEXT
original_name VARCHAR(255)
mime_type VARCHAR(100)
file_type VARCHAR(20)
file_size BIGINT
width INT
height INT
duration_seconds INT
checksum VARCHAR(255)
storage_provider VARCHAR(50)
created_at TIMESTAMP
updated_at TIMESTAMP
```

---

# Posting Module

## posts
```sql
id UUID PRIMARY KEY
user_id UUID REFERENCES users(id)
title VARCHAR(255)
gallery_id UUID REFERENCES galleries(id)
caption TEXT
schedule_timezone VARCHAR(100)
scheduled_at_utc TIMESTAMP
status VARCHAR(30)
created_at TIMESTAMP
updated_at TIMESTAMP
```

Recommended status:

- draft
- scheduled
- queued
- processing
- partially_completed
- completed
- cancelled
- failed

---

## post_destinations
```sql
id UUID PRIMARY KEY
post_id UUID REFERENCES posts(id)
social_account_id UUID REFERENCES social_accounts(id)
provider VARCHAR(50)
provider_version VARCHAR(50)
provider_metadata JSONB
execution_key UUID
status VARCHAR(30)
external_post_id VARCHAR(255)
error_message TEXT
executed_at TIMESTAMP
created_at TIMESTAMP
updated_at TIMESTAMP
```

---

## post_comments
```sql
id UUID PRIMARY KEY
post_destination_id UUID REFERENCES post_destinations(id)
comment_text TEXT
sort_order INT
scheduled_at TIMESTAMP
status VARCHAR(30)
error_message TEXT
executed_at TIMESTAMP
created_at TIMESTAMP
updated_at TIMESTAMP
```

---

# Queue & Background Worker Module

## job_executions
```sql
id UUID PRIMARY KEY
entity_type VARCHAR(50)
entity_id UUID
execution_key UUID
attempt INT DEFAULT 1
status VARCHAR(30)
started_at TIMESTAMP
finished_at TIMESTAMP
error_message TEXT
created_at TIMESTAMP
updated_at TIMESTAMP
```

Recommended status:

- queued
- processing
- retrying
- completed
- failed

---

# Recommended Final ERD

plans
└── plan_features

users
├── usage_counters
├── activity_logs
├── social_accounts
├── galleries
└── posts

social_accounts
└── social_account_ownerships

posts
└── post_destinations
    └── post_comments

job_executions

---

# Benefits of Revision

✅ Production Ready

✅ Audit Ready

✅ Anti Fraud Ready

✅ Analytics Ready

✅ Agency Ready

✅ Multi-Tenant Ready

✅ Easier Debugging

✅ Easier Future Expansion

✅ Better Security (UUID)

✅ Flexible Subscription Model
