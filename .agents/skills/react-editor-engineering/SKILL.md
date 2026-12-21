---
name: react-editor-engineering
description: Apply editor architecture, state consistency, validation and autosave rules.
---

# React Editor Engineering

## Purpose

Use this skill to engineer the invitation editor with proper state management,
validation, autosave, and template-aware controls. The editor must be usable
by normal users without technical knowledge.

## When to Use

- Improving or fixing the editor.
- Adding new editor controls or features.
- Debugging state consistency issues.
- Verifying autosave and persistence.
- Checking template-aware control visibility.
- Testing editor on smaller screens.

## Core Principles

- Show the user what can be edited.
- Hide unsupported controls for the selected template.
- Prevent invalid combinations.
- Keep the preview synchronized with editor state.
- Preserve changes when navigating between editor sections.
- Warn before leaving with unsaved changes.
- Provide save feedback.
- Handle failed saves correctly.
- Auto-save with debounce (not after every keystroke).
- Do not send a database request after every keystroke.
- Prevent concurrent updates from overwriting newer data.
- Do not show "Saved" before the operation actually succeeds.
- If backend is not configured, provide clear limitation instead of fake persistence.
- Template switching must not destroy user-entered content.

## Editor Architecture

### State Management

- `StudioContext` manages editor state.
- `applyTemplateToInvitation` preserves host content when switching templates.
- Host data preserved: content, photos, film, cinematic, custom, sections, guests, RSVPs, views.
- Template owns: layout, palette, font, ornament, threeD.

### Template-Aware Controls

| Feature | Depends on template |
|---------|-------------------|
| Text editing | Always supported |
| Font selection | Where supported by template |
| Color selection | Where supported by template |
| Image replacement | Always supported |
| Video selection | Where supported (26 video templates) |
| Event information | Always supported |
| Venue information | Always supported |
| Opening configuration | Where supported |
| Music settings | Where supported |
| RSVP settings | Always supported |

### Autosave and Persistence

- Auto-save with debounce.
- Save status: saved/saving/dirty.
- Failed save state.
- Unsaved changes tracked before publish.
- Reload recovery.
- Save status updates correctly.
- Saving indicator appears during operations.
- Saved confirmation appears after success.
- Failed save state shows appropriately.
- Retry behavior works.

## Validation Rules

- Required fields validated.
- Duplicate submissions handled.
- Success and error messages clear.
- Empty and invalid fields handled gracefully.
- Form errors understandable.
- Form validation explains errors clearly.

## Mobile Editor

- Editor works on smaller screens.
- Controls accessible on touch devices.
- Preview adapts to mobile viewport.
- No horizontal overflow.

## Quality Checklist

For every editor change:

- [ ] Supported controls visible.
- [ ] Unsupported controls hidden.
- [ ] Invalid combinations prevented.
- [ ] Preview synchronizes with editor.
- [ ] Changes survive section navigation.
- [ ] Warning before leaving with unsaved changes.
- [ ] Save feedback meaningful.
- [ ] Failed saves handled correctly.
- [ ] Save status updates correctly.
- [ ] No database request after every keystroke.
- [ ] Unsaved changes tracked before publish.
- [ ] Reload recovery works.
- [ ] Autosave timing reasonable.
- [ ] Works on smaller screens.
- [ ] No horizontal overflow.
- [ ] Template switching preserves host data.

## Common Mistakes

- Sending database request after every keystroke.
- Showing "Saved" before operation succeeds.
- Not tracking unsaved changes.
- Fake persistence without backend.
- Displaying settings that do not work.
- Breaking template switch (losing host data).
- No save feedback.
- No failed save state.
- No retry behavior.
- No reload recovery.

## Related Skills

- `product-ux-engineering`: User journey and UX consistency.
- `invitation-content-design`: Content quality.
- `responsive-quality-assurance`: Mobile testing.
- `production-release-engineering`: Build and release.
- `production-product-qa`: Final verification gate.
