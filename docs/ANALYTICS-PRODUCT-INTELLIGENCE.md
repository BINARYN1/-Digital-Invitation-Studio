# Analytics & Product Intelligence System

Date: 2026-12-21
Project: Digital Invitation Studio

## 1. Analytics Audit

### Existing Analytics Infrastructure

The project already has a comprehensive analytics system:

#### Admin Analytics (`src/lib/admin.ts`)

| Function | Purpose | Data Source |
|----------|---------|-------------|
| `fetchOverview(range)` | Total counts, daily activity, template usage | `admin_overview` RPC |
| `fetchActivity(range)` | Daily activity breakdown | `admin_daily_activity` RPC |
| `fetchInvitationAnalytics(id, range)` | Per-invitation analytics | `admin_invitation_analytics` RPC |
| `fetchUsers(range)` | User list with invitation counts | `admin_users` RPC |
| `fetchInvitations(range)` | Invitation list with analytics | `admin_invitations` RPC |
| `fetchRsvpFeed(range)` | RSVP feed | `admin_rsvp_feed` RPC |

#### User-Facing Analytics (`src/components/analytics/ViewsPanel.tsx`)

| Metric | Source | Description |
|--------|--------|-------------|
| Total views | `ViewRecord[]` from StudioContext | Count of all views |
| Unique visitors | `viewer_key` or guest ID | One random session id per browser |
| Repeat visitors | Visitor frequency | Visitors with >1 view |
| Today's views | Day-bucketed data | Views on current day |
| Device breakdown | `view.device` | Mobile, tablet, desktop |
| RSVP conversion | `rsvps` array | Attending / unique visitors |
| Recent visits | Sorted by date | Last 6 visits with device/name |
| Top openers | Guest-based views | Top 5 guests by view count |

#### Database Tables

| Table | Purpose | Privacy |
|-------|---------|---------|
| `invitation_views` | View records | Stores `viewer_key` (random session id), no IP addresses |
| `invitations` | Invitation metadata | Owner-only access via RLS |
| `rsvps` | RSVP responses | Owner-only access via RLS |
| `profiles` | User profiles | Role-based access (admin only) |

### Duplicate Tracking Check

No duplicate tracking systems found. All analytics use the same `invitation_views` table and `ViewRecord` type.

## 2. Important Metrics

### Tracked Events

| Event | Tracked | Location | Notes |
|-------|---------|----------|-------|
| Invitation creation | ✅ | `createInvitation()` | Stored in `invitations` table |
| Template selection | ✅ | `startWith()` | Stored in `invitation.templateId` |
| Invitation publication | ✅ | `publish()` | Sets `status='published'`, `publishedAt` |
| Invitation link sharing | ✅ | `copyText()`, `shareNative()` | UI action, not stored |
| Invitation visits | ✅ | `recordView()` | Stored in `invitation_views` |
| RSVP submissions | ✅ | RSVP form | Stored in `rsvps` table |
| Template popularity | ✅ | `admin_overview` RPC | Count of invitations per template |
| User activity | ✅ | `admin_daily_activity` RPC | Daily new users, invitations, views, RSVPs |

### Only Necessary Data Collected

- View timestamp (for time-based analytics)
- Device type (mobile/tablet/desktop)
- Guest link ID (for personal link tracking)
- Random session ID (for unique visitor count)

### Data NOT Collected

- IP addresses
- Cross-site identifiers
- Location data
- Browser fingerprints
- Payment information
- Personal information beyond email

## 3. Admin Analytics Dashboard

### Overview Tab
- Total users, admins, suspended
- Total invitations, published, drafts
- Total guests, templates, categories
- Total views, unique views, RSVPs, attending
- New invitations (last N days)
- New published (last N days)

### Analytics Tab
- Daily activity chart (views, RSVPs, new invitations)
- Template usage table (invitations, published per template)
- Top templates by usage

### Per-Invitation Analytics
- Views, unique views, RSVPs
- Device breakdown
- Recent visits
- Guest-based views (personal links)
- RSVP conversion rate

### Time Ranges
- 7 days, 30 days, 90 days (admin only)

## 4. User-Facing Analytics

### ViewsPanel (Guests Page)
- Shows invitation view statistics to the invitation owner.
- Time range selector (7, 14, 30 days).
- Total views, unique visitors, repeat visitors, today's views.
- Device breakdown (mobile, tablet, desktop).
- RSVP conversion rate.
- Recent visits list.
- Top guests by view count.
- Loading, error, and empty states.

### Authorization
- Users can only see analytics for their own invitations.
- RLS on `invitation_views` table: owner-only access.
- Admin can see all invitations' analytics via `admin_overview` RPC with admin guard.

## 5. Visualization

### Charts Used
- **Bar chart**: Daily views (CSS-based, no heavy library).
- **Device breakdown**: Horizontal bars with percentages.
- **Stats grid**: Key metrics in cards.
- **Recent visits list**: Timeline of last 6 visits.
- **Top openers list**: Ranked list of guests by view count.

### Chart Performance
- Charts use CSS-based rendering (no heavy charting library).
- Data is memoized with `useMemo`.
- Time range changes recompute from cached data.

## 6. Privacy

### Data Minimization
- Only necessary data is collected (view timestamp, device type, guest link ID).
- No IP addresses, no location, no fingerprints.
- `viewer_key` is a random session ID, not tied to user identity.

### Access Control
- Users see only their own invitation analytics.
- Admin sees all analytics (admin role required).
- RLS policies enforce ownership at database level.

### Retention
- View records are retained indefinitely (no automatic deletion).
- Users can delete their invitations (cascades to views).
- Admin can archive templates (preserves data).

### Documentation
- Privacy policy should document what analytics data is collected.
- Users should be informed that views are tracked.
- GDPR/privacy compliance should be reviewed before production.

## 7. Performance

### Async Processing
- Views are recorded asynchronously (fire-and-forget).
- Server reads use `loading` state to show loading indicator.
- Data is cached locally in StudioContext.

### Response Capping
- Server returns max 500 view records per invitation.
- `viewsCapped` flag indicates when cap was reached.
- UI shows "last 500 visits shown" message.

### Chart Performance
- Charts use CSS-based rendering (no heavy charting library).
- Data is memoized with `useMemo`.
- Time range changes recompute from cached data.

## 8. Testing

### Verification Checklist
- [ ] Metrics correspond to actual database records.
- [ ] Unique visitor count uses `viewer_key`, not IP.
- [ ] RSVP conversion rate is accurate.
- [ ] Time range filtering works correctly.
- [ ] Device breakdown is accurate.
- [ ] Empty state shows when no views.
- [ ] Loading state shows during server read.
- [ ] Error state shows when server read fails.
- [ ] Capped state shows when 500+ views.
- [ ] Authorization: users see only own data.
- [ ] Authorization: admin sees all data.
- [ ] Performance: charts render without lag.
- [ ] Performance: async operations don't block UI.

### Test Cases
1. **No views**: Empty state shown, no chart rendered.
2. **Single view**: Total=1, Unique=1, Today=1.
3. **Multiple views from same visitor**: Total=3, Unique=1.
4. **Multiple visitors**: Total=5, Unique=3.
5. **RSVP conversion**: 3 attending / 5 unique = 60%.
6. **Device breakdown**: Mobile=2, Tablet=1, Desktop=2.
7. **Time range**: 7-day filter shows only last 7 days.
8. **Capped**: 500+ views shows "last 500 shown".

## 9. Related Skills

- `admin-dashboard`: Admin analytics dashboard.
- `user-dashboard`: User-facing analytics in Guests page.
- `supabase-backend-security`: Backend security for analytics data.
- `supabase-data-security`: Data model security.
- `responsive-quality-assurance`: Analytics charts responsive design.
- `production-product-qa`: Analytics verification gate.
- `production-release-engineering`: Analytics performance.

## 10. Important Notes

- **Do not use fake numbers.** All metrics come from real database records.
- **Do not collect unnecessary personal information.** Only viewer_key, device type, and timestamp.
- **Do not expose one user's analytics to another.** RLS enforces ownership.
- **Do not slow down public invitation pages.** Views are recorded asynchronously.
- **Do not claim analytics features work** unless verified with real data.

## 11. Release Checklist

- [ ] Admin analytics dashboard shows real data.
- [ ] User-facing ViewsPanel shows real data.
- [ ] All metrics correspond to database records.
- [ ] Authorization verified (users see only own data).
- [ ] Privacy documented (no IP, no fingerprints).
- [ ] Performance verified (async, capped, memoized).
- [ ] Empty, loading, error states verified.
- [ ] Time ranges work correctly.
- [ ] Device breakdown is accurate.
- [ ] RSVP conversion is accurate.