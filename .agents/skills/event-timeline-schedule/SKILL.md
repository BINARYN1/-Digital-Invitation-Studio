---
name: event-timeline-schedule
description: Invitation timeline and event schedule system for Digital Invitation Studio. Covers event moments, customization, template integration, validation, public rendering, and compatibility.
---

# Invitation Timeline & Event Schedule

## Purpose

Use this skill to verify and improve the event schedule system for Digital Invitation Studio. Covers event moments, customization, template integration, validation, public rendering, and compatibility.

## When to use

- Improving timeline or schedule features.
- Before a production release.
- When a bug is reported about schedules.
- When adding new presentation styles.
- When reviewing public rendering.

## Event Moments

### Supported Types

| Type | Label | Icon | Description |
|------|-------|------|-------------|
| arrival | Mehmonlar kelishi | 🚪 | Guest arrival |
| ceremony | Marosim | 💍 | Ceremony |
| celebration | Asosiy bayram | 🎉 | Main celebration |
| dinner | Osh / ziyofat | 🍽️ | Dinner |
| special | Maxsus faoliyat | ✨ | Special activities |
| closing | Yakunlash | 🌙 | Closing |
| custom | Boshqa | 📌 | Custom event |

## Customization

### User Actions

- Add events.
- Edit events (title, time, description, type).
- Reorder events (drag and drop).
- Remove events.
- Set times.
- Add descriptions.

### Validation

- Time format: HH:mm (00:00 - 23:59).
- Title: required, non-empty.
- Ordering: events must be in chronological order.
- Invalid time formats rejected.

## Template Integration

### Presentation Styles

| Style | Description |
|-------|-------------|
| editorial | Journal-style layout |
| minimal | Clean, minimal layout |
| vertical | Vertical timeline line |
| horizontal | Horizontal timeline line |
| cinematic | Cinematic sequence |
| traditional | Traditional event schedule |

### Compatibility

- Templates without schedules are preserved.
- Timeline is optional (enabled flag).
- No breaking changes to existing templates.

## Public Rendering

### Responsive Design

- Mobile: stacked vertical layout.
- Desktop: appropriate layout for style.
- All styles work on phones and desktop.

### Accessibility

- Semantic HTML (ordered list).
- Time elements with datetime attribute.
- Screen reader compatible.

## Implementation Files

- `src/lib/event-timeline.ts` — Timeline engine.
- `src/components/invitation/Timeline.tsx` — Timeline component (to be created).
- `src/styles/timeline.css` — Timeline styles (to be created).

## Related Skills

- `form-validation-engine`: Time validation.
- `responsive-quality-assurance`: Timeline responsive design.
- `production-product-qa`: Timeline verification gate.
- `production-release-engineering`: Timeline deployment.

## Important Notes

- **Do not break templates without schedules.** Timeline is optional.
- **Do not allow invalid time formats.** Validate before save.
- **Do not allow confusing ordering.** Enforce chronological order.
- **Do not claim timeline features work** unless verified.

## Release Checklist

- [ ] Timeline engine implemented.
- [ ] Event CRUD works.
- [ ] Reorder works.
- [ ] Time validation works.
- [ ] Order validation works.
- [ ] All 6 presentation styles work.
- [ ] Preset timelines available.
- [ ] Public rendering works on mobile and desktop.
- [ ] Templates without schedules preserved.
- [ ] Accessibility verified.