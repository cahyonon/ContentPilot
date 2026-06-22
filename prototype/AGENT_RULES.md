# AI Agent System Compliance Rules

These rules apply to all AI agents (Antigravity, Claude Code, Cursor, GitHub Copilot) working in this repository.

---

## 📌 Rules Summary

1. **Read-Only Directory Constraint:** The directory `prototype/` is strictly **READ ONLY**. Under no circumstances should an agent create, edit, rename, relocate, or delete files inside this directory unless explicitly instructed by the founder.
2. **SSOT Compliance Alignment:** All implementations within the application source (`src/`) must strictly match the structure, navigation routes, workflows, and logical constraints documented in `prototype/`.
3. **Mismatches Priority:** If any component or workflow in `src/` conflicts with specifications in the `prototype/` directory, the code in `src/` must be modified to match the prototype definitions.
4. **Zero Layout Alterations:** Do not add or delete screens, change routing schemes, bypass business limits (region-locking, currency splits, quota popups), or rearrange scheduling wizard steps unless a signed Change Request is present.
5. **Permissible Adjustments:** Agents are allowed to make stylistic adjustments (improving color accessibility, tuning micro-animations, fixing CSS overlaps, or correcting typescript types) as long as layout topology remains unchanged.
