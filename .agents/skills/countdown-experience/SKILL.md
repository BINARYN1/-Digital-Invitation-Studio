---
name: countdown-experience
description: Invitation countdown experience for Digital Invitation Studio. Covers countdown display, date handling, visual styles, completion state, expired state, performance, accessibility, and testing.
---

# Invitation Countdown Experience

## Purpose

Use this skill to verify and improve the countdown experience for Digital Invitation Studio. Covers countdown display, date handling, visual styles, completion/expired states, performance, accessibility, and testing.

## When to use

- Improving countdown features.
- Before a production release.
- When a bug is reported about countdowns.
- When adding new visual styles.
- When reviewing performance or accessibility.

## Countdown

### Supported Units

- Days.
- Hours.
- Minutes.
- Seconds.

### Date Handling

- Timezone-aware date logic.
- Parse event date in specific timezone.
- Prevent negative or incorrect values.
- Calculate remaining time correctly.

## Visual Styles

### Available Styles

| Style | Description |
|-------|-------------|
| minimal | Minimal typography |
| editorial | Editorial numbers |
| luxury | Luxury clock |
| botanical | Botanical theme |
| cinematic | Cinematic presentation |
| traditional | Traditional style |

## Completion State

### Event Day

- When the event date arrives, show event-day state.
- Display "Bugun!" (Today!) message.
- No countdown numbers.

## Expired State

### Past Events

- Handle past events gracefully.
- Display "O'tgan" (Passed) message.
- No negative countdown values.

## Performance

### Timer Management

- Use optimal update interval based on time remaining.
- Longer intervals when far from event.
- Shorter intervals when close.
- Clean up intervals on unmount.
- No memory leaks.

### Optimal Intervals

| Time Remaining | Update Interval |
|----------------|-----------------|
| More than 1 day | 60 seconds |
| More than 1 hour | 10 seconds |
| Less than 1 hour | 1 second |
| Expired/Event day | 60 seconds |

## Accessibility

### Screen Reader Support

- Use `role="timer"`.
- Use `aria-live="off"` (avoid constant announcements).
- Provide accessible label via `aria-label`.
- Understandable without constant screen-reader announcements.

## Testing

### Test Cases

1. **Future date**: Countdown shows correct days/hours/minutes/seconds.
2. **Event day**: Shows event-day state.
3. **Past date**: Shows expired state.
4. **Timezone boundary**: Correct countdown for different timezones.
5. **Date change**: Updates when date changes.
6. **Invalid date**: Returns null, no crash.
7. **Invalid time**: Falls back to 00:00.
8. **Invalid timezone**: Validation fails.
9. **Zero remaining**: Shows event-day state.
10. **Negative diff**: Shows expired state.

### Verification Checklist

- [ ] Countdown displays days/hours/minutes/seconds.
- [ ] Timezone-aware date logic works.
- [ ] No negative values.
- [ ] All 6 visual styles work.
- [ ] Event-day state shows correctly.
- [ ] Expired state shows correctly.
- [ ] Timers cleaned up properly.
- [ ] No memory leaks.
- [ ] Accessibility works.
- [ ] All test cases pass.

## Implementation Files

- `src/lib/countdown.ts` — Countdown engine.
- `src/components/experience/Countdown.tsx` — Countdown component.

## Related Skills

- `event-timeline-schedule`: Date/time integration.
- `responsive-quality-assurance`: Countdown responsive design.
- `production-product-qa`: Countdown verification gate.
- `production-release-engineering`: Countdown deployment.

## Important Notes

- **Do not use constant screen-reader announcements.** Use `aria-live="off"`.
- **Do not leave timers running.** Clean up on unmount.
- **Do not show negative countdown values.** Handle expired state.
- **Do not claim countdown features work** unless verified.

## Release Checklist

- [ ] Countdown engine implemented.
- [ ] Date handling works.
- [ ] All visual styles work.
- [ ] Completion state works.
- [ ] Expired state works.
- [ ] Performance optimized.
- [ ] Accessibility verified.
- [ ] All test cases pass.