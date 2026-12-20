---
name: template-engine-architecture
description: Safely extend the template catalog, styles, preview mappings and audits without breaking 211 templates.
---

# Template Engine Architecture

## Purpose

Use this skill when adding, removing, renaming or repairing templates.

## When to use

- Changing `src/lib/templates/catalog.ts`, `styles.ts`, `preview.ts` or
  `components.ts`.
- Investigating duplicate-looking templates.
- Repairing media or opening mappings.

## Project rules

- Every template needs a unique ID.
- Preserve existing template IDs; they are used in URLs, drafts and Supabase.
- Catalog, style, preview, design, opening and video resolution stay separate.
- `src/lib/video-mapping.ts` is the only source of explicit film mappings.
- Run all template audits after any catalog change.

## Common mistakes

- Adding a template without updating the style resolver.
- Letting templates share palette, font, layout, ornament and opening.
- Changing a template ID and breaking old drafts.
- Mapping a film by hash, layout or category fallback.

## Validation checklist

- [ ] Unique template IDs.
- [ ] Unique structural signatures.
- [ ] Valid category, layout, palette, font and style.
- [ ] Valid preview mapping.
- [ ] Valid opening and media resolution.
- [ ] No missing poster or video path.
