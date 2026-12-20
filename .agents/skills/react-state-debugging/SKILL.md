---
name: react-state-debugging
description: Debug React state synchronization problems in Digital Invitation Studio editor and invitation flow.
---

# React State Debugging

## Purpose

Use this skill when editor state does not update, data leaks between templates,
preview does not match, or values are lost on save.

## When to use

- Editor preview does not update after changes.
- Switching templates loses uploaded media or settings.
- RSVP data is lost or duplicated.
- Values revert to incorrect defaults.
- Editor state persists incorrectly across navigation.

## Project rules

- `applyTemplateToInvitation` must preserve host content, photos, film, cinematic,
  custom controls, sections, guests, RSVPs, views and host music.
- Template switching changes only template-owned design defaults.
- Preview links must save before navigation.
- The editor preview and public invitation must use the same rendering logic.

## Debugging steps

1. Run `bun scripts/editor-state-audit.mjs` and check all 211 x 211 pairs.
2. Verify the selected template ID in the preview matches the editor selection.
3. Check that uploaded photos, film and cinematic overrides survive template switch.
4. Verify RSVP data is associated with the correct invitation ID.
5. Check that media uploaded for one template is not used by another.
6. Look for stale closures or missing effect cleanups.

## Common mistakes

- Resetting the whole invitation on template change.
- Using stale preview state.
- Forgetting to save before opening public preview.
- Duplicating state in both editor and preview.
- Not guarding against `undefined` template IDs.

## Validation checklist

- [ ] Template switch keeps host content.
- [ ] Template switch keeps uploaded film.
- [ ] Preview matches selected template.
- [ ] Save before preview works.
- [ ] Media survives template switch.
- [ ] RSVP data is correct.
- [ ] Editor state audit passes.
