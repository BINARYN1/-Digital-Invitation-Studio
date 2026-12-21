import type { EventVenue, Invitation } from './types';
import { safeUrl } from './safeUrl';

/** Builds a safe Google Maps link for one venue, preferring coordinates. */
export function venueMapUrl(venue: EventVenue): string {
  if (venue.mapUrl && safeUrl(venue.mapUrl, 'link')) return safeUrl(venue.mapUrl, 'link') as string;
  if (typeof venue.lat === 'number' && typeof venue.lng === 'number') {
    return `https://www.google.com/maps/search/?api=1&query=${venue.lat},${venue.lng}`;
  }
  const query = [venue.name, venue.address].filter(Boolean).join(' ').trim();
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export function venueDirectionsUrl(venue: EventVenue): string {
  if (typeof venue.lat === 'number' && typeof venue.lng === 'number') {
    return `https://www.google.com/maps/dir/?api=1&destination=${venue.lat},${venue.lng}`;
  }
  const query = [venue.name, venue.address].filter(Boolean).join(' ').trim();
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(query)}`;
}

export function allVenues(invitation: Invitation): EventVenue[] {
  const venues = invitation.content.venues ?? [];
  if (venues.length > 0) return venues;
  return [
    {
      id: 'primary',
      name: invitation.content.venue,
      address: invitation.content.address,
    },
  ];
}

export function primaryVenue(invitation: Invitation): EventVenue {
  return allVenues(invitation)[0];
}

/** Single event start as a Date, or null when the date is invalid. */
export function eventStart(invitation: Invitation): Date | null {
  const { dateISO, timeText } = invitation.content;
  if (!dateISO) return null;
  const time = /^\\d{1,2}:\\d{2}$/.test(timeText) ? timeText : '00:00';
  const date = new Date(`${dateISO}T${time}:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

function icsDate(date: Date): string {
  return (
    date.getUTCFullYear().toString() +
    pad(date.getUTCMonth() + 1) +
    pad(date.getUTCDate()) +
    'T' +
    pad(date.getUTCHours()) +
    pad(date.getUTCMinutes()) +
    pad(date.getUTCSeconds()) +
    'Z'
  );
}

/** Google Calendar "add event" URL for the whole invitation. */
export function googleCalendarUrl(invitation: Invitation): string | null {
  const start = eventStart(invitation);
  if (!start) return null;
  const end = new Date(start.getTime() + 3 * 60 * 60 * 1000);
  const venue = primaryVenue(invitation);
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: invitation.content.eventTitle || invitation.title,
    dates: `${icsDate(start)}/${icsDate(end)}`,
    details: invitation.content.message || '',
    location: [venue.name, venue.address].filter(Boolean).join(', '),
    ctz: invitation.content.timeZone || 'Asia/Tashkent',
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

/** ICS file body for download. */
export function buildIcs(invitation: Invitation): string | null {
  const start = eventStart(invitation);
  if (!start) return null;
  const end = new Date(start.getTime() + 3 * 60 * 60 * 1000);
  const venue = primaryVenue(invitation);
  const uid = `${invitation.id}@taklifnoma`;
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Taklifnoma Studio//Event//UZ',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${icsDate(new Date())}`,
    `DTSTART:${icsDate(start)}`,
    `DTEND:${icsDate(end)}`,
    `SUMMARY:${escapeIcs(invitation.content.eventTitle || invitation.title)}`,
    `DESCRIPTION:${escapeIcs(invitation.content.message || '')}`,
    `LOCATION:${escapeIcs([venue.name, venue.address].filter(Boolean).join(', '))}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return lines.join('\\r\\n');
}

function escapeIcs(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\\n/g, '\\n');
}

export function downloadIcs(invitation: Invitation): boolean {
  const body = buildIcs(invitation);
  if (!body) return false;
  const blob = new Blob([body], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${invitation.slug || 'event'}.ics`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
  return true;
}

/** Unique day labels found in the program, in first-seen order. */
export function programDays(program: Invitation['content']['program']): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of program) {
    const day = (item.day ?? '').trim();
    if (day && !seen.has(day)) {
      seen.add(day);
      result.push(day);
    }
  }
  return result;
}

// ---------- Event Schedule (Timeline) ----------

export type TimelineMomentType =
  | 'arrival'
  | 'ceremony'
  | 'celebration'
  | 'dinner'
  | 'special'
  | 'closing'
  | 'custom';

export interface TimelineEvent {
  id: string;
  type: TimelineMomentType;
  title: string;
  time: string;
  description?: string;
  order: number;
}

export type TimelinePresentationStyle =
  | 'editorial'
  | 'minimal'
  | 'vertical'
  | 'horizontal'
  | 'cinematic'
  | 'traditional';

export interface TimelineConfig {
  enabled: boolean;
  style: TimelinePresentationStyle;
  events: TimelineEvent[];
}

export interface TimelineValidationResult {
  valid: boolean;
  errors: Record<string, string[]>;
  firstError?: string;
}

export const MOMENT_TYPE_LABELS: Record<TimelineMomentType, string> = {
  arrival: 'Mehmonlar kelishi',
  ceremony: 'Marosim',
  celebration: 'Asosiy bayram',
  dinner: 'Osh / ziyofat',
  special: 'Maxsus faoliyat',
  closing: 'Yakunlash',
  custom: 'Boshqa',
};

export const MOMENT_TYPE_ICONS: Record<TimelineMomentType, string> = {
  arrival: '🚪',
  ceremony: '💍',
  celebration: '🎉',
  dinner: '🍽️',
  special: '✨',
  closing: '🌙',
  custom: '📌',
};

export const PRESENTATION_STYLE_LABELS: Record<TimelinePresentationStyle, string> = {
  editorial: 'Jurnal uslubi',
  minimal: 'Minimal',
  vertical: 'Vertikal chiziq',
  horizontal: 'Gorizontal chiziq',
  cinematic: 'Kinematografik',
  traditional: "An'anaviy",
};

export function createDefaultTimeline(): TimelineConfig {
  return { enabled: false, style: 'vertical', events: [] };
}

export function createDefaultEvent(type: TimelineMomentType = 'custom', order: number = 0): TimelineEvent {
  return {
    id: `event-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    type,
    title: MOMENT_TYPE_LABELS[type],
    time: '18:00',
    description: '',
    order,
  };
}

const TIME_REGEX = /^\d{1,2}:\d{2}$/;

export function validateTime(time: string): boolean {
  if (!TIME_REGEX.test(time.trim())) return false;
  const [h, m] = time.split(':').map(Number);
  return h >= 0 && h <= 23 && m >= 0 && m <= 59;
}

export function validateTimelineEvent(event: TimelineEvent): string[] {
  const errors: string[] = [];
  if (!event.title.trim()) errors.push('Sarlavha talab qilinayapti');
  if (!validateTime(event.time)) errors.push("Vaqt formati noto'g'ri (HH:mm)");
  return errors;
}

export function validateTimelineOrder(events: TimelineEvent[]): string[] {
  const errors: string[] = [];
  const sorted = [...events].sort((a, b) => a.order - b.order);
  for (let i = 1; i < sorted.length; i++) {
    const prev = sorted[i - 1];
    const curr = sorted[i];
    if (prev.time && curr.time && prev.time > curr.time) {
      errors.push(`"${curr.title}" vaqti "${prev.title}" dan oldin bo'lishi kerak`);
    }
  }
  return errors;
}

export function validateTimeline(config: TimelineConfig): TimelineValidationResult {
  const errors: Record<string, string[]> = {};
  let firstError: string | undefined;
  if (!config.enabled) return { valid: true, errors: {} };
  for (const event of config.events) {
    const eventErrors = validateTimelineEvent(event);
    if (eventErrors.length > 0) {
      errors[event.id] = eventErrors;
      if (!firstError) firstError = eventErrors[0];
    }
  }
  const orderErrors = validateTimelineOrder(config.events);
  if (orderErrors.length > 0) {
    errors['_order'] = orderErrors;
    if (!firstError) firstError = orderErrors[0];
  }
  return { valid: Object.keys(errors).length === 0, errors, firstError };
}

export function addEvent(config: TimelineConfig, event: TimelineEvent): TimelineConfig {
  const newEvents = [...config.events, { ...event, order: config.events.length }];
  return { ...config, events: newEvents };
}

export function updateEvent(config: TimelineConfig, eventId: string, updates: Partial<TimelineEvent>): TimelineConfig {
  const newEvents = config.events.map((e) => e.id === eventId ? { ...e, ...updates } : e);
  return { ...config, events: newEvents };
}

export function removeEvent(config: TimelineConfig, eventId: string): TimelineConfig {
  const newEvents = config.events.filter((e) => e.id !== eventId).map((e, i) => ({ ...e, order: i }));
  return { ...config, events: newEvents };
}

export function reorderEvents(config: TimelineConfig, fromIndex: number, toIndex: number): TimelineConfig {
  const newEvents = [...config.events];
  const [moved] = newEvents.splice(fromIndex, 1);
  newEvents.splice(toIndex, 0, moved);
  return { ...config, events: newEvents.map((e, i) => ({ ...e, order: i })) };
}

export function sortEventsByTime(config: TimelineConfig): TimelineConfig {
  const newEvents = [...config.events].sort((a, b) => a.time.localeCompare(b.time));
  return { ...config, events: newEvents.map((e, i) => ({ ...e, order: i })) };
}

export const PRESET_TIMELINES: Record<string, TimelineEvent[]> = {
  wedding: [
    { id: 'p1', type: 'arrival', title: 'Mehmonlar kelishi', time: '17:00', description: 'Mehmonlarni kutib olish', order: 0 },
    { id: 'p2', type: 'ceremony', title: 'Nikoh marosimi', time: '18:00', description: "Nikoh o'qilishi", order: 1 },
    { id: 'p3', type: 'celebration', title: 'Bayram boshlanishi', time: '19:00', description: 'Kelin-kuyov kirishi', order: 2 },
    { id: 'p4', type: 'dinner', title: 'Osh va ziyofat', time: '20:00', description: 'Taom va musiqa', order: 3 },
    { id: 'p5', type: 'special', title: "Maxsus raqs", time: '21:30', description: 'Kelin-kuyov raqsi', order: 4 },
    { id: 'p6', type: 'closing', title: 'Yakunlash', time: '23:00', description: 'Xayrlashuv', order: 5 },
  ],
  birthday: [
    { id: 'b1', type: 'arrival', title: 'Mehmonlar kelishi', time: '16:00', description: '', order: 0 },
    { id: 'b2', type: 'celebration', title: 'Bayram boshlanishi', time: '17:00', description: "Tug'ilgan kun egasi", order: 1 },
    { id: 'b3', type: 'dinner', title: 'Taom va tort', time: '18:00', description: '', order: 2 },
    { id: 'b4', type: 'special', title: "O'yinlar", time: '19:00', description: 'Musobaqalar', order: 3 },
    { id: 'b5', type: 'closing', title: 'Yakunlash', time: '21:00', description: '', order: 4 },
  ],
  corporate: [
    { id: 'c1', type: 'arrival', title: "Ro'yxatdan o'tish", time: '09:00', description: '', order: 0 },
    { id: 'c2', type: 'ceremony', title: 'Ochilish marosimi', time: '10:00', description: '', order: 1 },
    { id: 'c3', type: 'celebration', title: 'Asosiy dastur', time: '11:00', description: '', order: 2 },
    { id: 'c4', type: 'dinner', title: 'Tushlik', time: '13:00', description: '', order: 3 },
    { id: 'c5', type: 'special', title: 'Master-klass', time: '14:30', description: '', order: 4 },
    { id: 'c6', type: 'closing', title: 'Yakunlash', time: '17:00', description: '', order: 5 },
  ],
};

export function getPresetTimeline(preset: string): TimelineEvent[] {
  return PRESET_TIMELINES[preset] ?? [];
}

export function getTimelineContainerClass(style: TimelinePresentationStyle): string {
  return `timeline timeline--${style}`;
}

export function getEventClass(event: TimelineEvent): string {
  return `timeline__event timeline__event--${event.type}`;
}

export function hasTimeline(config: TimelineConfig | undefined | null): boolean {
  return !!config && config.enabled && config.events.length > 0;
}

export function getTimelineFromContent(content: Record<string, unknown>): TimelineConfig | null {
  const timeline = content.timeline as TimelineConfig | undefined;
  if (!timeline) return null;
  return timeline;
}
