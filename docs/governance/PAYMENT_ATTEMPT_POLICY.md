# Payment Attempt Policy

## Overview
ContentPilot maintains a comprehensive, queryable audit trail of all billing attempts. Every payment interaction must generate a corresponding `PaymentAttempt` telemetry record to facilitate forensic debugging, support operations, and fraud analysis.

## Mandatory Logging Triggers

A `PaymentAttempt` record must be created for the following events:

1. **Checkout Session Creation**: Triggered when a user initiates a payment and generates a gateway URL.
2. **Subscription Renewals**: Created when a renewal cycle is processed (whether success or failure).
3. **Webhook Notifications**: Captured whenever the gateway notifies the platform of a status change (e.g. `charge.succeeded`, `payment.failed`).
4. **Retry Actions**: Logged when manual or automated payment retries are executed.

## Auditing Schema

Each `PaymentAttempt` records:
- **`paymentId`**: Links to the parent `Payment` ledger record.
- **`gateway`**: The processor name (e.g., Midtrans, Xendit, Paddle, Lemon Squeezy).
- **`attemptNumber`**: Incremental sequence counter for tracking retries.
- **`status`**: Current status (e.g., `PENDING`, `SUCCESS`, `FAILED`).
- **`errorCode` / `errorMessage`**: Captures raw error codes returned by the provider SDK for debugging.
- **`requestPayload` / `responsePayload`**: Stores JSON representations of parameters sent to and returned by the payment processor APIs.
