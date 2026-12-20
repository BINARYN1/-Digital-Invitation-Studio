---
name: editor-consistency-testing
description: Test editor template switching, preview persistence and data consistency across all templates.
---

# Editor Consistency Testing

## Purpose

Use this skill to verify editor template switching, preview updates and data
persistence across all 211 templates.

## When to use

- After changing Editor.tsx, template switching logic, or state persistence.
- Before a production release.
- When a bug is reported about lost data or mismatched preview.

## Project rules

- `applyTemplateToInvitation` must preserve host content, gallery, uploaded photos,
  film, cinematic overrides, custom controls, sections, guests, RSVPs, views and
  host-chosen music.
- Template switching changes only template-owned design defaults: layout, palette,
  font, ornament and threeD.
- Preview links must save before navigation.
- The editor preview and public invitation must use the same rendering logic.

## Test steps

1. Run `bun scripts/editor-state-audit.mjs` and confirm all 211 x 211 pairs pass.
2. Select each template in the editor.
3. Verify the preview matches the selected template.
4. Upload media (photo, film, cinematic).
5. Switch to another template.
6. Verify uploaded media survives the switch.
7. Open the public preview link.
8. Verify the public invitation uses the selected template.
9. Submit RSVP and verify data persistence.
10. Repeat for at least 5 very different template families.

## Common mistakes

- Resetting the whole invitation on template change.
- Using stale preview state.
- Forgetting to save before opening public preview.
- Duplicating state in editor and preview.
- Not verifying media survival across switches.

## Validation checklist

- [ ] Template switch keeps host content.
- [ ] Template switch keeps uploaded film.
- [ ] Preview matches selected template.
- [ ] Save before preview works.
- [ ] Media survives template switch.
- [ ] Public preview matches editor selection.
- [ ] RSVP data persistence.
- [ ] Editor state audit passes.
