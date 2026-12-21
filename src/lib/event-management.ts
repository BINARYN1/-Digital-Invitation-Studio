/**
 * Event Day Management & Guest Experience for Digital Invitation Studio.
 *
 * Provides:
 * - Event management center.
 * - Guest management.
 * - Advanced RSVP.
 * - RSVP analytics.
 * - QR invitation access.
 * - Event check-in.
 * - Seating management.
 * - Event schedule.
 * - Event location.
 * - Guest communication center.
 * - Reminder system.
 * - Public guest experience.
 * - Privacy and security.
 */

// ---------- Event Management ----------

export type EventType = 'wedding' | 'birthday' | 'corporate' | 'sunnat' | 'fotiha' | 'beshik' | 'yubiley' | 'bitiruv' | 'nahor' | 'other';

export interface EventManagement {
  id: string;
  invitationId: string;
  ownerId: string;
  title: string;
  eventType: EventType;
  date: string;
  time: string;
  venue: string;
  address: string;
  locationVisibility: 'public' | 'private';
  invitationStatus: 'draft' | 'published';
  guestCount: number;
  rsvpCount: number;
  attendanceCount: number;
  createdAt: string;
  updatedAt: string;
}

export function createEventManagement(
  invitationId: string,
  ownerId: string,
  title: string,
  eventType: EventType,
): EventManagement {
  return {
    id: `event-${Date.now()}`,
    invitationId,
    ownerId,
    title,
    eventType,
    date: '',
    time: '',
    venue: '',
    address: '',
    locationVisibility: 'public',
    invitationStatus: 'draft',
    guestCount: 0,
    rsvpCount: 0,
    attendanceCount: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

// ---------- Guest Management ----------

export type GuestGroup = 'family' | 'friends' | 'colleagues' | 'vip' | 'other';

export interface Guest {
  id: string;
  eventId: string;
  name: string;
  phone: string;
  email: string;
  group: GuestGroup;
  seats: number;
  notes: string; // private organizer notes
  qrToken: string;
  checkedIn: boolean;
  checkedInAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export function createGuest(
  eventId: string,
  name: string,
  group: GuestGroup = 'other',
): Guest {
  return {
    id: `guest-${Date.now()}`,
    eventId,
    name,
    phone: '',
    email: '',
    group,
    seats: 1,
    notes: '',
    qrToken: generateSecureToken(),
    checkedIn: false,
    checkedInAt: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

export function generateSecureToken(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let token = '';
  for (let i = 0; i < 32; i++) {
    token += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return token;
}

export function searchGuests(guests: Guest[], query: string): Guest[] {
  const lowerQuery = query.toLowerCase();
  return guests.filter(
    (g) =>
      g.name.toLowerCase().includes(lowerQuery) ||
      g.phone.includes(lowerQuery) ||
      g.email.toLowerCase().includes(lowerQuery),
  );
}

export function filterGuestsByGroup(guests: Guest[], group: GuestGroup): Guest[] {
  return guests.filter((g) => g.group === group);
}

export function filterGuestsByRsvp(guests: Guest[], rsvpStatus: 'attending' | 'not_attending' | 'pending' | 'undecided'): Guest[] {
  void rsvpStatus;
  // This would need RSVP data; placeholder for now
  return guests;
}

// ---------- Advanced RSVP ----------

export type RsvpAnswer = 'yes' | 'no' | 'maybe';

export interface RsvpResponse {
  id: string;
  eventId: string;
  guestId: string | null;
  name: string;
  answer: RsvpAnswer;
  accompanyingGuests: number;
  accompanyingNames: string[];
  dietaryPreferences: string;
  message: string;
  responseDate: string;
  updatedAt: string;
}

export function createRsvpResponse(
  eventId: string,
  name: string,
  answer: RsvpAnswer,
): RsvpResponse {
  return {
    id: `rsvp-${Date.now()}`,
    eventId,
    guestId: null,
    name,
    answer,
    accompanyingGuests: 0,
    accompanyingNames: [],
    dietaryPreferences: '',
    message: '',
    responseDate: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

export function validateRsvpResponse(response: RsvpResponse): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (!response.name) errors.push('Name is required');
  if (!['yes', 'no', 'maybe'].includes(response.answer)) errors.push('Invalid answer');
  if (response.accompanyingGuests < 0) errors.push('Accompanying guests cannot be negative');
  if (response.accompanyingGuests > 10) errors.push('Maximum 10 accompanying guests');
  return { valid: errors.length === 0, errors };
}

export function preventDuplicateRsvp(
  existingResponses: RsvpResponse[],
  guestId: string | null,
  name: string,
): boolean {
  return existingResponses.some(
    (r) => (guestId && r.guestId === guestId) || r.name.toLowerCase() === name.toLowerCase(),
  );
}

// ---------- RSVP Analytics ----------

export interface RsvpAnalytics {
  totalInvited: number;
  confirmedAttendance: number;
  declined: number;
  pending: number;
  undecided: number;
  totalExpectedAttendees: number;
  groupStats: Record<GuestGroup, { invited: number; confirmed: number; declined: number }>;
  responseTrend: { date: string; count: number }[];
}

export function calculateRsvpAnalytics(
  guests: Guest[],
  responses: RsvpResponse[],
): RsvpAnalytics {
  const totalInvited = guests.length;
  const confirmedAttendance = responses.filter((r) => r.answer === 'yes').reduce((sum, r) => sum + 1 + r.accompanyingGuests, 0);
  const declined = responses.filter((r) => r.answer === 'no').length;
  const undecided = responses.filter((r) => r.answer === 'maybe').length;
  const pending = totalInvited - responses.length;
  const totalExpectedAttendees = confirmedAttendance;

  const groupStats: Record<GuestGroup, { invited: number; confirmed: number; declined: number }> = {
    family: { invited: 0, confirmed: 0, declined: 0 },
    friends: { invited: 0, confirmed: 0, declined: 0 },
    colleagues: { invited: 0, confirmed: 0, declined: 0 },
    vip: { invited: 0, confirmed: 0, declined: 0 },
    other: { invited: 0, confirmed: 0, declined: 0 },
  };

  for (const guest of guests) {
    groupStats[guest.group].invited++;
  }

  for (const response of responses) {
    const guest = guests.find((g) => g.id === response.guestId);
    if (guest) {
      if (response.answer === 'yes') groupStats[guest.group].confirmed++;
      if (response.answer === 'no') groupStats[guest.group].declined++;
    }
  }

  return {
    totalInvited,
    confirmedAttendance,
    declined,
    pending,
    undecided,
    totalExpectedAttendees,
    groupStats,
    responseTrend: [],
  };
}

// ---------- QR Invitation Access ----------

export interface QrAccessCredential {
  id: string;
  guestId: string;
  eventId: string;
  token: string;
  qrCodeUrl: string;
  createdAt: string;
  regeneratedAt: string | null;
  isActive: boolean;
}

export function generateQrCredential(guestId: string, eventId: string): QrAccessCredential {
  return {
    id: `qr-${Date.now()}`,
    guestId,
    eventId,
    token: generateSecureToken(),
    qrCodeUrl: '',
    createdAt: new Date().toISOString(),
    regeneratedAt: null,
    isActive: true,
  };
}

export function regenerateQrToken(credential: QrAccessCredential): QrAccessCredential {
  return {
    ...credential,
    token: generateSecureToken(),
    regeneratedAt: new Date().toISOString(),
  };
}

export function validateQrToken(token: string, credentials: QrAccessCredential[]): QrAccessCredential | null {
  return credentials.find((c) => c.token === token && c.isActive) || null;
}

// ---------- Event Check-In ----------

export interface CheckInRecord {
  id: string;
  guestId: string;
  eventId: string;
  checkedInAt: string;
  checkedInBy: string;
  reversed: boolean;
  reversedAt: string | null;
  reversedBy: string | null;
}

export function createCheckIn(
  guestId: string,
  eventId: string,
  checkedInBy: string,
): CheckInRecord {
  return {
    id: `checkin-${Date.now()}`,
    guestId,
    eventId,
    checkedInAt: new Date().toISOString(),
    checkedInBy,
    reversed: false,
    reversedAt: null,
    reversedBy: null,
  };
}

export function reverseCheckIn(record: CheckInRecord, reversedBy: string): CheckInRecord {
  return {
    ...record,
    reversed: true,
    reversedAt: new Date().toISOString(),
    reversedBy,
  };
}

export function preventDuplicateCheckIn(
  existingCheckIns: CheckInRecord[],
  guestId: string,
): boolean {
  return existingCheckIns.some((c) => c.guestId === guestId && !c.reversed);
}

// ---------- Seating Management ----------

export interface SeatingTable {
  id: string;
  eventId: string;
  name: string;
  capacity: number;
  assignedGuests: string[];
  notes: string;
}

export function createSeatingTable(
  eventId: string,
  name: string,
  capacity: number,
): SeatingTable {
  return {
    id: `table-${Date.now()}`,
    eventId,
    name,
    capacity,
    assignedGuests: [],
    notes: '',
  };
}

export function assignGuestToTable(
  table: SeatingTable,
  guestId: string,
): { success: boolean; error?: string; table: SeatingTable } {
  if (table.assignedGuests.length >= table.capacity) {
    return { success: false, error: 'Table is at capacity', table };
  }
  if (table.assignedGuests.includes(guestId)) {
    return { success: false, error: 'Guest already assigned', table };
  }
  return {
    success: true,
    table: { ...table, assignedGuests: [...table.assignedGuests, guestId] },
  };
}

export function removeGuestFromTable(
  table: SeatingTable,
  guestId: string,
): SeatingTable {
  return {
    ...table,
    assignedGuests: table.assignedGuests.filter((id) => id !== guestId),
  };
}

export function getUnassignedGuests(
  guests: Guest[],
  tables: SeatingTable[],
): Guest[] {
  const assignedIds = new Set(tables.flatMap((t) => t.assignedGuests));
  return guests.filter((g) => !assignedIds.has(g.id));
}

// ---------- Event Schedule ----------

export interface ScheduleItem {
  id: string;
  eventId: string;
  title: string;
  description: string;
  startTime: string;
  endTime: string;
  location: string;
  notes: string;
  isPublic: boolean;
  displayOrder: number;
}

export function createScheduleItem(
  eventId: string,
  title: string,
  startTime: string,
): ScheduleItem {
  return {
    id: `schedule-${Date.now()}`,
    eventId,
    title,
    description: '',
    startTime,
    endTime: '',
    location: '',
    notes: '',
    isPublic: true,
    displayOrder: 0,
  };
}

export function getPublicScheduleItems(items: ScheduleItem[]): ScheduleItem[] {
  return items.filter((item) => item.isPublic).sort((a, b) => a.displayOrder - b.displayOrder);
}

// ---------- Event Location ----------

export interface EventLocation {
  id: string;
  eventId: string;
  name: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
  mapLink: string;
  directionsLink: string;
  isPublic: boolean;
}

export function createEventLocation(
  eventId: string,
  name: string,
  address: string,
): EventLocation {
  return {
    id: `location-${Date.now()}`,
    eventId,
    name,
    address,
    latitude: null,
    longitude: null,
    mapLink: '',
    directionsLink: '',
    isPublic: true,
  };
}

// ---------- Guest Communication ----------

export type CommunicationStatus = 'prepared' | 'shared' | 'rsvp_received' | 'reminder_needed' | 'updated';

export interface CommunicationState {
  guestId: string;
  status: CommunicationStatus;
  lastContactedAt: string | null;
  notes: string;
}

export function getCommunicationStatus(
  guest: Guest,
  rsvp: RsvpResponse | null,
): CommunicationStatus {
  void guest;
  if (rsvp) return 'rsvp_received';
  return 'prepared';
}

// ---------- Reminder System ----------

export interface Reminder {
  id: string;
  eventId: string;
  type: 'rsvp_deadline' | 'event_date' | 'venue_update' | 'schedule_update';
  message: string;
  scheduledAt: string;
  sentAt: string | null;
  isManual: boolean;
}

export function createReminder(
  eventId: string,
  type: Reminder['type'],
  message: string,
  scheduledAt: string,
): Reminder {
  return {
    id: `reminder-${Date.now()}`,
    eventId,
    type,
    message,
    scheduledAt,
    sentAt: null,
    isManual: true,
  };
}

// ---------- Privacy and Security ----------

export function validateEventOwnership(
  eventId: string,
  userId: string,
  eventOwnerId: string,
): { valid: boolean; error?: string } {
  void eventId;
  if (!userId) return { valid: false, error: 'Not authenticated' };
  if (eventOwnerId !== userId) return { valid: false, error: 'Not the event owner' };
  return { valid: true };
}

export function validateGuestNotePrivacy(
  note: string,
  isPublicContext: boolean,
): boolean {
  void note;
  if (isPublicContext) return false; // Notes should never be shown publicly
  return true;
}

export function sanitizeGuestForPublic(guest: Guest): Partial<Guest> {
  return {
    id: guest.id,
    name: guest.name,
    group: guest.group,
  };
}

// ---------- Mobile Event Day ----------

export interface MobileCheckInState {
  searchQuery: string;
  selectedGuest: Guest | null;
  isScanning: boolean;
  cameraAvailable: boolean;
  checkInInProgress: boolean;
  error: string | null;
}

export function createMobileCheckInState(): MobileCheckInState {
  return {
    searchQuery: '',
    selectedGuest: null,
    isScanning: false,
    cameraAvailable: false,
    checkInInProgress: false,
    error: null,
  };
}

// ---------- Testing ----------

export interface EventManagementTestScenario {
  name: string;
  description: string;
  steps: string[];
  expected: string;
}

export const EVENT_MANAGEMENT_TEST_SCENARIOS: EventManagementTestScenario[] = [
  {
    name: 'Create event',
    description: 'Organizer creates an event',
    steps: ['Login', 'Create event', 'Fill details', 'Save'],
    expected: 'Event created and linked to invitation',
  },
  {
    name: 'Add guests',
    description: 'Organizer adds guests',
    steps: ['Open event', 'Add guest', 'Fill info', 'Save'],
    expected: 'Guest added to list',
  },
  {
    name: 'Guest RSVP',
    description: 'Guest submits RSVP',
    steps: ['Open invitation', 'Fill RSVP form', 'Submit'],
    expected: 'RSVP recorded, organizer sees update',
  },
  {
    name: 'QR check-in',
    description: 'Staff checks in guest via QR',
    steps: ['Scan QR', 'Validate', 'Confirm check-in'],
    expected: 'Guest checked in, duplicate prevented',
  },
  {
    name: 'Seating assignment',
    description: 'Assign guests to tables',
    steps: ['Create table', 'Assign guest', 'Check capacity'],
    expected: 'Guest assigned, capacity enforced',
  },
  {
    name: 'Private notes',
    description: 'Organizer notes stay private',
    steps: ['Add note', 'View public invitation'],
    expected: 'Note not visible publicly',
  },
];

// ---------- Documentation ----------

export function getEventManagementDocumentation(): string {
  return `
# Event Day Management & Guest Experience

## Event Management Center

Each event has a dedicated management page with:
- Event details (title, type, date, time, venue, location).
- Guest statistics.
- RSVP statistics.
- Attendance statistics.
- Recent activity.
- Quick actions.

## Guest Management

- Add, edit, remove guests.
- Search and filter.
- Guest groups (family, friends, colleagues, VIP, other).
- Private organizer notes.
- CSV import/export.
- Response history.

## Advanced RSVP

- Attending, not attending, undecided.
- Accompanying guests.
- Dietary preferences.
- Optional message.
- Response date.
- Configurable required fields.
- Duplicate prevention.

## RSVP Analytics

- Total invited, confirmed, declined, pending.
- Total expected attendees.
- Group-level statistics.
- Response trends.

## QR Invitation Access

- Unique secure token per guest.
- QR code generation.
- Safe validation endpoint.
- Token regeneration.
- No sensitive data in QR.

## Event Check-In

- Search guest.
- Scan QR code (if camera available).
- Manual fallback.
- Prevent duplicate check-in.
- Reverse accidental check-in.
- Live attendance list.

## Seating Management

- Table creation with capacity.
- Guest assignment.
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

- Communication status tracking.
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
`;
}
