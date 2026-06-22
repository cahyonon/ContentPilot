# Country Lock Policy

## Overview
To prevent regional currency arbitrage and catalog spoofing, ContentPilot enforces a soft country locking mechanism on customer profiles.

## Locking Rules

1. **Initial Registration**: The user registers with a self-declared country. The country remains unlocked until their first successful billing checkout.
2. **Auto-Lock on Payment**: Upon receipt of the first successful payment webhook or immediate upgrade, the system automatically locks the billing country field:
   - Sets `countryLockedAt` to the current timestamp.
3. **arbitrage Prevention**: When `countryLockedAt` is not null, any checkout attempts utilizing a country that does not match the locked profile country are rejected with a `403 Forbidden` status.

## ROOT Overrides & Administrative Unlocking

In certain edge cases (such as user relocation, expatriate support, or registration errors), the country lock can be overridden:

- **Authorized Roles**: Only administrators with the **`ROOT`** role are authorized to unlock a user's country lock.
- **API Endpoint**: `POST /admin/users/:id/unlock-country`.
- **Unlock Behavior**: Sets both `countryLockedAt` and `countryLockedBy` to null, allowing the user to select a new region upon their next checkout. The lock is re-applied automatically after the next successful payment.

## Audit Governance

To maintain regulatory compliance and verify operator actions, every unlocking event generates a structured console audit log statement:

```text
[AUDIT] USER_COUNTRY_LOCK_UNLOCKED: Target User ID: <userId> was unlocked by ROOT User ID: <operatorId> at <timestamp>
```
These logs are routed to secure external telemetry sinks for long-term retention.
