# Prototype Freeze Specification

| Version | Status | Effective Date | Change Type |
|---|---|---|---|
| **v1.0.2** | **FROZEN** | **June 20, 2026** | Governance Enhancement Patch |

---

## 🔒 LOCKED CATEGORIES

The following areas are completely frozen and cannot be changed:

### 1. Structure & Layout
* All 13 primary screen layouts and structures.
* The 3-column dashboard arrangement and persistent sidebar system links.
* Header toolbars (sun/moon selectors, user avatar menus, workspace dropdowns).

### 2. Business Rules & Logic
* **Region/Country lock:** Settings locking the workspace country parameters after first payment.
* **Dynamic pricing tiers:** Rupiah packages mapping to Indonesia; USD packages mapping to the rest of the world.
* **First-Comment automation checks:** Restricting AI variations and queue scheduling offsets to Creator+ tiers.
* **Timezone preview helper:** Conversion mapping logic that shows UTC worker offsets alongside local scheduling dates.
* **Quota limit triggers:** Upgrades modal popups blocking OAuth social account additions when limits are reached.

---

## ✅ ALLOWED CHANGES

The following cosmetic and technical adjustments are permitted during implementation:

1. **Typography & Styling:** Small adjustments to fonts sizing or weight parameters to improve readability.
2. **Color Schemes:** Swapping Tailwind/CSS palette values within Indigo/Blue/Purple bounds for brand enhancement.
3. **Spacing Adjustments:** Adding padding/margins to resolve overlap issues across varying viewport sizes.
4. **Icons Swapping:** Substituting Lucide icons for identical semantic equivalents (e.g., swapping a cog icon for a sliders icon).
5. **Micro-animations:** Adding fade-in transitions or button hover effects to enhance responsiveness.
6. **Accessibility Tweaks:** Adding `aria-*` tags, alt texts, or focus indices to comply with WCAG standards.
7. **Responsive Adaptability:** Tweaking CSS media queries to ensure proper vertical stacking on mobile viewports.

---

## ❌ FORBIDDEN CHANGES

Any developer or AI agent is strictly forbidden from executing the following:

1. **Altering Screen Inventories:** Adding new routes, removing screens, or renaming views (e.g. renaming `/gallery` to `/assets`).
2. **Rewriting Core Workflows:** Altering step order (e.g., placing Preview before Comment setup in the Post Wizard).
3. **Modifying Payment Gateways Rules:** Disabling currency routing or allowing USD billing settings within Indonesia workspaces.
4. **Modifying Quotas Logic:** Bypassing plan validation limits when connecting channels.
5. **Changing Superadmin Scope:** Removing credentials vaults or changing the tabs (Plans, Gateways, Keys, Logs).

---

## 🛠️ Development Tools (Non-Production)

The following components are excluded from the official Single Source of Truth (SSOT) requirements:
* **UX Architect Simulator**
* **Screen Jumper**
* **Internal State Toggles**
* **Debug Controls**

These components are **OPTIONAL**, **NON-PRODUCTION**, and **NOT PART OF SSOT**. They may be modified, customized, or removed entirely during code transition and deployment.
