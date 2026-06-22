# Subscription Lifecycle Worker

## Overview
To automate recurring subscription status updates and plan transitions, ContentPilot utilizes a dedicated background scheduling and worker engine.

## State Machine Flows

```
  [TRIAL] --------(Trial Ends)-------> [GRACE_PERIOD] --------(Grace Ends)-------> [EXPIRED] (Plan: FREE)
     |                                      ^
     +---(Payment Success)--> [ACTIVE] -----+---(Renewal Fails at Period End)
                                |
                         (Cancellation)
                                |
                                v
                           [CANCELLED] -------(Period End reached)-------> [EXPIRED] (Plan: FREE)
```

## Worker Execution Pattern

### 1. Hourly Scanner
The `SubscriptionLifecycleService` schedules an hourly job internally. It scans the database for:
- Subscriptions in `TRIAL` state where `trialEndsAt < now()`.
- Subscriptions in `GRACE_PERIOD` state where `graceEndsAt < now()`.
- Subscriptions in `ACTIVE` or `CANCELLED` state where `expiresAt < now()`.

### 2. Transition Jobs
For each matching subscription, a background job of type `SUBSCRIPTION_TRANSITION` is enqueued via the `QueueService` with a payload of:
```json
{
  "subscriptionId": "UUID",
  "transition": "TRIAL_TO_GRACE | GRACE_TO_EXPIRED | APPLY_DOWNGRADE | CANCEL_TO_EXPIRED | RENEWAL_EXPIRED_TO_GRACE"
}
```

### 3. Idempotency & Collision Prevention
- **Idempotency Keys**: Each enqueued transition job is locked via a unique idempotency key using the format:
  `sub-transition-[action]-[subscriptionId]-[expiryUnixTimestamp]`
- **State Locks**: The queue worker processes jobs using optimistic database state locks, ensuring a state transition occurs exactly once.
- **Transactions**: State changes (such as downgrading a user's active plan to `FREE` and updating their subscription status to `EXPIRED`) are bundled within atomic database transactions.
