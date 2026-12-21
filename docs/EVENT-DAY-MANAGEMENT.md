# Event Day Management & Guest Experience

Date: 2026-12-21
Project: Digital Invitation Studio

## 1. Event Management Center

### Event Fields

- Title, type, date, time, venue, address.
- Location visibility (public/private).
- Invitation status (draft/published).
- Guest/RSVP/attendance counts.
- Recent activity.

### Event Types

- wedding, birthday, corporate, sunnat, fotiha, beshik, yubiley, bitiruv, nahor, other.

## 2. Guest Management

### Guest Fields

- Name, phone, email.
- Group (family, friends, colleagues, VIP, other).
- Seats, notes (private).
- QR token, check-in status.

### Operations

- Add, edit, remove guests.
- Search, filter by group/RSVP.
- CSV import/export.
- Response history.

## 3. Advanced RSVP

### Answer Types

- yes (attending), no (not attending), maybe (undecided).

### Fields

- Accompanying guests and names.
- Dietary preferences.
- Optional message.
- Response date.

### Validation

- Required fields configurable.
- Duplicate prevention.
- Clear feedback.

## 4. RSVP Analytics

- Total invited, confirmed, declined, pending, undecided.
- Total expected attendees.
- Group-level statistics.
- Response trends.

## 5. QR Invitation Access

- Unique secure token per guest.
- QR code generation.
- Safe validation.
- Token regeneration.
- No sensitive data in QR.

## 6. Event Check-In

- Search guest.
- Scan QR (if camera available).
- Manual fallback.
- Prevent duplicate check-in.
- Reverse accidental check-in.
- Live attendance list.

## 7. Seating Management

- Table creation with capacity.
- Guest assignment/reassignment.
- Capacity validation.
- Unassigned guest list.
- Visual overview.

## 8. Event Schedule

- Title, description, times, location.
- Public/private visibility.
- Display order.
- Different formats per event type.

## 9. Event Location

- Venue name, address.
- Map coordinates (when available).
- Map/directions links.
- Multiple locations.
- Public/private visibility.

## 10. Guest Communication

- Status tracking.
- Copyable message templates.
- No fake delivery confirmations.

## 11. Reminder System

- RSVP deadline, event date, venue update, schedule update.
- Manual workflow if automation not configured.

## 12. Privacy and Security

- Event ownership validation.
- Organizer permissions.
- Private notes protection.
- QR token security.
- Backend enforcement.
- CSV validation.

## 13. Implementation

### Files

- `src/lib/event-management.ts` — Event management engine.
- `docs/EVENT-DAY-MANAGEMENT.md` — Documentation.
- `.agents/skills/event-day-management/SKILL.md` — Agent skill.

### API

```typescript
// Event management
createEventManagement(invitationId, ownerId, title, eventType): EventManagement

// Guest management
createGuest(eventId, name, group): Guest
searchGuests(guests, query): Guest[]
filterGuestsByGroup(guests, group): Guest[]

// RSVP
createRsvpResponse(eventId, name, answer): RsvpResponse
validateRsvpResponse(response): { valid: boolean; errors: string[] }
preventDuplicateRsvp(existing, guestId, name): boolean

// Analytics
calculateRsvpAnalytics(guests, responses): RsvpAnalytics

// QR
generateQrCredential(guestId, eventId): QrAccessCredential
regenerateQrToken(credential): QrAccessCredential
validateQrToken(token, credentials): QrAccessCredential | null

// Check-in
createCheckIn(guestId, eventId, checkedInBy): CheckInRecord
reverseCheckIn(record, reversedBy): CheckInRecord
preventDuplicateCheckIn(existing, guestId): boolean

// Seating
createSeatingTable(eventId, name, capacity): SeatingTable
assignGuestToTable(table, guestId): { success: boolean; error?: string; table: SeatingTable }
removeGuestFromTable(table, guestId): SeatingTable
getUnassignedGuests(guests, tables): Guest[]

// Schedule
createScheduleItem(eventId, title, startTime): ScheduleItem
getPublicScheduleItems(items): ScheduleItem[]

// Location
createEventLocation(eventId, name, address): EventLocation

// Security
validateEventOwnership(eventId, userId, eventOwnerId): { valid: boolean; error?: string }
sanitizeGuestForPublic(guest): Partial<Guest>

// Documentation
getEventManagementDocumentation(): string
```

## 14. Important Notes

- **Do not expose private notes publicly.** Always sanitize.
- **Do not fake delivery confirmations.** Only real integrations.
- **Do not claim camera scanning works** without testing.
- **Do not force seating management.** Make it optional.
- **Do not rely on frontend-only security.** Validate on backend.

## 15. Release Checklist

- [ ] Event center works.
- [ ] Guest management works.
- [ ] RSVP works.
- [ ] Analytics accurate.
- [ ] QR codes secure.
- [ ] Check-in works.
- [ ] Seating works.
- [ ] Schedule works.
- [ ] Location works.
- [ ] Communication works.
- [ ] Reminders work.
- [ ] Privacy enforced.
- [ ] Mobile works.
- [ ] All test cases pass.