---
name: rights-management
description: Copyright protection, template licensing and creator rights management for Digital Invitation Studio. Covers asset rights registry, template ownership, license types, attribution, compliance flags, creator submissions, copyright complaints, restriction planning, expiration and audit.
---

# Copyright Protection, Template Licensing & Creator Rights Management

## Purpose

Use this skill to maintain rights records and license rules in Digital Invitation Studio.

## When to use

- Adding a template or media asset.
- Handling a copyright complaint.
- Reviewing creator submissions.
- Before production release.

## Key Rules

- Never claim ownership of third-party material.
- Never invent license info. Mark unknown as unverified.
- Never auto-remove disputed content on an unverified report.
- Never hide required attribution.
- Never auto-disable a license without terms and policy.
- Never silently replace assets.
- Technical rights management is not legal advice.

## License Types

personal, commercial, limited, subscription, creator-restricted, custom.

## Workflows

- Creator submission: pending_review -> approved/rejected/changes_requested.
- Copyright complaint: received -> under_review -> more_info_required -> action_required -> resolved/rejected.
- Restriction: plan lists affected templates and invitations; replacement required if in use.

## Common Mistakes

- Removing content without review.
- Hiding attribution.
- Auto-enabling commercial use.
- Presenting unverified license as verified.

## Validation Checklist

- [ ] Asset rights record exists.
- [ ] License permissions correct.
- [ ] Attribution not hidden.
- [ ] Submission reviewed by admin before publish.
- [ ] Complaint workflow tracked.
- [ ] Restriction plan checks references.
- [ ] Expiration tracked.
- [ ] Audit entries created.

## Related Files

- `src/lib/rights-management.ts`
- `docs/RIGHTS-MANAGEMENT.md`
- `docs/ASSET-COMPLIANCE-REPORT.md`