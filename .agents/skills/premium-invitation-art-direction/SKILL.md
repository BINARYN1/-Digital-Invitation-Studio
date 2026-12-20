---
name: premium-invitation-art-direction
description: Keep Digital Invitation Studio templates visually distinct, art-directed and readable across mobile and desktop.
---

# Premium Invitation Art Direction

## Purpose

Use this skill before changing template layouts, palettes, posters, hero
compositions, opening styles, or any visible invitation surface.

## When to use

- Adding or editing a template family.
- Changing `src/lib/designs.ts`, `src/lib/opening-experiences.ts`,
  `src/lib/video-mapping.ts`, or `src/styles/opening-film.css`.
- Reviewing screenshots for repeated designs.

## Project rules

- Template identity comes from catalog, style, preview and design resolvers.
- A template owns palette, font, layout, ornament, threeD and content structure.
- 26 templates use explicit film mappings; 185 are image-based.
- Never force one universal video, opening, typography or layout.
- Choose composition from the media: `full`, `editorial`, `arch`, `envelope`,
  `portrait`.
- New CSS uses flat colour, hairlines, translucent scrims and one accent. No new
  gradients or heavy blur filters.
- Mobile is a deliberate composition, not a shrunken desktop.

## Common mistakes

- Reusing one film or poster for unrelated templates.
- Adding decorative blur or gradient fills.
- Resetting host content on template switch.
- Treating print canvas and guest opening as the same surface.

## Validation checklist

- [ ] Identity audit passes.
- [ ] Registry audit passes.
- [ ] Video audit passes.
- [ ] Screenshots show distinct compositions.
- [ ] Image templates make no video request.
- [ ] Film templates have one hero video.
