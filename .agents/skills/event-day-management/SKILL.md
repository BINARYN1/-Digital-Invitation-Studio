---
name: event-day-management
description: Event day management and guest experience for Digital Invitation Studio. Covers event center, guest management, RSVP, QR, check-in, seating, schedule, location, communication, reminders, and security.
---

# Event Day Management & Guest Experience

## Purpose

Use this skill to understand and maintain the event management system for Digital Invitation Studio. Covers event center, guest management, RSVP, QR, check-in, seating, schedule, location, communication, reminders, and security.

## When to use

- Adding event management features.
- Debugging guest/RSVP issues.
- Improving check-in flow.
- Before production release.

## Event Management Center

### Event Fields

- Title, type, date, time, venue, address.
- Location visibility.
- Invitation status.
- Guest/RSVP/attendance counts.
- Recent activity.

### Event Types

- wedding, birthday, corporate, sunnat, fotiha, beshik, yubiley, bitiruv, nahor, other.

## Guest Management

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

## Advanced RSVP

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

## RSVP Analytics

- Total invited, confirmed, declined, pending, undecided.
- Total expected attendees.
- Group-level statistics.
- Response trends.

## QR Invitation Access

- Unique secure token per guest.
- QR code generation.
- Safe validation.
- Token regeneration.
- No sensitive data in QR.

## Event Check-In

- Search guest.
- Scan QR (if camera available).
- Manual fallback.
- Prevent duplicate check-in.
- Reverse accidental check-in.
- Live attendance list.

## Seating Management

- Table creation with capacity.
- Guest assignment/reassignment.
- Capacity validation.
- Unassigned guest list.
- Visual overview.

## Event Schedule

- Title, description, times, location.
- Public/private visibility.
- Display order.
- Different formats per event type.

## Event Location

- Venue name, address.
- Map coordinates (when available).
- Map/directions links.
- Multiple locations.
- Public/private visibility.

## Guest Communication

- Status tracking.
- Copyable message templates.
- No fake delivery confirmations.

## Reminder System

- RSVP deadline, event date, venue update, schedule update.
- Manual workflow if automation not configured.

## Privacy and Security

- Event ownership validation.
- Organizer permissions.
- Private notes protection.
- QR token security.
- Backend enforcement.
- CSV validation.

## Common Mistakes

- Exposing private notes publicly.
- Fake delivery confirmations.
- Duplicate check-ins.
- Over-capacity seating.
- Frontend-only security.

## Validation Checklist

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

## Related Files

- `src/lib/event-management.ts`
- `src/lib/event-timeline.ts`
- `src/lib/location-map.ts`
- `src/lib/countdown.ts`