# Storage Quota Concurrency Strategy

This document outlines the concurrency risks associated with multi-file uploads and details the future mitigation strategy to ensure strict quota compliance under parallel load.

---

## ⚠️ 1. The Concurrency Race Condition

In ContentPilot SaaS v1.0, quota verification follows a read-then-write pattern:

1. **Read**: Get user's plan limits and sum existing active file sizes.
2. **Calculate**: Determine if the new upload size fits within the remaining space.
3. **Write**: Save the file to disk and record the database entry.

### Race Condition Scenario:
Assume a user on a **Creator Plan** has **100 MB** of remaining storage.

```
Browser Tab 1 (Uploads 80MB File)             Browser Tab 2 (Uploads 80MB File)
        │                                             │
        ├─► [1] Read Database: 100MB remaining         ├─► [1] Read Database: 100MB remaining
        │                                             │
        ├─► [2] Validate: 80MB < 100MB (OK)            ├─► [2] Validate: 80MB < 100MB (OK)
        │                                             │
        ├─► [3] Write 80MB file to disk & DB          ├─► [3] Write 80MB file to disk & DB
        ▼                                             ▼
  Result: Both uploads succeed. Total uploaded: 160MB. User is now 60MB over quota.
```

- **Root Cause**: The validation and write steps are not executing as an atomic unit. Multiple requests can query the database state simultaneously before any of them write the new record.

---

## 🛡️ 2. Future Solution: Quota Reservation Engine (Target: v2)

To enforce strict limits under parallel execution, we will transition from raw aggregates to an **Atomic Quota Reservation** model:

```mermaid
sequenceDiagram
  autonumber
  Client->>API: POST /gallery/upload (Request Reservation)
  API->>DB: Begin Transaction (Serializable)
  Note over DB: Lock User Storage Row (SELECT FOR UPDATE)
  API->>DB: Check Available Storage
  alt Space Available
    API->>DB: Write Reservation Record (bytes_reserved)
    API->>DB: Commit Transaction
    API-->>Client: Reservation Approved (Token Issued)
  else Quota Exceeded
    API-->>Client: 400 Quota Exceeded
  end
```

### Key Components:
1. **Quota Reservation Table**: Add a schema to track temporary file reservations:
   - `id` (UUID)
   - `userId` (UUID)
   - `reservedBytes` (Int)
   - `expiresAt` (DateTime) - auto-expire reservations if upload fails/times out.
2. **Atomic Row Locks**: Run database check queries using `SELECT ... FOR UPDATE` or Prisma `$queryRaw` locks, guaranteeing serialized access to a user's quota calculations.
3. **Transaction Commit**: Once the file upload completes, convert the reservation record to an active `Gallery` item in the database. If it fails, clear the reservation record.
