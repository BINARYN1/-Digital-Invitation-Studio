# Notification & Communication Center

Date: 2026-12-21
Project: Digital Invitation Studio

## 1. Notification Architecture

### Existing Infrastructure

| Component | Location | Status |
|-----------|----------|--------|
| Notification preferences | `src/lib/types.ts` (`NotificationPreferences`) | ✅ Implemented |
| Settings page UI | `src/pages/Settings.tsx` | ✅ Implemented |
| Browser notifications | `Notification API` | ✅ Working |
| Email preferences | Stored in profile | ✅ Stored (delivery not connected) |
| In-app notification center | `src/components/NotificationCenter.tsx` | ✅ Implemented |
| Notification service | `src/lib/notifications.ts` | ✅ Implemented |

### Notification Logic Separation

- **Service layer**: `src/lib/notifications.ts` — pure functions, no UI dependencies.
- **Component layer**: `src/components/NotificationCenter.tsx` — UI only.
- **Preferences**: `src/lib/types.ts` + `src/lib/account.ts` — stored in profile.

### Channels

| Channel | Status | Notes |
|---------|--------|-------|
| In-app | ✅ Working | React state, lost on refresh |
| Browser (Notification API) | ✅ Working | Requires user permission |
| Email | ❌ Not connected | Preferences stored, delivery not implemented |
| Push (mobile) | ❌ Not implemented | Not in scope |
| SMS | ❌ Not implemented | Not in scope |

## 2. Notification Types

| Type | Event | Priority | When Created |
|------|-------|----------|--------------|
| `invitation-saved` | Invitation saved | Low | After successful save |
| `invitation-published` | Invitation published | Normal | After successful publish |
| `rsvp-received` | New RSVP submitted | Normal | When RSVP is recorded |
| `account-activity` | Important account activity | High | On security-sensitive actions |
| `system-announcement` | System-wide announcement | High | Admin-initiated |

### Notification Rules

- Only create notifications for events that actually occur.
- Do not create notifications for events that do not exist.
- Duplicate prevention: same type + same invitation within 5 seconds is suppressed.
- Maximum 50 notifications kept in memory.

## 3. In-App Notification Center

### Features

| Feature | Status | Implementation |
|---------|--------|----------------|
| Notification list | ✅ | Array of `AppNotification` objects |
| Read/unread states | ✅ | `read` boolean on each notification |
| Timestamps | ✅ | `createdAt` ISO string, `relativeTime()` display |
| Relevant navigation links | ✅ | `link` property with React Router Link |
| Empty state | ✅ | "No notifications" message |
| Loading state | ✅ | Spinner with "Loading..." |
| Error state | ✅ | Error message display |
| Filter by type | ✅ | All, RSVP, Published filters |
| Mark all as read | ✅ | `markAllAsRead()` |
| Remove notification | ✅ | `removeNotification()` |
| Unread badge | ✅ | Count badge on trigger button |

### Component Location

- `src/components/NotificationCenter.tsx`
- Styles: `src/styles/notifications.css`

## 4. Real-Time Updates

### Supabase Realtime

- **Status**: Not currently used.
- **Evaluation**: Supabase supports Realtime for database changes.
- **Recommendation**: Could be used for RSVP notifications if needed.
- **Current approach**: No polling; notifications are in-memory only.

### Connection Interruption Handling

- In-app notifications are stored in React state (memory).
- No persistent storage; notifications are lost on page refresh.
- For persistent notifications, a database table would be needed.

## 5. Email Architecture

### Current Status

- **Email service**: NOT configured.
- **Email preferences**: Stored in user profile (`NotificationPreferences`).
- **Delivery**: Not implemented. Preferences are saved but not delivered.

### Future Integration

| Email Type | Preference | Trigger | Status |
|------------|-----------|---------|--------|
| RSVP notification | `emailRsvp` | New RSVP submitted | Not connected |
| View notification | `emailViews` | Invitation viewed | Not connected |
| Product updates | `emailProduct` | System announcements | Not connected |

### Do Not Pretend

- Do not claim emails are sent without a configured provider.
- Do not fabricate email delivery confirmations.
- Email preferences are stored but delivery requires an email service.

## 6. User Controls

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

## 7. Security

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

## 8. Testing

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

## 9. Related Skills

- `user-dashboard`: Dashboard where notifications are shown.
- `admin-dashboard`: Admin notification management.
- `security-authentication`: Notification security.
- `supabase-backend-security`: Backend security for notification data.
- `responsive-quality-assurance`: Notification center responsive design.
- `production-product-qa`: Notification verification gate.
- `production-release-engineering`: Email service integration.

## 10. Important Notes

- **No email service is connected.** Email preferences are stored but not delivered.
- **No Supabase Realtime is used.** Notifications are in-memory only.
- **Do not pretend emails are sent.** Only browser notifications and in-app notifications work.
- **Do not create notifications for events that do not exist.** Only 5 supported types.
- **Do not claim real-time updates work.** Notifications are not persisted or pushed.

## 11. Release Checklist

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