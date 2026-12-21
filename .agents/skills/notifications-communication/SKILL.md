---
name: notifications-communication
description: Notification and communication center for Digital Invitation Studio. Covers in-app notifications, browser notifications, email architecture, and user preferences.
---

# Notification & Communication Center

## Purpose

Use this skill to verify and improve the notification system for Digital Invitation Studio. Covers in-app notifications, browser notifications, email architecture (not connected), and user preferences.

## When to use

- Improving notification features or adding new notification types.
- Before a production release.
- When a bug is reported about notifications.
- When reviewing notification security or privacy.
- When adding new notification channels.

## Existing Notification Infrastructure

### Notification Preferences (`src/lib/types.ts`)

| Preference | Type | Description | Status |
|------------|------|-------------|--------|
| `browser` | boolean | Browser Notification API | Working |
| `emailRsvp` | boolean | Email on RSVP | Not connected (no email service) |
| `emailViews` | boolean | Email on views | Not connected (no email service) |
| `emailProduct` | boolean | Product updates | Not connected (no email service) |

### Settings Page (`src/pages/Settings.tsx`)

- Notification preferences UI with browser toggle and email toggles.
- Browser notifications use real Notification API.
- Email preferences stored in profile, delivered when email service connected.

### In-App Notification Center (`src/components/NotificationCenter.tsx`)

| Feature | Status | Implementation |
|---------|--------|----------------|
| Notification list | ✅ Implemented | Array of `AppNotification` objects |
| Read/unread states | ✅ Implemented | `read` boolean on each notification |
| Timestamps | ✅ Implemented | `createdAt` ISO string, displayed via `relativeTime()` |
| Relevant navigation links | ✅ Implemented | `link` property with React Router Link |
| Empty state | ✅ Implemented | "No notifications" message |
| Loading state | ✅ Implemented | Spinner with "Loading..." |
| Error state | ✅ Implemented | Error message display |
| Filter by type | ✅ Implemented | All, RSVP, Published filters |
| Mark all as read | ✅ Implemented | `markAllAsRead()` |
| Remove notification | ✅ Implemented | `removeNotification()` |
| Unread badge | ✅ Implemented | Count badge on trigger button |

### Notification Service (`src/lib/notifications.ts`)

| Function | Purpose |
|----------|---------|
| `createNotification()` | Create a new notification |
| `filterByType()` | Filter by notification type |
| `getUnreadCount()` | Count unread notifications |
| `markAsRead()` | Mark single as read |
| `markAllAsRead()` | Mark all as read |
| `removeNotification()` | Remove a notification |
| `trimNotifications()` | Trim to max 50 |
| `isDuplicate()` | Prevent duplicate notifications |

## Notification Types

| Type | Event | Priority | Status |
|------|-------|----------|--------|
| `invitation-saved` | Invitation saved | Low | ✅ Supported |
| `invitation-published` | Invitation published | Normal | ✅ Supported |
| `rsvp-received` | New RSVP submitted | Normal | ✅ Supported |
| `account-activity` | Important account activity | High | ✅ Supported |
| `system-announcement` | System-wide announcement | High | ✅ Supported |

### Notification Rules

- Only create notifications for events that actually occur.
- Do not create notifications for events that do not exist (e.g., no subscription events since no payment provider).
- Duplicate prevention: same type + same invitation within 5 seconds is suppressed.
- Maximum 50 notifications kept in memory.

## Real-Time Updates

### Supabase Realtime

- **Status**: Not currently used.
- **Evaluation**: Supabase supports Realtime for database changes.
- **Recommendation**: Could be used for RSVP notifications if needed.
- **Current approach**: Polling not used; notifications are in-memory only.

### Connection Interruption Handling

- In-app notifications are stored in React state (memory).
- No persistent storage; notifications are lost on page refresh.
- For persistent notifications, a database table would be needed.

## Email Architecture

### Current Status

- **Email service**: NOT configured.
- **Email preferences**: Stored in user profile (`NotificationPreferences`).
- **Delivery**: Not implemented. Preferences are saved but not delivered.

### Where Supported (Future)

| Email Type | Preference | Trigger | Status |
|------------|-----------|---------|--------|
| RSVP notification | `emailRsvp` | New RSVP submitted | Not connected |
| View notification | `emailViews` | Invitation viewed | Not connected |
| Product updates | `emailProduct` | System announcements | Not connected |

### Do Not Pretend

- Do not claim emails are sent without a configured provider.
- Do not fabricate email delivery confirmations.
- Email preferences are stored but delivery requires an email service (Resend, SendGrid, etc.).

## User Controls

### Notification Preferences (Settings Page)

| Control | Description | Status |
|---------|-------------|--------|
| Browser notifications | Toggle Notification API | ✅ Working |
| Email on RSVP | Toggle email preference | ✅ Stored (delivery not connected) |
| Email on views | Toggle email preference | ✅ Stored (delivery not connected) |
| Email product updates | Toggle email preference | ✅ Stored (delivery not connected) |

### Privacy

- Users control their own notification preferences.
- No notifications sent without user consent.
- Browser notifications require explicit permission.
- Email preferences default to off.

## Security

### Notification Ownership

- In-app notifications are stored in React state (memory only).
- No database table for notifications; no cross-user exposure.
- When database persistence is added, RLS must enforce ownership.

### Link Validation

- Notification links are internal routes (React Router).
- Links are validated before navigation.
- No external links in notifications.

### Browser Notification Security

- Uses browser's native Notification API.
- Requires user permission.
- No sensitive data in notification body.

## Testing

### Verification Checklist

- [ ] Notification list renders correctly.
- [ ] Read/unread states work.
- [ ] Timestamps display correctly.
- [ ] Navigation links work.
- [ ] Empty state shows when no notifications.
- [ ] Loading state shows during async operations.
- [ ] Error state shows when operation fails.
- [ ] Unread badge shows correct count.
- [ ] Mark all as read works.
- [ ] Remove notification works.
- [ ] Filter by type works.
- [ ] Duplicate prevention works (5-second window).
- [ ] Max 50 notifications enforced.
- [ ] Browser notifications work (with permission).
- [ ] Email preferences stored correctly.
- [ ] No cross-user notification exposure.

### Test Cases

1. **No notifications**: Empty state shown.
2. **Single notification**: Shows in list, unread badge shows 1.
3. **Mark as read**: Unread badge decreases, item loses unread styling.
4. **Mark all as read**: All items lose unread styling, badge shows 0.
5. **Remove notification**: Item removed from list.
6. **Filter**: Only matching type shown.
7. **Duplicate**: Same type + invitation within 5s is suppressed.
8. **Max capacity**: 51st notification trims oldest.

## Related Skills

- `user-dashboard`: Dashboard where notifications are shown.
- `admin-dashboard`: Admin notification management.
- `security-authentication`: Notification security.
- `supabase-backend-security`: Backend security for notification data.
- `responsive-quality-assurance`: Notification center responsive design.
- `production-product-qa`: Notification verification gate.
- `production-release-engineering`: Email service integration.

## Important Notes

- **No email service is connected.** Email preferences are stored but not delivered.
- **No Supabase Realtime is used.** Notifications are in-memory only.
- **Do not pretend emails are sent.** Only browser notifications and in-app notifications work.
- **Do not create notifications for events that do not exist.** Only 5 supported types.
- **Do not claim real-time updates work.** Notifications are not persisted or pushed.

## Release Checklist

- [ ] In-app notification center renders correctly.
- [ ] Browser notifications work with permission.
- [ ] Email preferences stored correctly.
- [ ] Read/unread states work.
- [ ] Timestamps display correctly.
- [ ] Navigation links work.
- [ ] Empty, loading, error states verified.
- [ ] Duplicate prevention verified.
- [ ] Max capacity enforced.
- [ ] No cross-user notification exposure.
- [ ] Email service documented as not connected.
- [ ] Real-time documented as not implemented.