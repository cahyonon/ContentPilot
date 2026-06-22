# Plan Snapshot Strategy

## Overview
ContentPilot SaaS v1.0 enforces audit-ready billing records. To prevent historical billing records (invoices) from shifting when plans are updated, deleted, or repriced, the system employs **Immutable Plan Feature Snapshots**.

## Snapshot Architecture

Whenever a subscription is initialized or modified (checkout, renewal, upgrade, downgrade), a plan snapshot is saved to the `plan_feature_snapshots` table. 

### Snapshot Schema Structure

```json
{
  "planCode": "PRO",
  "currency": "USD",
  "price": 29.00,
  "maxStorage": 53687091200,
  "maxAccounts": 5,
  "monthlyPosts": 2000,
  "features": [
    "auto-queue",
    "ai-assist",
    "first-comment"
  ]
}
```

## Immutability Guarantees

1. **Static Invoice References**: Invoices do not look up current plan rates at runtime. Instead, they reference a specific `PlanFeatureSnapshot` via `snapshotId` (nullable, set-on-delete).
2. **Feature Auditing**: If a customer disputes their features or pricing from three months ago, the system loads the exact snapshot bound to their invoice, preserving the exact bounds active at that timestamp.
3. **Zero Dynamic Dependency**: Decouples active customer accounts and invoicing historical logs from changes made to the global `Plan` records.
