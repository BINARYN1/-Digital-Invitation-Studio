import type { Language } from './i18n';

export const UZ_MONTHS = [
  'yanvar',
  'fevral',
  'mart',
  'aprel',
  'may',
  'iyun',
  'iyul',
  'avgust',
  'sentabr',
  'oktabr',
  'noyabr',
  'dekabr',
];

export const UZ_WEEKDAYS = ['yakshanba', 'dushanba', 'seshanba', 'chorshanba', 'payshanba', 'juma', 'shanba'];

const RU_MONTHS = [
  'января',
  'февраля',
  'марта',
  'апреля',
  'мая',
  'июня',
  'июля',
  'августа',
  'сентября',
  'октября',
  'ноября',
  'декабря',
];

const EN_MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const LOCALES: Record<Language, string> = { uz: 'uz-UZ', ru: 'ru-RU', en: 'en-GB' };

const MONTHS: Record<Language, string[]> = {
  uz: UZ_MONTHS,
  ru: RU_MONTHS,
  en: EN_MONTHS,
};

export function parseDate(iso: string): Date | null {
  if (!iso) return null;
  const date = new Date(`${iso}T00:00:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

function startsWithVowel(text: string): boolean {
  return /^[aeiouаеёиоуыэюя]/i.test(text.trim());
}

/** Long date in the selected language. `12 iyun 2027` / `12 июня 2027` / `12 June 2027`. */
export function formatLongDate(iso: string, language: Language = 'uz'): string {
  const date = parseDate(iso);
  if (!date) {
    if (language === 'ru') return 'Дата не выбрана';
    if (language === 'en') return 'Date not selected';
    return 'Sana tanlanmagan';
  }
  const month = MONTHS[language][date.getMonth()];
  if (language === 'ru') return `${date.getDate()} ${month} ${date.getFullYear()}`;
  return `${date.getDate()} ${month} ${date.getFullYear()}`;
}

export function formatWeekday(iso: string, language: Language = 'uz'): string {
  const date = parseDate(iso);
  if (!date) return '';
  if (language === 'uz') return UZ_WEEKDAYS[date.getDay()];
  return new Intl.DateTimeFormat(LOCALES[language], { weekday: 'long' }).format(date);
}

export function formatDateDots(iso: string): string {
  const date = parseDate(iso);
  if (!date) return '—.—.——';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(date.getDate())}.${pad(date.getMonth() + 1)}.${date.getFullYear()}`;
}

/** Short local date and time for tables, logs and audit rows. */
export function formatDateTime(
  value: string | number | null | undefined,
  language: Language = 'uz',
): string {
  if (value === null || value === undefined || value === '') return '—';
  const date = typeof value === 'number' ? new Date(value * 1000) : new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat(LOCALES[language], {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

/** Clock time only, for "saved at" and arrival times. */
export function formatClock(
  value: string | number | Date | null | undefined,
  language: Language = 'uz',
): string {
  if (value === null || value === undefined || value === '') return '—';
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat(LOCALES[language], {
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

/** Days remaining until the event; negative once it has passed. */
export function daysUntil(iso: string): number | null {
  const date = parseDate(iso);
  if (!date) return null;
  const today = new Date();
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.round((date.getTime() - start.getTime()) / 86_400_000);
}

function ago(value: number, unit: 'minute' | 'hour' | 'day', language: Language): string {
  if (language === 'uz') {
    const names = { minute: 'daqiqa', hour: 'soat', day: 'kun' } as const;
    return `${value} ${names[unit]} oldin`;
  }
  const rtf = new Intl.RelativeTimeFormat(LOCALES[language], { numeric: 'auto' });
  return rtf.format(-value, unit);
}

export function relativeTime(iso: string, language: Language = 'uz'): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return '';
  const diff = Date.now() - then;
  const minutes = Math.round(diff / 60_000);
  if (minutes < 1) {
    if (language === 'ru') return 'только что';
    if (language === 'en') return 'just now';
    return 'hozir';
  }
  if (minutes < 60) return ago(minutes, 'minute', language);
  const hours = Math.round(minutes / 60);
  if (hours < 24) return ago(hours, 'hour', language);
  const days = Math.round(hours / 24);
  if (days < 30) return ago(days, 'day', language);
  return formatLongDate(new Date(iso).toISOString().slice(0, 10), language);
}

export function initials(first: string, second: string): string {
  const a = first.trim().charAt(0).toUpperCase();
  const b = second.trim().charAt(0).toUpperCase();
  return `${a}${b}` || '—';
}

export function plural(n: number, singular: string, pluralForm: string): string {
  return `${n} ${n === 1 ? singular : pluralForm}`;
}

/** Language-aware plural helper for short labels: 1 шаблон / 2 шаблона / 5 шаблонов. */
export function pluralRu(n: number, one: string, few: string, many: string): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return `${n} ${one}`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${n} ${few}`;
  return `${n} ${many}`;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export { startsWithVowel };
