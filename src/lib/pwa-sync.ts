import type { RsvpAnswer } from './types';
import { AppError, reportError } from './errors';
import { insertRsvp } from './remote';

/**
 * Offline RSVP outbox. Only public RSVP fields are stored; no auth tokens or
 * session data. The UI must show queued answers as pending, never as sent.
 */
export interface PendingRsvp {
  invitationId: string;
  guestId: string | null;
  name: string;
  answer: RsvpAnswer;
  seats: number;
  message: string;
  createdAt: string;
  attempts?: number;
}

export interface PwaSyncSnapshot {
  pending: number;
  syncing: boolean;
  notice: 'synced' | 'error' | null;
}

const STORAGE_KEY = 'taklifnoma.pwa.outbox.v1';

function readQueue(): PendingRsvp[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is PendingRsvp =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as PendingRsvp).invitationId === 'string' &&
        typeof (item as PendingRsvp).name === 'string' &&
        typeof (item as PendingRsvp).answer === 'string',
    );
  } catch {
    return [];
  }
}

function writeQueue(queue: PendingRsvp[]): void {
  try {
    if (queue.length === 0) window.localStorage.removeItem(STORAGE_KEY);
    else window.localStorage.setItem(STORAGE_KEY, JSON.stringify(queue));
  } catch {
    /* Private mode: the queue cannot persist. */
  }
}

let snapshot: PwaSyncSnapshot = {
  pending: readQueue().length,
  syncing: false,
  notice: null,
};
const listeners = new Set<() => void>();

function publish(next: Partial<PwaSyncSnapshot>): void {
  snapshot = { ...snapshot, ...next };
  listeners.forEach((listener) => listener());
}

export function subscribePwaSync(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getPwaSyncSnapshot(): PwaSyncSnapshot {
  return snapshot;
}

export function dismissPwaSyncNotice(): void {
  if (snapshot.notice) publish({ notice: null });
}

function sameGuest(a: PendingRsvp, b: PendingRsvp): boolean {
  if (a.invitationId !== b.invitationId) return false;
  if (a.guestId || b.guestId) return a.guestId === b.guestId;
  return a.name.trim().toLowerCase() === b.name.trim().toLowerCase();
}

export function queueRsvp(item: PendingRsvp): void {
  const queue = readQueue().filter((existing) => !sameGuest(existing, item));
  queue.push(item);
  writeQueue(queue);
  publish({ pending: queue.length });
}

let flushing = false;

export async function flushOutbox(): Promise<void> {
  if (flushing || typeof navigator === 'undefined' || navigator.onLine === false) return;
  const initial = readQueue();
  if (initial.length === 0) {
    if (snapshot.pending !== 0) publish({ pending: 0 });
    return;
  }
  flushing = true;
  publish({ syncing: true, notice: null });
  let queue = [...initial];
  let failed = false;
  for (const item of initial) {
    try {
      await insertRsvp(item.invitationId, {
        guestId: item.guestId,
        name: item.name,
        answer: item.answer,
        seats: item.seats,
        message: item.message,
      });
      queue = queue.filter((entry) => !sameGuest(entry, item));
      writeQueue(queue);
    } catch (error) {
      failed = true;
      reportError(error, { area: 'rsvp', action: 'offline-sync' });
      const updated = queue.map((entry) =>
        sameGuest(entry, item) ? { ...entry, attempts: (entry.attempts ?? 0) + 1 } : entry,
      );
      queue = updated;
      writeQueue(queue);
      if (error instanceof AppError && (error.kind === 'network' || error.kind === 'offline')) break;
    }
  }
  flushing = false;
  const synced = !failed && queue.length === 0;
  publish({
    syncing: false,
    pending: queue.length,
    notice: synced ? 'synced' : failed ? 'error' : null,
  });
}

export function initPwaSync(): void {
  if (typeof window === 'undefined') return;
  window.addEventListener('online', () => {
    void flushOutbox();
  });
  if (navigator.onLine !== false) void flushOutbox();
}
