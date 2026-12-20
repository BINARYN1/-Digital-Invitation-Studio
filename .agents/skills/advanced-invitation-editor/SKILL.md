---
name: advanced-invitation-editor
description: Validate and improve the template-aware Digital Invitation Studio editor experience.
---

# Advanced Invitation Editor

## Purpose

Use this skill to verify that the editor is template-aware and that available
controls depend on the actual template configuration.

## When to use

- Changing editor controls or state management.
- Adding new editor features.
- Before a production release.
- When a bug is reported about editor behavior.

## Project rules

1. Show the user what can be edited.
2. Hide unsupported controls for the selected template.
3. Prevent invalid combinations.
4. Keep the preview synchronized with editor state.
5. Preserve changes when navigating between editor sections.
6. Warn before leaving with unsaved changes.
7. Provide save feedback.
8. Handle failed saves correctly.

## Template-aware controls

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

## Validation checklist

- [ ] Supported controls are visible.
- [ ] Unsupported controls are hidden.
- [ ] Invalid combinations prevented.
- [ ] Preview synchronizes with editor.
- [ ] Changes survive section navigation.
- [ ] Warning before leaving with unsaved changes.
- [ ] Save feedback is meaningful.
- [ ] Failed saves handled correctly.
