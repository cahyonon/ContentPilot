# ContentPilot Prototype Governance Package
**Single Source of Truth (SSOT)**

This directory contains the official, frozen UI/UX specifications, route structures, navigation workflows, and architectural rules for the **ContentPilot** SaaS platform. 

All files in this directory represent the **Single Source of Truth (SSOT)**. Any code implementation must strictly match the designs and rules defined here.

---

## 📋 Package Overview

| Metadata Field | Value |
|---|---|
| **Specification Version** | v1.0.2 |
| **Freeze Date** | June 20, 2026 |
| **Prototype Reference Build** | React v19 + Tailwind v4 + Lucide |
| **Governance Status** | **ENABLED** |
| **Prototype Status** | **FROZEN** |

---

## ⚖️ Governance Principles

1. **Strict Reference Alignment:** The screen layout, route registry, state triggers, and business logic demonstrated in the frozen prototype must be replicated in production code without deviations.
2. **Read-Only Status:** The `prototype/` directory and its contents are read-only for AI coding agents and human developers alike.
3. **Change Control Enforcement:** No screens may be added, deleted, renamed, or modified without a formal change request approved by the founder.
4. **Implementation Consistency:** If production behavior deviates from the prototype specifications, the implementation must be updated to align with the prototype.
