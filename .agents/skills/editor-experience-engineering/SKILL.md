---
name: editor-experience-engineering
description: Safely improve the editor so template switching, preview, persistence, media, validation and publishing stay consistent.
---

# Editor Experience Engineering

## Purpose

Use this skill before changing `Editor.tsx`, `StudioContext`, invitation state,
template switching, preview links, media upload or publish flow.

## When to use

- Fixing preview mismatch.
- Fixing lost data on template switch.
- Adding editor controls.
- Changing save or publish behaviour.
- Improving mobile editor usability.

## Project rules

- Editor preview and public invitation use the same rendering logic.
- `applyTemplateToInvitation` preserves host content, gallery, uploaded photos,
  film, cinematic overrides, custom controls, sections, guests, RSVPs, views and
  host-chosen music.
- Template switching changes only template-owned design defaults.
- Preview links must save before navigation.
- Validation messages must be meaningful.
- Do not create fake controls.

## Common mistakes

- Resetting the whole invitation on template change.
- Using stale preview state.
- Forgetting to save before opening public preview.
- Duplicating state in editor and preview.
- Hiding validation errors.

## Validation checklist

- [ ] Template switch keeps host content.
- [ ] Template switch keeps uploaded film.
- [ ] Preview matches selected template.
- [ ] Save before preview works.
- [ ] Mobile editor is usable.
- [ ] Editor state audit passes.
