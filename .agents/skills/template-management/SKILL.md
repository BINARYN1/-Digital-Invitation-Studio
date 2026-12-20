---
name: template-management
description: Validate and improve the Digital Invitation Studio template management system for catalog maintenance.
---

# Template Management

## Purpose

Use this skill to verify that the template catalog is maintainable and that
validation prevents duplicate IDs, missing assets, and invalid references.

## When to use

- Adding or editing template metadata.
- Changing template categories or visibility.
- Before a production release.
- When a bug is reported about template management.

## Template management system

- Unique template identifiers (211 total).
- Template metadata (name, category, description).
- Media mapping (video, poster, cover photo).
- Opening configuration (composition, experience).
- Preview configuration (openingMeta, previewVisual).
- Editor capabilities (template-aware controls).
- Responsive settings.
- Publication status.

## Validation rules

- No duplicate IDs.
- No missing names.
- No invalid categories.
- No missing assets.
- No invalid references.
- No unsupported editor fields.
- No incorrect video mappings.

## Validation checklist

- [ ] All template IDs unique.
- [ ] All templates have valid metadata.
- [ ] All media references valid.
- [ ] All categories valid.
- [ ] Template audit scripts pass.
- [ ] No duplicate data structures.
- [ ] Template management documented.
