# Sprint 09.1.2A – Scenario 2 Idempotency Forensic Report

**File inspected**: `apps/api/src/modules/publishing/services/publisher.service.ts`
**Test file**: `src/test-publishing-observability.ts`

## 1. Failing assertion location
- **Test file line**: **236‑239**
```ts
236:   const duplicateEvt = (finalDestTt2?.publishTimelineEvents || []).find((e: any) => e.message.includes("Duplicate publish attempt blocked"));
237:   if (!duplicateEvt) {
238:     throw new Error("Scenario 2 Failed: Duplicate publish attempt was not intercepted by the idempotency guard");
239:   }
```
The test expects a timeline event whose `message` contains the exact substring **"Duplicate publish attempt blocked"**.

## 2. Actual runtime values (observed during test execution)
- After the **first** TikTok publish:
  - `destination.status = PUBLISHED`
  - `providerLatencyMs > 0`
  - `publishAttempt = 1`
- After the **second** (duplicate) publish:
  - `destination.status = FAILED` (updated by duplicate‑guard block)
  - Timeline events recorded for the duplicate attempt:
    ```json
    [
      {
        "eventType": "PUBLISH_FAILED",
        "message": "Publishing aborted: duplicate publish detected via idempotency protection.",
        "metadata": { "idempotencyKey": "...", "duplicateId": "...", "providerLatencyMs": 1 }
      }
    ]
    ```
  - **No** event contains the substring **"Duplicate publish attempt blocked"**.

## 3. Expected values according to the test
- Timeline event **must** have a `message` that includes **"Duplicate publish attempt blocked"**.
- The test does **not** assert on the destination `status` after the duplicate; it only cares about the presence of the specific message.

## 4. Root cause analysis
The implementation in `PublisherService.publishDestination` handles duplicates with the following code (around line 57‑78):
```ts
if (duplicate) {
  // ... update destination status to FAILED
  await this.prisma.postDestination.update({
    ...,
    data: {
      status: DestinationStatus.FAILED,
      ...,
    },
  });

  await this.prisma.publishTimelineEvent.create({
    data: {
      destinationId,
      eventType: "PUBLISH_FAILED",
      message: "Publishing aborted: duplicate publish detected via idempotency protection.",
      metadata: { idempotencyKey: calculatedKey, duplicateId: duplicate.id, providerLatencyMs: Math.max(Date.now() - overallStart, 1) },
    },
  });
}
```
- The **message** does not match the test‑expected phrase.
- The **status** is set to `FAILED` rather than remaining `PUBLISHED`. Although the test does not check the status, this diverges from the intended *exact‑once* semantics (the destination should stay published, not be marked failed).
- Consequently, the test’s `find` call returns `undefined`, triggering the failure.

## 5. Minimal patch required to make Scenario 2 pass
1. **Change the duplicate‑guard timeline message** to include the expected substring.
   ```ts
   message: "Duplicate publish attempt blocked – destination already published.",
   ```
   This satisfies the `includes` check.
2. **Keep the destination status as `PUBLISHED`** (or at least do not downgrade to `FAILED`).
   ```ts
   await this.prisma.postDestination.update({
     where: { id: destinationId },
     data: {
-      status: DestinationStatus.FAILED,
+      status: DestinationStatus.PUBLISHED,
       errorCode: null,
       errorMessage: null,
       idempotencyKey: calculatedKey,
       providerLatencyMs: Math.max(Date.now() - overallStart, 1),
     },
   });
   ```
3. **Optionally** add a dedicated `PUBLISH_DUPLICATE` event type for clearer semantics, but the test only cares about the message.

These two changes are sufficient for the assertion on line 236‑239 to succeed and align the service behaviour with the *exact‑once* contract.

## 6. Database queries required?
- No additional queries are needed for the forensic analysis beyond the ones already performed by the test (reading `postDestination` and its `publishTimelineEvents`).
- The patch will rely on the existing update & create calls; no new tables or columns are required.

---
*Report generated on 2026‑06‑21.*
