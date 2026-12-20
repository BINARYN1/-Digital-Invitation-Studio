---
name: template-regression-qa
description: Validate every Digital Invitation Studio template for identity, metadata, media, opening, and rendering consistency.
---

# Template Regression QA

## Purpose

Use this skill before any template-related change or release. It ensures all 211
templates remain valid and distinct.

## When to use

- Adding, editing or removing a template.
- Changing template metadata, styles, previews or media.
- Before committing template changes.
- Before a production release.

## Project rules

- Every template must have a unique ID.
- Every template must have a valid category, layout, palette, font and style.
- Every template must resolve a valid opening experience.
- Every template must resolve a valid media configuration.
- Film templates must have one valid video and poster.
- Image templates must have no video request.
- All 211 templates must have unique structural signatures.

## Validation commands

```bash
bun scripts/template-identity-audit.mjs
bun scripts/template-registry-audit.mjs
bun scripts/video-opening-audit.mjs
bun tests/product-audits.test.ts
```

## Common mistakes

- Adding a template without updating the style resolver.
- Reusing a template ID.
- Mapping a film by hash or layout fallback.
- Forgetting to update the preview resolver.
- Not running audits after changes.

## Validation checklist

- [ ] Unique template IDs.
- [ ] Unique structural signatures.
- [ ] Valid category, layout, palette, font and style.
- [ ] Valid preview mapping.
- [ ] Valid opening and media resolution.
- [ ] No missing poster or video path.
- [ ] All audits pass.
- [ ] Tests pass.
