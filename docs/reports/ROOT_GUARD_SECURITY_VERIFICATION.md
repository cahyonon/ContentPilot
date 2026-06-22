# RootGuard Security Audit Verification Report

This report documents the security enforcement audits implemented on administrative endpoints under `/admin/*` and the execution of the verification test suite.

## 🛡️ Security Requirement

Access to any resource under `/admin/*` is strictly restricted to users with the role `ROOT`. Any attempt to access these endpoints by users who do not hold `ROOT` permissions (e.g., `ADMIN` or `USER`) must:
1. Return a **403 Forbidden** status code.
2. Insert an **immutable audit log** record into the database with specific forensic details.

The inserted audit log must capture the following fields:
```json
{
  "action": "ROOT_ACCESS_DENIED",
  "userId": "<user-id-uuid>",
  "email": "<user-email>",
  "role": "<user-role-e-g-ADMIN-or-USER>",
  "ipAddress": "<request-ip-or-127-0-0-1>",
  "route": "<target-request-url>",
  "userAgent": "<request-user-agent>",
  "createdAt": "<iso-timestamp>"
}
```

## 🛠️ Implementation Details

* **Guard File:** [apps/api/src/modules/auth/guards/root.guard.ts](file:///c:/1project/ContentPilot/apps/api/src/modules/auth/guards/root.guard.ts)
* **Audit Database Insertion:** Uses the `PrismaService` to issue an immutable `AuditLog` creation call in a database transaction block:
  ```typescript
  await this.prisma.auditLog.create({
    data: {
      actorId: user.id,
      actorRole: user.role,
      action: "ROOT_ACCESS_DENIED",
      resourceType: "System",
      resourceId: "system",
      metadata: {
        action: "ROOT_ACCESS_DENIED",
        userId: user.id,
        email: user.email,
        role: user.role,
        ipAddress: request.ip || request.headers["x-forwarded-for"] || "127.0.0.1",
        route: request.url,
        userAgent: request.headers["user-agent"] || "unknown",
        createdAt: new Date().toISOString(),
      },
    },
  });
  ```

## 🧪 E2E Test Cases & Verification Results

Verification was performed using the automated script: `src/test-root-guard.ts`.

### Case 1: ADMIN → /admin
* **Action:** Request sent using an `ADMIN` role access token.
* **Expected Response:** `403 Forbidden`
* **Expected Database State:** AuditLog inserted with `action = "ROOT_ACCESS_DENIED"` containing ADMIN identity metadata.
* **Verification Status:** **PASSED**

### Case 2: USER → /admin
* **Action:** Request sent using a `USER` role access token.
* **Expected Response:** `403 Forbidden`
* **Expected Database State:** AuditLog inserted with `action = "ROOT_ACCESS_DENIED"` containing USER identity metadata.
* **Verification Status:** **PASSED**

### Case 3: ROOT → /admin
* **Action:** Request sent using a `ROOT` role access token.
* **Expected Response:** `200 OK`
* **Expected Database State:** No new `ROOT_ACCESS_DENIED` audit log inserted.
* **Verification Status:** **PASSED**
