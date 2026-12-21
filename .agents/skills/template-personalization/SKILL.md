---
name: template-personalization
description: Template personalization for Digital Invitation Studio. Covers personalization options, defaults, and validation.
---

# Template Personalization

## Purpose

Use this skill to understand and maintain template personalization for Digital Invitation Studio. Covers personalization options, defaults, and validation.

## When to use

- Adding personalization features.
- Debugging personalization.
- Validating personalization.
- Before production release.

## Personalization Options

### Supported Customization

- Text: names, titles, messages.
- Photos: hero, gallery.
- Colors: palette selection.
- Typography: font selection.
- Media: video, audio.
- Music: track selection.
- Opening: animation type.
- Sections: show/hide.

### Template Configuration

Each template defines:
- Supported options.
- Default values.
- Validation rules.
- Constraints.

### Defaults

- Sensible defaults for all options.
- Fallback to template defaults.
- No empty required fields.

### Validation

- Prevent invalid customization.
- Check text overflow.
- Validate media compatibility.
- Ensure rendering works.

## Common Mistakes

- Displaying unsupported controls.
- Breaking template identity.
- Invalid customization.
- Missing defaults.

## Validation Checklist

- [ ] Supported options defined.
- [ ] Defaults sensible.
- [ ] Validation works.
- [ ] No unsupported controls.
- [ ] Rendering works.

## Related Files

- `src/lib/templates/catalog.ts`
- `src/lib/designs.ts`
- `src/pages/Editor.tsx`