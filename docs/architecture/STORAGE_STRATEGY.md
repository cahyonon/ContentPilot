# ContentPilot Storage Strategy

This document details the storage architecture, quota governance, and media vault implementation for ContentPilot SaaS v1.0.

---

## 📂 1. Directory Structure Strategy
To prevent directory overflow and maintain high performance on local file systems, files are partitioned by user context, media type, and chronological timestamps:

```
uploads/
  users/
    {userId}/
      images/
        {YYYY}/
          {MM}/
            {unique-uuid}.{ext}
      videos/
        {YYYY}/
          {MM}/
            {unique-uuid}.{ext}
```

- **Root uploads directory** is served statically in NestJS at `http://localhost:3000/uploads/`.
- **POSIX path normalization** is enforced (using `/` slashes) to guarantee uniform client-side loading across Windows, macOS, and Linux servers.

---

## 💾 2. Plan-based Storage Quota Limits
Storage limits are dynamically enforced at the application tier. Every upload request queries the user's active plan to validate file boundaries:

| Subscription Tier | Max File Upload Size | Total Storage Quota |
| :--- | :--- | :--- |
| **FREE** | 100 MB | 1 GB |
| **CREATOR** | 250 MB | 10 GB |
| **PRO** | 500 MB | 50 GB |
| **AGENCY** | 1 GB | 200 GB |

- **Max File Size Check**: Enforced synchronously on request buffers before local streaming begins.
- **Total Quota Check**: Aggregate summation of active (non-`DELETED`) user items compared against `plan.storageQuotaBytes`.

---

## 🔍 3. Checksum-based Duplicate Prevention
To optimize disk storage and avoid duplicate files, every upload undergoes an automated content hashing process:
1. **SHA-256 Generation**: Computes a cryptographic checksum of the uploaded file's binary stream:
   `crypto.createHash("sha256").update(file.buffer).digest("hex")`
2. **Scoping**: Checksum matching is scoped exclusively to the uploading `userId` to respect workspace separation (ADR-007 compliance).
3. **Prevention**: If a match is found with an `ACTIVE` status record, the upload is rejected with a `409 ConflictException` ("Duplicate media already exists.").

---

## 📈 4. Multi-Instance Cloud Migration Roadmap (S3/R2)
To resolve the scaling limitations registered in **TD-009**, the file vault uses a provider abstraction:

```mermaid
classDiagram
  class StorageProvider {
    <<interface>>
    +saveFile(userId, file, subFolder)
    +deleteFile(storagePath)
    +getPublicUrl(storagePath)
  }
  class LocalStorageProvider {
    +rootUploadsDir
    +saveFile()
    +deleteFile()
    +getPublicUrl()
  }
  class S3StorageProvider {
    +s3Client
    +saveFile()
    +deleteFile()
    +getPublicUrl()
  }
  StorageProvider <|.. LocalStorageProvider
  StorageProvider <|.. S3StorageProvider
```

- **Transition to Cloud**: Upgrading to distributed object storage (AWS S3 or Cloudflare R2) requires only implementing `S3StorageProvider` and switching the NestJS dependency injection token `StorageProvider` in `GalleryModule`. No controller or service logic changes are required.
