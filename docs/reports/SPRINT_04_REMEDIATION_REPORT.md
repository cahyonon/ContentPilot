# Sprint 04 Remediation and Hardening Report

This report documents the remediation and security hardening performed on the Gallery and Media Vault foundation modules before proceeding to Sprint 05.

---

## 🚦 1. Core Verification Status

### 1. Soft Delete Strategy
- **Status**: **PASS**
- **Detail**: The delete API (`DELETE /gallery/:id`) now executes a soft-delete rather than a physical file deletion. The database updates both `status = DELETED` and `deletedAt = NOW()`. Soft-deleted items are omitted from user-facing lists, selectors, and quota aggregates.

### 2. Gallery Garbage Collection
- **Status**: **PASS**
- **Detail**: Formulated the cleanup strategy detailing the 30-day retention quarantine period, background worker cron details, and exception handling for missing files.

### 3. Video Metadata Strategy
- **Status**: **PASS**
- **Detail**: Documented video dimension, length, and format extraction architectures. Inline video metadata remains nullable to avoid performance bottlenecks, targeting worker-based processing for Sprint 06.

### 4. Thumbnail Strategy
- **Status**: **PASS**
- **Detail**: Outlined the Sharp and FFmpeg background extraction mechanism for image compression and video frame grabbing, resolving issues regarding high frontend load latencies.

### 5. MIME Hardening
- **Status**: **PASS**
- **Detail**: Implemented lightweight magic bytes validation directly on request buffers. Supported signatures include JPEG (`FF D8 FF`), PNG (`89 50 4E 47`), WEBP (`RIFF`/`WEBP`), MP4 (`ftyp`), QT/MOV (`ftyp`/`mdat`), and WEBM (`1A 45 DF A3`). Failed magic bytes reject with `400 Bad Request` and message `Invalid file signature.`

### 6. Upload Directory Security
- **Status**: **PASS**
- **Detail**: Ignored the `/uploads` directory in the root `.gitignore` to prevent media uploads from leaking into version control. Documented Docker volume setups and backup strategies.

### 7. Technical Debt Updates
- **Status**: **PASS**
- **Detail**: Formally registered four new technical debt records in `TECH_DEBT_REGISTER.md`:
  - `TD-010`: Gallery Garbage Collector Missing
  - `TD-011`: Video Metadata Extraction Missing
  - `TD-012`: Thumbnail Generation Missing
  - `TD-013`: Storage Quota Concurrent Upload Race

---

## 📂 2. Files Modified
- `apps/api/prisma/schema.prisma` — Added `deletedAt` field and database index.
- `apps/api/src/modules/gallery/gallery.repository.ts` — Handled `deletedAt` constraints in all CRUD and count queries.
- `apps/api/src/modules/gallery/gallery.service.ts` — Added signature validation checks and serialized the `deletedAt` attribute.
- `apps/api/src/modules/dashboard/dashboard.repository.ts` — Excluded soft-deleted assets from dashboard storage totals.
- `.gitignore` — Added strict ignore rules for local runtime assets.
- `docs/governance/TECH_DEBT_REGISTER.md` — Appended `TD-010` through `TD-013` debt items.
- `docs/architecture/MEDIA_METADATA_STRATEGY.md` — Created metadata strategy.
- `docs/architecture/GALLERY_CLEANUP_STRATEGY.md` — Created cleanup lifecycle documentation.
- `docs/governance/UPLOAD_DIRECTORY_POLICY.md` — Created upload git/docker governance document.
- `docs/governance/STORAGE_QUOTA_CONCURRENCY.md` — Documented concurrent race condition behavior and v2 lock solution.

---

## ⚡ 3. Remaining Risks
- **Concurrency Overruns**: Parallel uploads originating from separate browser tabs can briefly bypass aggregates checks until a transaction is committed. Documented and slated for v2 transaction rows locks.
- **Local Disk Volume Size**: Relying on local docker storage risks data persistence if backups are skipped. Mitigated by `TD-009` (AWS S3 cloud migration target).

---

## 🏁 4. Sprint 05 Preconditions
- [x] Gallery CRUD Works
- [x] Upload Works
- [x] Duplicate Detection Works
- [x] Quota Enforcement Works
- [x] Soft Delete Works
- [x] `deletedAt` Implemented
- [x] MIME Magic Bytes Validation Works
- [x] `uploads/` Protected
- [x] Technical Debt Registered
- [x] Build Passed
- [x] Typecheck Passed
- [x] Lint Passed
- [x] Prototype Compliance Passed
- [x] ADR-007 Passed
- [x] ADR-008 Passed
