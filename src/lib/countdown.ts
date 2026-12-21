/**
 * Invitation Countdown Experience for Digital Invitation Studio.
 *
 * Flexible event countdown system with:
 * - Days, hours, minutes, seconds.
 * - Timezone-aware date logic.
 * - No negative or incorrect values.
 * - Multiple visual styles.
 * - Completion state (event day).
 * - Expired state (past events).
 * - Performance: no unnecessary timers, proper cleanup.
 * - Accessibility: understandable without constant screen-reader announcements.
 */

// ---------- Types ----------

export type CountdownStyle =
  | 'minimal'
  | 'editorial'
  | 'luxury'
  | 'botanical'
  | 'cinematic'
  | 'traditional';

export interface CountdownTime {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  total: number; // total seconds remaining
  isExpired: boolean;
  isEventDay: boolean;
}

export interface CountdownConfig {
  targetDate: string; // ISO date string
  targetTime: string; // HH:mm
  timeZone: string;
  style: CountdownStyle;
  showSeconds: boolean;
  showDays: boolean;
}

export interface CountdownState {
  time: CountdownTime;
  state: 'counting' | 'event-day' | 'expired';
}

export const COUNTDOWN_STYLE_LABELS: Record<CountdownStyle, string> = {
  minimal: 'Minimal tipografiya',
  editorial: 'Jurnal raqamlari',
  luxury: 'Hashamatli soat',
  botanical: 'Botanik',
  cinematic: 'Kinematografik',
  traditional: "An'anaviy",
};

// ---------- Date Handling ----------

/**
 * Parse a date+time in a specific timezone to epoch milliseconds.
 */
export function parseEventDate(dateISO: string, timeText: string, timeZone: string = 'Asia/Tashkent'): number | null {
  if (!dateISO) return null;

  const time = /^\d{1,2}:\d{2}$/.test(timeText) ? timeText : '00:00';
  const [hours, minutes] = time.split(':').map(Number);

  // Build ISO string with timezone offset
  // Use Intl to get the offset for the given timezone
  try {
    const dateStr = `${dateISO}T${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:00`;
    const date = new Date(dateStr);

    if (isNaN(date.getTime())) return null;

    // Adjust for timezone
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });

    // Get the offset by comparing UTC and local
    const utcDate = new Date(dateStr + 'Z');
    const parts = formatter.formatToParts(utcDate);
    const tzHour = parseInt(parts.find((p) => p.type === 'hour')?.value || '0', 10);
    const tzMinute = parseInt(parts.find((p) => p.type === 'minute')?.value || '0', 10);

    // Calculate offset in minutes
    const utcHour = utcDate.getUTCHours();
    const utcMinute = utcDate.getUTCMinutes();
    let offsetMinutes = (tzHour - utcHour) * 60 + (tzMinute - utcMinute);

    // Handle day wrap
    if (offsetMinutes > 720) offsetMinutes -= 1440;
    if (offsetMinutes < -720) offsetMinutes += 1440;

    // Return the epoch ms for the event in the given timezone
    return date.getTime() - offsetMinutes * 60 * 1000;
  } catch {
    return null;
  }
}

/**
 * Calculate countdown time from target epoch.
 */
export function calculateCountdown(targetMs: number, nowMs: number = Date.now()): CountdownTime {
  const diff = targetMs - nowMs;

  if (diff <= 0) {
    // Check if it's the event day (within 24 hours after)
    const oneDayMs = 24 * 60 * 60 * 1000;
    const isEventDay = diff > -oneDayMs;

    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      total: 0,
      isExpired: !isEventDay,
      isEventDay,
    };
  }

  const total = Math.floor(diff / 1000);
  const days = Math.floor(total / 86_400);
  const hours = Math.floor((total % 86_400) / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;

  return {
    days,
    hours,
    minutes,
    seconds,
    total,
    isExpired: false,
    isEventDay: false,
  };
}

/**
 * Get countdown state.
 */
export function getCountdownState(targetMs: number | null, nowMs: number = Date.now()): CountdownState {
  if (targetMs === null) {
    return {
      time: { days: 0, hours: 0, minutes: 0, seconds: 0, total: 0, isExpired: true, isEventDay: false },
      state: 'expired',
    };
  }

  const time = calculateCountdown(targetMs, nowMs);

  if (time.isEventDay) {
    return { time, state: 'event-day' };
  }

  if (time.isExpired) {
    return { time, state: 'expired' };
  }

  return { time, state: 'counting' };
}

// ---------- Formatting ----------

/**
 * Format a number with leading zero.
 */
export function pad(value: number): string {
  return String(value).padStart(2, '0');
}

/**
 * Format countdown time for display.
 */
export function formatCountdown(time: CountdownTime): string {
  if (time.isEventDay) return 'Bugun!';
  if (time.isExpired) return "O'tgan";

  const parts: string[] = [];
  if (time.days > 0) parts.push(`${time.days} kun`);
  if (time.hours > 0 || time.days > 0) parts.push(`${pad(time.hours)} soat`);
  parts.push(`${pad(time.minutes)} daqiqa`);
  parts.push(`${pad(time.seconds)} soniya`);

  return parts.join(' ');
}

/**
 * Get accessible label for countdown (for screen readers).
 */
export function getAccessibleCountdownLabel(time: CountdownTime): string {
  if (time.isEventDay) return 'Tadbir bugun!';
  if (time.isExpired) return "Tadbir o'tgan";

  const parts: string[] = [];
  if (time.days > 0) parts.push(`${time.days} kun`);
  if (time.hours > 0) parts.push(`${time.hours} soat`);
  if (time.minutes > 0) parts.push(`${time.minutes} daqiqa`);
  if (time.seconds > 0) parts.push(`${time.seconds} soniya`);

  return parts.length > 0 ? parts.join(', ') + ' qoldi' : 'Bir necha soniya qoldi';
}

// ---------- Validation ----------

/**
 * Validate a date string.
 */
export function isValidDate(dateISO: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateISO)) return false;
  const date = new Date(dateISO + 'T00:00:00');
  return !isNaN(date.getTime());
}

/**
 * Validate a time string.
 */
export function isValidTime(timeText: string): boolean {
  if (!/^\d{1,2}:\d{2}$/.test(timeText)) return false;
  const [h, m] = timeText.split(':').map(Number);
  return h >= 0 && h <= 23 && m >= 0 && m <= 59;
}

/**
 * Validate timezone.
 */
export function isValidTimezone(timeZone: string): boolean {
  try {
    Intl.DateTimeFormat(undefined, { timeZone });
    return true;
  } catch {
    return false;
  }
}

// ---------- Performance ----------

/**
 * Get the optimal update interval based on time remaining.
 * Uses longer intervals when far from event, shorter when close.
 */
export function getOptimalInterval(time: CountdownTime): number {
  if (time.isExpired || time.isEventDay) return 60000; // 1 minute
  if (time.days > 1) return 60000; // 1 minute when more than 1 day
  if (time.hours > 1) return 10000; // 10 seconds when more than 1 hour
  return 1000; // 1 second when less than 1 hour
}

// ---------- CSS Class Helpers ----------

export function getCountdownContainerClass(style: CountdownStyle): string {
  return `countdown countdown--${style}`;
}

export function getCountdownStateClass(state: CountdownState['state']): string {
  return `countdown--${state}`;
}
