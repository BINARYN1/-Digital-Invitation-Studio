---
name: creator-marketplace
description: Creator marketplace and template publishing ecosystem for Digital Invitation Studio. Covers creator profiles, template submission, review, discovery, quality control, versioning, and security.
---

# Creator Marketplace & Template Publishing Ecosystem

## Purpose

Use this skill to understand and maintain the creator marketplace for Digital Invitation Studio. Covers creator profiles, template submission, review, discovery, quality control, versioning, and security.

## When to use

- Adding marketplace features.
- Debugging marketplace issues.
- Improving creator experience.
- Before production release.

## Marketplace Architecture

### Template Statuses

| Status | Description |
|--------|-------------|
| draft | Being created by creator |
| submitted | Submitted for review |
| under_review | Being reviewed by admin |
| changes_requested | Admin requested changes |
| approved | Approved, ready to publish |
| published | Live in marketplace |
| rejected | Rejected by admin |
| archived | Archived |

### Creator Profile

- Display name, username, avatar, bio.
- Portfolio description.
- Published templates, categories.
- Verification status (admin-controlled).
- Social links.

### Template Submission

- Create draft.
- Upload preview media.
- Choose category.
- Add title, description.
- Configure options.
- Preview before submit.
- Save drafts.
- Edit unpublished.
- Submit for review.

### Template Review

- Admin preview complete template.
- Test opening experience.
- Test mobile and desktop.
- Check media compatibility.
- Review metadata.
- Approve, reject, or request changes.
- Write review notes.
- Publish approved.
- Unpublish problematic.

### Marketplace Discovery

- Search by name, description, creator.
- Filter by category, visual style, features.
- Sort by newest, updated (popular only with real analytics).
- Featured collections.
- Related templates.

### Template Quality Control

- Missing metadata.
- Missing preview assets.
- Broken references.
- Invalid identifiers.
- Missing required fields.
- Unsupported options.
- Invalid typography.
- Mobile overflow.
- Broken animation.
- Incorrect registration.
- Duplicate identifiers.
- Invalid category.

### Template Versioning

- Version number.
- Creation/update dates.
- Change history.
- Current published version.
- Previous versions.
- Safe migration.

### Security

- Creator cannot edit others' templates.
- Creator cannot publish without approval.
- Creator cannot change admin permissions.
- Creator cannot access private submissions.
- Creator cannot modify marketplace settings.
- Backend enforcement (RLS).

## Common Mistakes

- Auto-publishing submitted templates.
- Frontend-only security.
- Fake popularity metrics.
- Broken preview rendering.
- Missing quality validation.

## Validation Checklist

- [ ] Creator profile works.
- [ ] Draft creation works.
- [ ] Submission works.
- [ ] Review workflow works.
- [ ] Publishing works.
- [ ] Search works.
- [ ] Quality control works.
- [ ] Versioning works.
- [ ] Security enforced.
- [ ] Permissions validated.

## Related Files

- `src/lib/marketplace.ts`
- `src/lib/db-architecture.ts`
- `src/lib/template-versioning.ts`