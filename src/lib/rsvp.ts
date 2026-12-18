import type { RsvpAnswer } from './types';
import { fetchJson, AppError } from './errors';

/**
 * RSVP delivery.
 *
 * Today every answer is written to the local workspace (localStorage) so the
 * product works with no server. The screen only talks to the `RsvpTransport`
 * interface, so switching a deployment to a real backend is an environment
 * variable, not a UI rewrite:
 *
 *   VITE_RSVP_ENDPOINT=https://api.example.com/rsvp
 *
 * The endpoint must accept `POST` with `RsvpPayload` as JSON and answer with
 * `{ "id": "..." }`. Nothing else in the app changes.
 */

export interface RsvpPayload {
  invitationId: string;
  guestId: string | null;
  name: string;
  answer: RsvpAnswer;
  seats: number;
  message: string;
}

export interface RsvpReceipt {
  /** Server id when a backend is configured, local id otherwise. */
  id: string;
  transport: string;
}

export interface RsvpTransport {
  readonly id: string;
  submit: (payload: RsvpPayload) => Promise<RsvpReceipt>;
}

/** The localStorage prototype. `write` is the studio store's own mutation. */
export function createLocalTransport(write: (payload: RsvpPayload) => void): RsvpTransport {
  return {
    id: 'local',
    async submit(payload) {
      write(payload);
      return { id: `local_${Date.now().toString(36)}`, transport: 'local' };
    },
  };
}

/** A real HTTP transport, ready for a server that accepts the same payload. */
export function createHttpTransport(endpoint: string): RsvpTransport {
  return {
    id: 'http',
    async submit(payload) {
      // POST is not idempotent, so it is sent once. GET-like retries do not
      // apply here; a network failure tells the guest to try again explicitly.
      const body = await fetchJson<{ id?: string } | null>(
        endpoint,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        },
        {
          retries: 0,
          timeoutMs: 15000,
          context: { area: 'rsvp', action: 'submit' },
          parse: (text) => {
            if (!text) return {};
            return JSON.parse(text) as { id?: string };
          },
        },
      );
      if (!body || typeof body !== 'object') {
        throw new AppError('server', 'RSVP serveri bo‘sh javob qaytardi. Qayta urinib ko‘ring.', {
          technical: 'Invalid RSVP response body',
          retryable: true,
        });
      }
      return {
        id: body.id ?? `remote_${Date.now().toString(36)}`,
        transport: 'http',
      };
    },
  };
}

function readEndpoint(): string | null {
  try {
    const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
    const value = env?.VITE_RSVP_ENDPOINT?.trim();
    return value ? value : null;
  } catch {
    return null;
  }
}

/**
 * Chooses the transport for this deployment: the server when one is configured,
 * the local prototype otherwise. A failing server is surfaced to the guest, not
 * silently swallowed, so an "answer sent" screen never lies.
 */
export function resolveRsvpTransport(localWrite: (payload: RsvpPayload) => void): RsvpTransport {
  const endpoint = readEndpoint();
  return endpoint ? createHttpTransport(endpoint) : createLocalTransport(localWrite);
}
