---
name: template-engineering
description: Template engineering for Digital Invitation Studio. Covers template registry, configuration, rendering, and validation.
---

# Template Engineering

## Purpose

Use this skill to understand and maintain the template system for Digital Invitation Studio. Covers template registry, configuration, rendering, and validation.

## When to use

- Adding new templates.
- Fixing template rendering.
- Validating template configs.
- Debugging template issues.
- Before production release.

## Template System

### Template Registry

- Location: `src/lib/templates/catalog.ts`
- 211 templates total.
- 26 video templates, 185 image-based.
- 8 video assets.

### Template Configuration

Each template has:
- id: unique identifier.
- name: display name.
- category: event category.
- layout: layout type.
- palette: color scheme.
- font: typography.
- threeD: 3D experience type.
- description: template description.
- traits: feature tags.

### Template Rendering

- `InvitationCanvas`: Main rendering component.
- `resolveInvitationVideo`: Video resolution.
- `resolveScrollFilm`: Scroll film resolution.
- `applyTemplateToInvitation`: Template switching.

### Validation

- Template IDs must be unique.
- Every template must resolve an opening experience.
- Video templates must have mapped hero film.
- Image templates must have no video.

## Common Mistakes

- Duplicate template IDs.
- Missing opening experience.
- Wrong video mapping.
- Broken template switching.

## Validation Checklist

- [ ] All template IDs unique.
- [ ] All templates resolve opening.
- [ ] Video mapping correct.
- [ ] Template switching preserves data.
- [ ] Responsive behavior verified.

## Related Files

- `src/lib/templates/catalog.ts`
- `src/lib/designs.ts`
- `src/lib/video-mapping.ts`
- `src/lib/opening-experiences.ts`