# Publishing Idempotency & Versioning Strategy

Status: APPROVED
Version: v1.0
Author: Principal Security Architect / Database Architect

## 1. Idempotency Key Composition

To guarantee that no social platform post is published twice, the PostgreSQL Queue Engine enforces unique constraints on the `idempotencyKey` field.

The idempotency key is generated using the following formula:
```
idempotencyKey = {postId}_{destinationId}_v{scheduleVersion}
```

### Example
For post `4f54e1cc`, destination `fb_001`, and schedule version `2`:
`idempotencyKey: "4f54e1cc_fb_001_v2"`

If the queue worker or scheduler attempts to insert a duplicate job for this exact combination, the database rejects it, preventing duplicate publishing.

---

## 2. Schedule Versioning (TD-014 / TD-015)

Every time a user updates a scheduled post (e.g. edits caption, changes schedule time, changes channels), the post's `scheduleVersion` is incremented:

```
version = version + 1
```

### Flow & Stale Job Mitigation
1. When a post is updated, all existing `PENDING` and `RETRYING` jobs for that post are updated to `CANCELLED` status.
2. A new set of `PENDING` jobs is created with the new `scheduleVersion` and the new idempotency keys.
3. If an in-flight worker was already processing a previous version of the job:
   - When the worker starts executing, it compares the job's `scheduleVersion` against the post's active `scheduleVersion` in the database.
   - If `job.scheduleVersion !== post.scheduleVersion`, the worker aborts execution immediately and marks the job as `CANCELLED` (stale).
   - This ensures zero race conditions or duplicate deliveries.
