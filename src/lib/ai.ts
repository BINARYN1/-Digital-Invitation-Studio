/**
 * AI assistant integration.
 *
 * The browser never holds a provider key. Text generation is routed through an
 * OpenAI-compatible endpoint that the operator configures with `VITE_AI_ENDPOINT`
 * (for example a serverless function that injects the key server-side). When the
 * variable is absent every AI action is disabled and the UI explains what to set —
 * the app never fabricates an AI response.
 */

export type AiTask =
  | 'message'
  | 'improve'
  | 'template'
  | 'palette'
  | 'description'
  | 'translate-uz'
  | 'translate-ru'
  | 'translate-en';

interface AiConfig {
  endpoint: string;
  model: string;
}

const endpoint = (import.meta.env.VITE_AI_ENDPOINT as string | undefined)?.trim() ?? '';
const model = (import.meta.env.VITE_AI_MODEL as string | undefined)?.trim() ?? 'gpt-4o-mini';

export function aiConfig(): AiConfig {
  return { endpoint, model };
}

export function isAiConfigured(): boolean {
  return endpoint.length > 0;
}

export class AiError extends Error {
  readonly kind: 'not-configured' | 'network' | 'response';
  constructor(kind: AiError['kind'], message: string) {
    super(message);
    this.name = 'AiError';
    this.kind = kind;
  }
}

interface AiContext {
  eventTitle: string;
  category: string;
  names: string;
  tone: 'iliq' | 'rasmiy' | 'qisqa' | 'she\'riy';
  existing?: string;
}

const TASK_PROMPTS: Record<AiTask, (ctx: AiContext) => string> = {
  message: (ctx) =>
    `Write a ${
      ctx.tone === 'she\'riy' ? 'short, poetic' : ctx.tone === 'rasmiy' ? 'formal and concise' : ctx.tone === 'qisqa' ? 'very short' : 'warm and personal'
    } invitation message in Uzbek (Latin script) for a ${ctx.category} event titled "${ctx.eventTitle}". Names: ${ctx.names}. Maximum 60 words. No emoji, no markdown, no quotes around the text.`,
  improve: (ctx) =>
    `Improve the following Uzbek invitation message for clarity and elegance while keeping the same facts and approximate length. Return only the improved text, no commentary.\n\n${ctx.existing ?? ''}`,
  template: (ctx) =>
    `Suggest which style of digital invitation composition suits a ${ctx.category} event titled "${ctx.eventTitle}" for ${ctx.names}. Answer in one short paragraph in Uzbek, mentioning layout style, colour mood and typography.`,
  palette: (ctx) =>
    `Suggest one refined colour palette (4 hex values with names) for a ${ctx.category} invitation. Avoid gradients. Answer briefly in Uzbek.`,
  description: (ctx) =>
    `Write a 2-sentence factual description in Uzbek for a ${ctx.category} event titled "${ctx.eventTitle}" at which ${ctx.names} are the hosts. No emoji, no markdown.`,
  'translate-uz': (ctx) =>
    `Translate the following invitation message into Uzbek (Latin script). Return only the translation.\n\n${ctx.existing ?? ''}`,
  'translate-ru': (ctx) =>
    `Translate the following invitation message into natural Russian. Return only the translation.\n\n${ctx.existing ?? ''}`,
  'translate-en': (ctx) =>
    `Translate the following invitation message into natural English. Return only the translation.\n\n${ctx.existing ?? ''}`,
};

export async function runAiTask(task: AiTask, ctx: AiContext): Promise<string> {
  if (!isAiConfigured()) {
    throw new AiError(
      'not-configured',
      "AI provayderi ulanmagan. `VITE_AI_ENDPOINT` o'zgaruvchisini sozlang (README → AI bo'limi).",
    );
  }

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 30_000);

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        model,
        task,
        messages: [
          {
            role: 'system',
            content:
              'You are a writing assistant for a premium Uzbek digital invitation studio. Follow the user instruction exactly and reply with the requested text only.',
          },
          { role: 'user', content: TASK_PROMPTS[task](ctx) },
        ],
      }),
    });

    if (!response.ok) {
      throw new AiError('response', `AI xizmati javob bermadi (HTTP ${response.status}).`);
    }

    const data: unknown = await response.json();
    const text = extractText(data);
    if (!text) throw new AiError('response', "AI javobi bo'sh keldi.");
    return text;
  } catch (error) {
    if (error instanceof AiError) throw error;
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new AiError('network', "AI so'rovi vaqti tugadi. Qayta urinib ko'ring.");
    }
    throw new AiError('network', "AI xizmatiga ulanib bo'lmadi. Endpoint manzilini tekshiring.");
  } finally {
    window.clearTimeout(timeout);
  }
}

function extractText(data: unknown): string {
  if (typeof data === 'string') return data.trim();
  if (typeof data !== 'object' || data === null) return '';
  const record = data as Record<string, unknown>;
  if (typeof record.content === 'string') return record.content.trim();
  if (typeof record.text === 'string') return record.text.trim();
  const choices = record.choices;
  if (Array.isArray(choices) && choices.length > 0) {
    const first = choices[0] as Record<string, unknown>;
    const message = first.message as Record<string, unknown> | undefined;
    if (message && typeof message.content === 'string') return message.content.trim();
    if (typeof first.text === 'string') return first.text.trim();
  }
  return '';
}

/** Documents the expected proxy contract in the UI and README. */
export const AI_ENDPOINT_CONTRACT = `POST {VITE_AI_ENDPOINT}
Content-Type: application/json

{ "model": "gpt-4o-mini", "task": "message", "messages": [ { "role": "user", "content": "..." } ] }

→ 200 { "content": "..." }   (OpenAI-style { choices: [...] } also accepted)`;
