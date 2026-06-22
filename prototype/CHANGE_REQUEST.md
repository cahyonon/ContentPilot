# Change Request Template

Use this template to submit any requested modifications to the frozen prototype specification. All changes must be approved by the founder before implementation.

---

## 📋 Change Request Details

| Field | Input / Response |
|---|---|
| **Request Date** | *YYYY-MM-DD* |
| **Requested By** | *Full Name / Role* |
| **Change Severity** | *Minor / Major / Critical* |
| **Estimated Effort** | *S / M / L / XL* |
| **Rollback Plan Required?**| *YES / NO* |
| **Breaking Change?** | *YES / NO (Define impact on Database Schema, API Contracts, Queue Architecture, Frontend Routes, or Business Rules)* |
| **Requires Migration?**| *YES / NO (Define database / state schema migration plans)* |
| **Approved By Founder** | *Pending / Approved (Date: YYYY-MM-DD)* |
| **Implementation Status**| *Draft / Approved / In Progress / Completed* |

---

## 🔍 Request Scope

### 1. Reason for Change
*Provide a detailed explanation of why the prototype freeze needs to be modified (e.g., API update, third-party requirement, user feedback).*

### 2. Affected Screens & Modals
*List specific items from the Screen Inventory that will be altered.*

### 3. Affected Route Paths
*Specify any changes to URLs or route access parameters.*

### 4. Affected Business Logic
*Describe any updates required for pricing routing, region-locks, quota triggers, or timezone conversions.*

---

## 📊 Impact Analysis

### 1. Frontend Scope Changes
*Detail changes to components, layouts, or state variables inside `src/`.*

### 2. Backend API Changes
*List database fields, queues, or mock handlers that require updates.*

### 3. Security & Access Role Impact
*Identify any changes to user privileges or admin credentials rules.*
