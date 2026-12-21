# Invitation Countdown Experience

Date: 2026-12-21
Project: Digital Invitation Studio

## 1. Countdown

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

## 2. Visual Styles

### Available Styles

| Style | Description |
|-------|-------------|
| minimal | Minimal typography |
| editorial | Editorial numbers |
| luxury | Luxury clock |
| botanical | Botanical theme |
| cinematic | Cinematic presentation |
| traditional | Traditional style |

## 3. Completion State

### Event Day

- When the event date arrives, show event-day state.
- Display "Bugun!" (Today!) message.
- No countdown numbers.

## 4. Expired State

### Past Events

- Handle past events gracefully.
- Display "O'tgan" (Passed) message.
- No negative countdown values.

## 5. Performance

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

## 6. Accessibility

### Screen Reader Support

- Use `role="timer"`.
- Use `aria-live="off"` (avoid constant announcements).
- Provide accessible label via `aria-label`.
- Understandable without constant screen-reader announcements.

## 7. Implementation

### Files

- `src/lib/countdown.ts` — Countdown engine.
- `src/components/experience/Countdown.tsx` — Countdown component.

### API

```typescript
// Parse event date
parseEventDate(dateISO: string, timeText: string, timeZone?: string): number | null

// Calculate countdown
calculateCountdown(targetMs: number, nowMs?: number): CountdownTime

// Get countdown state
getCountdownState(targetMs: number | null, nowMs?: number): CountdownState

// Format countdown
formatCountdown(time: CountdownTime): string

// Get accessible label
getAccessibleCountdownLabel(time: CountdownTime): string

// Validate date
isValidDate(dateISO: string): boolean

// Validate time
isValidTime(timeText: string): boolean

// Validate timezone
isValidTimezone(timeZone: string): boolean

// Get optimal interval
getOptimalInterval(time: CountdownTime): number

// CSS class helpers
getCountdownContainerClass(style: CountdownStyle): string
getCountdownStateClass(state: CountdownState['state']): string
```

## 8. Important Notes

- **Do not use constant screen-reader announcements.** Use `aria-live="off"`.
- **Do not leave timers running.** Clean up on unmount.
- **Do not show negative countdown values.** Handle expired state.
- **Do not claim countdown features work** unless verified.

## 9. Release Checklist

- [ ] Countdown engine implemented.
- [ ] Date handling works.
- [ ] All visual styles work.
- [ ] Completion state works.
- [ ] Expired state works.
- [ ] Performance optimized.
- [ ] Accessibility verified.
- [ ] All test cases pass.