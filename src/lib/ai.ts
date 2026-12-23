/**
 * AI writing assistant client.
 *
 * The browser never holds a provider key and never sends free-form model
 * prompts. Every request goes to the same-origin proxy `/api/ai` (or the
 * `VITE_AI_ENDPOINT` override), which keeps the key on the server and builds
 * the prompt from a small structured task. When the proxy is not available
 * the UI says so and the manual text fields keep working.
 */

import { getErrorMessage, isOnline, reportError } from './errors';
import { publicEnv } from './env';
import { supabase } from './supabase';

export type AiTask = 'message' | 'rewrite' | 'fix' | 'translate';
export type AiLanguage = 'uz' | 'ru' | 'en';
export type AiStyle = 'formal' | 'sincere' | 'romantic' | 'traditional';
export type AiLength = 'short' | 'medium' | 'long';

export const AI_TASKS: ReadonlyArray<{ id: AiTask; label: string }> = [
  { id: 'message', label: 'Yangi matn' },
  { id: 'rewrite', label: 'Qayta yozish' },
  { id: 'fix', label: 'Imloni tuzatish' },
  { id: 'translate', label: 'Tarjima' },
];

export const AI_LANGUAGES: ReadonlyArray<{ id: AiLanguage; label: string }> = [
  { id: 'uz', label: 'O‘zbekcha' },
  { id: 'ru', label: 'Русский' },
  { id: 'en', label: 'English' },
];

export const AI_STYLES: ReadonlyArray<{ id: AiStyle; label: string }> = [
  { id: 'formal', label: 'Rasmiy' },
  { id: 'sincere', label: 'Samimiy' },
  { id: 'romantic', label: 'Romantik' },
  { id: 'traditional', label: 'An’anaviy' },
];

export const AI_LENGTHS: ReadonlyArray<{ id: AiLength; label: string; hint: string }> = [
  { id: 'short', label: 'Qisqa', hint: '20–35 so‘z' },
  { id: 'medium', label: 'O‘rta', hint: '45–70 so‘z' },
  { id: 'long', label: 'Keng', hint: '80–120 so‘z' },
];

export interface AiContext {
  eventTitle: string;
  names: string;
  hosts: string;
  dateISO: string;
  timeText: string;
  venue: string;
}

export interface AiRequest {
  task: AiTask;
  /** Output language for message/rewrite/fix; for translate this is the target language. */
  language: AiLanguage;
  targetLanguage?: AiLanguage;
  style: AiStyle;
  length: AiLength;
  category: string;
  /** Existing text for rewrite, fix and translate. Not sent for a new message. */
  text?: string;
  context: AiContext;
}

export type AiErrorKind =
  | 'not-configured'
  | 'network'
  | 'timeout'
  | 'rate-limit'
  | 'invalid'
  | 'response';

export class AiError extends Error {
  readonly kind: AiErrorKind;
  constructor(kind: AiErrorKind, message: string) {
    super(message);
    this.name = 'AiError';
    this.kind = kind;
  }
}

const CUSTOM_ENDPOINT = publicEnv().aiEndpoint;
const FALLBACK_ENDPOINT = '/api/ai';
const REQUEST_TIMEOUT_MS = 25_000;
const STATUS_TIMEOUT_MS = 6_000;

function endpoint(): string {
  return CUSTOM_ENDPOINT || FALLBACK_ENDPOINT;
}

export function aiConfig(): { endpoint: string; usesServerProxy: boolean } {
  return { endpoint: endpoint(), usesServerProxy: !CUSTOM_ENDPOINT };
}

export interface AiStatus {
  /** True only when the server confirmed it has a provider key and can answer. */
  available: boolean;
  configured: boolean;
  endpoint: string;
  provider: string | null;
  model: string | null;
  reason: string | null;
}

function unavailable(reason: string, provider: string | null = null, model: string | null = null): AiStatus {
  return { available: false, configured: false, endpoint: endpoint(), provider, model, reason };
}

/**
 * Asks the proxy whether it can reach a provider. Never throws.
 * A custom `VITE_AI_ENDPOINT` that only implements POST (the old contract)
 * is treated as configured when GET returns 404/405.
 */
export async function checkAiStatus(): Promise<AiStatus> {
  if (!isOnline()) {
    return unavailable('Internet aloqasi yo‘q. Matnni qo‘lda yozishda davom eting.');
  }
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), STATUS_TIMEOUT_MS);
  try {
    const response = await fetch(endpoint(), {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
      cache: 'no-store',
    });
    if (response.ok) {
      const data: unknown = await response.json().catch(() => null);
      const record = data && typeof data === 'object' ? (data as Record<string, unknown>) : null;
      if (record && typeof record.configured === 'boolean') {
        const configured = record.configured;
        return {
          available: configured,
          configured,
          endpoint: endpoint(),
          provider: typeof record.provider === 'string' ? record.provider : null,
          model: typeof record.model === 'string' ? record.model : null,
          reason: configured
            ? null
            : typeof record.reason === 'string'
              ? record.reason
              : 'AI serveri sozlanmagan.',
        };
      }
      if (CUSTOM_ENDPOINT) {
        return {
          available: true,
          configured: true,
          endpoint: endpoint(),
          provider: 'maxsus proksi',
          model: null,
          reason: null,
        };
      }
      return unavailable('AI serveri kutilmagan javob qaytardi. README → «AI yordamchi».');
    }
    if (CUSTOM_ENDPOINT && (response.status === 404 || response.status === 405)) {
      return {
        available: true,
        configured: true,
        endpoint: endpoint(),
        provider: 'maxsus proksi',
        model: null,
        reason: null,
      };
    }
    return unavailable(
      response.status === 404
        ? 'AI serveri topilmadi (HTTP 404). Proksi joylashtirilganini yoki VITE_AI_ENDPOINT ni tekshiring.'
        : `AI serveri javob bermadi (HTTP ${response.status}). Matnni qo‘lda yozishda davom eting.`,
    );
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      return unavailable('AI serveri javobini kutish vaqti tugadi. Matnni qo‘lda yozishda davom eting.');
    }
    // Status check runs when the assistant opens; keep the console quiet for
    // expected offline/network cases and let the UI show the explanation.
    return unavailable(
      getErrorMessage(error, 'AI serveriga ulanib bo‘lmadi. Matnni qo‘lda yozishda davom eting.'),
    );
  } finally {
    window.clearTimeout(timer);
  }
}

async function errorFromResponse(response: Response): Promise<AiError> {
  let record: Record<string, unknown> | null = null;
  try {
    const data: unknown = await response.json();
    if (data && typeof data === 'object') record = data as Record<string, unknown>;
  } catch {
    // Non-JSON error page (static host, gateway): use the status below.
  }
  const serverMessage = typeof record?.error === 'string' ? record.error : '';
  if (response.status === 503 && record?.code === 'not-configured') {
    return new AiError('not-configured', serverMessage || 'AI kaliti serverda o‘rnatilmagan.');
  }
  if (response.status === 504) {
    return new AiError('timeout', serverMessage || 'AI javobi kutish vaqti tugadi. Qayta urinib ko‘ring.');
  }
  if (response.status === 429) {
    return new AiError('rate-limit', serverMessage || 'AI xizmati hozir band. Birozdan so‘ng urinib ko‘ring.');
  }
  if (response.status === 400 || response.status === 413) {
    return new AiError('invalid', serverMessage || 'So‘rov noto‘g‘ri. Maydonlarni tekshiring.');
  }
  if (serverMessage) return new AiError('response', serverMessage);
  if (response.status === 404) {
    return new AiError('response', 'AI serveri topilmadi (HTTP 404). Proksi sozlamasini tekshiring.');
  }
  return new AiError('response', `AI xizmati javob bermadi (HTTP ${response.status}).`);
}

/** Sends one structured writing task to the server proxy and returns plain text. */
export async function runAiTask(request: AiRequest): Promise<string> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const headers: Record<string, string> = { 'Content-Type': 'application/json', Accept: 'application/json' };
    if (supabase) {
      // Optional: lets the server apply the per-account daily quota.
      try {
        const { data } = await supabase.auth.getSession();
        const token = data.session?.access_token;
        if (token) headers.Authorization = `Bearer ${token}`;
      } catch {
        // Anonymous and offline use keeps working with the per-IP quota only.
      }
    }
    const response = await fetch(endpoint(), {
      method: 'POST',
      headers,
      signal: controller.signal,
      body: JSON.stringify({
        task: request.task,
        language: request.language,
        targetLanguage: request.targetLanguage ?? request.language,
        style: request.style,
        length: request.length,
        category: request.category,
        text: request.task === 'message' ? '' : (request.text ?? ''),
        context: request.context,
      }),
    });

    if (!response.ok) throw await errorFromResponse(response);

    const data: unknown = await response.json().catch(() => null);
    const record = data && typeof data === 'object' ? (data as Record<string, unknown>) : null;
    const text = typeof record?.content === 'string' ? record.content.trim() : '';
    if (!text) throw new AiError('invalid', 'AI javobi bo‘sh keldi. Qayta urinib ko‘ring.');
    return text;
  } catch (error) {
    let failure: AiError;
    if (error instanceof AiError) failure = error;
    else if (error instanceof DOMException && error.name === 'AbortError') {
      failure = new AiError('timeout', 'AI so‘rovi 25 soniyada javob bermadi. Qayta urinib ko‘ring.');
    } else {
      failure = new AiError(
        'network',
        isOnline()
          ? 'AI serveriga ulanib bo‘lmadi. Matnni qo‘lda yozishda davom eting.'
          : 'Internet aloqasi yo‘q. Matnni qo‘lda yozishda davom eting.',
      );
    }
    // Configuration gaps and invalid input are shown in the UI; unexpected
    // network/server failures get one sanitized developer report.
    if (failure.kind !== 'not-configured' && failure.kind !== 'invalid') {
      reportError(failure, { area: 'ai', action: 'generate' });
    }
    throw failure;
  } finally {
    window.clearTimeout(timer);
  }
}

/** Documents the proxy contract for operators in README and the settings UI. */
export const AI_ENDPOINT_CONTRACT = `GET  /api/ai  → { configured, provider, model, reason }
POST /api/ai  { task, language, style, length, category, text, context }
              → 200 { content: "..." }
Server environment: AI_API_KEY (or OPENAI_API_KEY), AI_MODEL, AI_API_URL`;
