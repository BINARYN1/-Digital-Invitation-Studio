# Invitation Timeline & Event Schedule

Date: 2026-12-21
Project: Digital Invitation Studio

## 1. Event Timeline

### Supported Event Moments

| Type | Label | Icon | Description |
|------|-------|------|-------------|
| arrival | Mehmonlar kelishi | 🚪 | Guest arrival |
| ceremony | Marosim | 💍 | Ceremony |
| celebration | Asosiy bayram | 🎉 | Main celebration |
| dinner | Osh / ziyofat | 🍽️ | Dinner |
| special | Maxsus faoliyat | ✨ | Special activities |
| closing | Yakunlash | 🌙 | Closing |
| custom | Boshqa | 📌 | Custom event |

## 2. Customization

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

## 3. Template Integration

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

## 4. Validation

### Time Validation

- Format: HH:mm.
- Hours: 0-23.
- Minutes: 0-59.

### Order Validation

- Events must be in chronological order.
- Error message shows which event is out of order.

## 5. Public Rendering

### Responsive Design

- Mobile: stacked vertical layout.
- Desktop: appropriate layout for style.
- All styles work on phones and desktop.

### Accessibility

- Semantic HTML (ordered list).
- Time elements with datetime attribute.
- Screen reader compatible.

## 6. Existing Compatibility

- Templates without schedules are preserved.
- Timeline is optional.
- No breaking changes.

## 7. Implementation

### Files

- `src/lib/event-timeline.ts` — Timeline engine.

### API

```typescript
// Create default timeline
createDefaultTimeline(): TimelineConfig

// Create default event
createDefaultEvent(type?: TimelineMomentType, order?: number): TimelineEvent

// Validate time
validateTime(time: string): boolean

// Validate timeline event
validateTimelineEvent(event: TimelineEvent): string[]

// Validate timeline order
validateTimelineOrder(events: TimelineEvent[]): string[]

// Validate full timeline
validateTimeline(config: TimelineConfig): TimelineValidationResult

// CRUD operations
addEvent(config: TimelineConfig, event: TimelineEvent): TimelineConfig
updateEvent(config: TimelineConfig, eventId: string, updates: Partial<TimelineEvent>): TimelineConfig
removeEvent(config: TimelineConfig, eventId: string): TimelineConfig
reorderEvents(config: TimelineConfig, fromIndex: number, toIndex: number): TimelineConfig
sortEventsByTime(config: TimelineConfig): TimelineConfig

// Presets
getPresetTimeline(preset: string): TimelineEvent[]

// Compatibility
hasTimeline(config: TimelineConfig | undefined | null): boolean
getTimelineFromContent(content: Record<string, unknown>): TimelineConfig | null
```

## 8. Preset Timelines

### Wedding

| Time | Title | Description |
|------|-------|-------------|
| 17:00 | Mehmonlar kelishi | Mehmonlarni kutib olish |
| 18:00 | Nikoh marosimi | Nikoh o'qilishi |
| 19:00 | Bayram boshlanishi | Kelin-kuyov kirishi |
| 20:00 | Osh va ziyofat | Taom va musiqa |
| 21:30 | Maxsus raqs | Kelin-kuyov raqsi |
| 23:00 | Yakunlash | Xayrlashuv |

### Birthday

| Time | Title | Description |
|------|-------|-------------|
| 16:00 | Mehmonlar kelishi | |
| 17:00 | Bayram boshlanishi | Tug'ilgan kun egasi |
| 18:00 | Taom va tort | |
| 19:00 | O'yinlar | Musobaqalar |
| 21:00 | Yakunlash | |

### Corporate

| Time | Title | Description |
|------|-------|-------------|
| 09:00 | Ro'yxatdan o'tish | |
| 10:00 | Ochilish marosimi | |
| 11:00 | Asosiy dastur | |
| 13:00 | Tushlik | |
| 14:30 | Master-klass | |
| 17:00 | Yakunlash | |

## 9. Important Notes

- **Do not break templates without schedules.** Timeline is optional.
- **Do not allow invalid time formats.** Validate before save.
- **Do not allow confusing ordering.** Enforce chronological order.
- **Do not claim timeline features work** unless verified.

## 10. Release Checklist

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