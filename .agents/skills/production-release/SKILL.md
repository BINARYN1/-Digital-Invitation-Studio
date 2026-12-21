---
name: production-release
description: Production release engineering for Digital Invitation Studio. Covers verification, deployment, and rollback.
---

# Production Release

## Purpose

Use this skill to understand and execute production releases for Digital Invitation Studio. Covers verification, deployment, and rollback.

## When to use

- Preparing for release.
- Deploying to production.
- Rolling back changes.
- Before major updates.

## Release Process

### Pre-Release Verification

1. TypeScript typecheck (0 errors).
2. Production build (success).
3. Unit tests (pass).
4. Integration tests (pass).
5. E2E tests (pass).
6. Responsive QA.
7. Security audit.
8. Performance check.

### Deployment

- Vercel deployment.
- Environment variables configured.
- Database migrations applied.
- Storage buckets configured.

### Rollback

- Git revert.
- Database rollback.
- Storage rollback.

### Post-Release

- Monitor errors.
- Check analytics.
- Verify functionality.
- Document changes.

## Common Mistakes

- Skipping verification.
- Missing environment variables.
- Not testing rollback.
- Deploying with errors.

## Validation Checklist

- [ ] All tests pass.
- [ ] Build succeeds.
- [ ] Environment configured.
- [ ] Database migrated.
- [ ] Rollback tested.

## Related Files

- `vercel.json`
- `package.json`
- `supabase/migrations/`