# Upload Directory Security and Version Control Policy

This policy governs the handling of uploaded files, user attachments, and thumbnail assets generated in ContentPilot runtime environments.

---

## 🚫 1. Version Control Ban
Uploaded media files are strictly **runtime artifacts** and must never be committed to the git repository.

### Requirements:
- The `uploads/` directory at the root of the workspace must be included in the `.gitignore` file.
- Any subdirectory under `uploads/` (such as `uploads/users/` or `uploads/temp/`) must never be added to source code indexes.
- Pre-commit hooks should reject commits containing files inside the `uploads/` namespace.

---

## 📦 2. Docker Volume Architecture
In containerized production environments, local container disks are ephemeral. To ensure uploads persist across container restarts, updates, and scaling cycles, a persistent shared volume must be configured:

```yaml
version: '3.8'

services:
  api:
    image: contentpilot-api:latest
    volumes:
      - uploads_volume:/app/uploads

volumes:
  uploads_volume:
    driver: local
```

- **Local Driver Mounts**: Mount the container folder `/app/uploads` to a persistent host path or a block storage volume.
- **Horizontal Scaling Limitation**: As documented in **TD-009**, local volumes do not scale across multiple hosts. When moving to a multi-node cluster, the system must migrate from Docker volumes to the `S3StorageProvider`.

---

## 💾 3. Backup and Disaster Recovery Strategy
To prevent data loss from disk failures or host compromises, the following backup protocols are required for the local uploads volume:
1. **Incremental Daily Backups**: Snapshot the persistent `uploads` folder and write to a separate backup vault.
2. **Weekly Full Backups**: Compress the entire media volume, encrypt it with AES-256, and store it in off-site secure cold storage.
3. **Retention Limit**: Retain daily backups for 14 days and weekly backups for 30 days to optimize storage costs.
