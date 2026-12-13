import type { Invitation, LayoutId } from './types';

/**
 * Each template composition gets its own public-experience variant. The
 * variant drives the intro alignment, the hero grid, the ornaments and the
 * spacing rhythm, so two templates never read as the same page with a
 * different colour.
 */
export type ExperienceVariant =
  | 'classic'
  | 'editorial'
  | 'fullphoto'
  | 'type'
  | 'arch'
  | 'timeline'
  | 'band'
  | 'letterpress'
  | 'night'
  | 'poster'
  | 'card'
  | 'ribbon'
  | 'mosaic'
  | 'spine'
  | 'ticket'
  | 'index';

const VARIANT_BY_LAYOUT: Record<LayoutId, ExperienceVariant> = {
  'classic-frame': 'classic',
  'editorial-split': 'editorial',
  'photo-overlay': 'fullphoto',
  'minimal-type': 'type',
  'floral-arch': 'arch',
  'program-timeline': 'timeline',
  'duotone-band': 'band',
  letterpress: 'letterpress',
  'night-gold': 'night',
  'grid-poster': 'poster',
  'card-qr': 'card',
  ribbon: 'ribbon',
  'mosaic-collage': 'mosaic',
  'vertical-spine': 'spine',
  'ticket-stub': 'ticket',
  'index-list': 'index',
};

export function experienceVariant(invitation: Invitation): ExperienceVariant {
  return VARIANT_BY_LAYOUT[invitation.design.layout] ?? 'classic';
}

/** Monday-first week, matching the calendar grid. */
export const WEEKDAY_SHORT = ['Du', 'Se', 'Cho', 'Pa', 'Ju', 'Sh', 'Ya'];

export function parseIsoDate(iso: string): Date | null {
  if (!iso) return null;
  const date = new Date(`${iso}T00:00:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** The exact moment the event starts, so the countdown is not a day off. */
export function eventTimestamp(iso: string, timeText: string): number | null {
  const date = parseIsoDate(iso);
  if (!date) return null;
  const match = /^(\d{1,2}):(\d{2})$/.exec(timeText.trim());
  if (match) date.setHours(Number(match[1]), Number(match[2]), 0, 0);
  else date.setHours(12, 0, 0, 0);
  return date.getTime();
}

/** Monday-first cells for one month; `null` pads the leading/trailing gaps. */
export function monthMatrix(year: number, month: number): (number | null)[] {
  const first = new Date(year, month, 1);
  const offset = (first.getDay() + 6) % 7;
  const days = new Date(year, month + 1, 0).getDate();
  const cells: (number | null)[] = Array.from({ length: offset }, () => null);
  for (let day = 1; day <= days; day += 1) cells.push(day);
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

export function mapLinks(venue: string, address: string) {
  const query = [venue, address].filter(Boolean).join(' ').trim();
  const encoded = encodeURIComponent(query);
  return {
    query,
    google: `https://www.google.com/maps/search/?api=1&query=${encoded}`,
    yandex: `https://yandex.com/maps/?text=${encoded}`,
  };
}

/** "18:00" → "18:00"; keeps an empty value from printing a stray dash. */
export function timeLabel(timeText: string): string {
  return timeText.trim();
}
