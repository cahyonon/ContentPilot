# Gallery Storage Cleanup Strategy

This document describes the soft-delete lifecycle, retention policies, and garbage collection mechanisms for ContentPilot's media vault.

---

## 🔄 1. Soft-Delete Lifecycle
When a user requests to delete a media file via the API (`DELETE /gallery/:id`), the file is not instantly removed from the physical storage layer. Instead, it enters a soft-deleted quarantine state:

```
[ACTIVE File] 
    ↓ User deletes asset
[DELETED status, deletedAt = NOW()]
    ↓ 30-day quarantine period
[Background Garbage Collector runs]
    ↓ Check age >= 30 days
[Physical file deletion & DB purge]
```

### Action Steps:
1. The status of the database entry is set to `DELETED`.
2. The `deletedAt` field is populated with the current date and time.
3. The file is excluded from all user-facing gallery queries, wizard selectors, and dashboard quota calculations (using `deletedAt: null`).

---

## 📅 2. Retention Policy
Soft-deleted files remain in the storage vault for **30 days** before permanent removal. This quarantine period provides the following benefits:
- **Accidental Deletion Recovery**: Allows support administrators or users to restore files if deleted in error.
- **Campaign Preservation**: Ensures active queues or scheduling pipelines that reference the file do not crash instantly.

---

## 🧹 3. Background Cleanup Worker (Target: Sprint 06)
In Sprint 06, a cron scheduler will run daily to clean up expired files:

```typescript
@Cron('0 2 * * *') // Every day at 2:00 AM
async purgeExpiredMedia() {
  const expiryThreshold = new Date();
  expiryThreshold.setDate(expiryThreshold.getDate() - 30);

  const expiredItems = await this.prisma.gallery.findMany({
    where: {
      status: 'DELETED',
      deletedAt: { lte: expiryThreshold }
    }
  });

  for (const item of expiredItems) {
    await this.cleanupItem(item);
  }
}
```

---

## ⚠️ 4. Failure and Exception Handling

During file deletion, the garbage collector must handle runtime failures gracefully to prevent database drift:

### A. File Missing on Disk
- **Scenario**: The file was already deleted manually or corrupted.
- **Handling**: Log a warning, skip the file deletion, and proceed to delete the database record to prevent deadlocks.

### B. Permission Denied / OS Lock
- **Scenario**: The system lacks permission to delete the file, or the file is locked by an active stream.
- **Handling**: Increment a `retryCount` on the record. Do not purge the database entry. Try again in the next cron run. If the retry count exceeds 3, trigger an alert in the system logs.

### C. Orphaned Records Prevention
- **Scenario**: Database entries exist but files do not, or files exist in `uploads/` but have no corresponding database record.
- **Handling**: A monthly reconciliation task will scan the filesystem directories against active database paths. Files found on disk without a corresponding active/deleted database entry will be quarantined and cleaned up.
