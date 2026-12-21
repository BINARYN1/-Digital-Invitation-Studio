---
name: backup-recovery
description: Enterprise backup, disaster recovery and data restoration system for Digital Invitation Studio. Covers data classification, backup strategy, integrity verification, restore workflow, recovery scenarios, security, monitoring and audit logging.
---

# Enterprise Backup, Disaster Recovery & Data Restoration System

## Purpose

Use this skill to understand and maintain the backup and recovery system for Digital Invitation Studio.

## When to use

- Creating or verifying backups.
- Planning a restore.
- Handling data loss incidents.
- Before production release.

## Data Classification

- Critical: user accounts, invitations, event details, RSVP, payments, template config.
- Media: uploaded images, videos, audio, custom assets.
- Configuration: DB schema, storage policies, RLS policies, app config.
- Rebuildable: thumbnails, temp previews, cache.

## Backup Strategy

- Database: daily, 30 days, provider-native, encrypted.
- Storage: weekly, 90 days, provider-native, encrypted.
- Configuration: manual, in version control.
- Full: manual before deploys, 30 days, encrypted.

## Integrity Verification

- Checksum, schema compatibility, storage objects, DB consistency.
- Never mark an untested backup as restorable.

## Restore Workflow

Verify backup, verify integrity, identify environment, confirm target, preserve current state, restore data, reconcile references, verify auth, verify public invitations, verify RSVP, post-restore checks.
Never overwrite production data without explicit confirmation.

## Recovery Scenarios

See `RECOVERY_RUNBOOKS` for detection, impact, procedure, verification and limitations.

## Security

- Encrypt backups.
- Restrict access to admins.
- No public backup URLs.
- Protect restore endpoints.
- Never log credentials or private user data.

## Monitoring

Alert on failed backup, missing schedule, integrity failure, storage quota, restore failure. Deduplicate alerts.

## Common Mistakes

- Faking backup results.
- Testing destructive restore on production.
- Treating all files as equally critical.
- Documenting imaginary architecture.

## Validation Checklist

- [ ] Data classification defined.
- [ ] Backup strategy defined.
- [ ] Integrity verification works.
- [ ] Restore workflow safe.
- [ ] Scenarios documented.
- [ ] Security policy passes.
- [ ] Monitoring alerts defined.
- [ ] Audit logging works.

## Related Files

- `src/lib/backup-recovery.ts`
- `docs/BACKUP-RECOVERY.md`