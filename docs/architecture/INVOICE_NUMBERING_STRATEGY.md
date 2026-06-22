# Invoice Numbering Strategy

## Overview
ContentPilot SaaS v1.0 implements a structured, sequential, and transaction-safe invoice numbering system that differentiates invoices by geographic region and creation date.

## Numbering Pattern

Invoice numbers are generated dynamically based on the user's billing region/country:

- **Indonesia (ID)**:
  `CP-ID-YYYYMM-XXXXXX`
  Example: `CP-ID-202606-000001`

- **Global (US / Other)**:
  `CP-US-YYYYMM-XXXXXX`
  Example: `CP-US-202606-000001`

Where:
- `CP` is the ContentPilot platform code.
- `ID` / `US` is the regional identifier.
- `YYYYMM` is the year and month of invoice issuance.
- `XXXXXX` is a 6-digit zero-padded sequential counter starting from `000001` each month.

## Concurrency & Collision Safety

To guarantee sequential ordering and prevent duplicate values under concurrent checkouts, the `InvoiceNumberGeneratorService` leverages PostgreSQL transaction guarantees:

1. **Transaction Isolation**: Generation occurs within a Prisma `$transaction` context.
2. **Sequential Querying**: The service queries the highest sequence number matching the monthly prefix (`CP-[ID|US]-YYYYMM-`).
3. **Atomic Incrementation**: The next sequence number is calculated and appended.
4. **Unique Index Constraint**: The database schema enforces a `unique` constraint on the `invoiceNumber` column of the `invoices` table. If any concurrent block attempts to insert a duplicate sequence, PostgreSQL raises a violation, triggering an application-level rollback and retry.
