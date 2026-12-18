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
