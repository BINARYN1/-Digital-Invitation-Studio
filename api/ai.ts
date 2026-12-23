/**
 * Server-side proxy for the writing assistant (Vercel-style serverless function).
 *
 * GET  /api/ai  -> { configured, provider, model, reason }  (never the key)
 * POST /api/ai  -> { task, language, style, length, category, text, context }
 *                  -> { content: "..." }
 *
 * The provider key stays in server environment variables:
 *   AI_API_KEY (or OPENAI_API_KEY), AI_MODEL, AI_API_URL
 *
 * Local development uses the same core through the Vite middleware in
 * vite.config.ts, so no separate server is needed.
 */

import { handleAiGet, handleAiPost, originAllowed } from './_ai-core';
import { extractClientIp } from './_rate-limit';

interface RequestLike {
  method?: string;
  headers?: Record<string, string | string[] | undefined>;
  body?: unknown;
  on?: (event: string, listener: (chunk?: unknown) => void) => void;
}

interface ResponseLike {
  status: (code: number) => ResponseLike;
  setHeader: (name: string, value: string) => void;
  json: (body: unknown) => void;
  end: () => void;
}

function readRawBody(req: RequestLike): Promise<unknown> {
  if (req.body !== undefined) {
    if (typeof req.body === 'string') {
      try {
        return Promise.resolve(JSON.parse(req.body));
      } catch {
        return Promise.reject(new Error('invalid-json'));
      }
    }
    return Promise.resolve(req.body);
  }
  return new Promise((resolve, reject) => {
    if (typeof req.on !== 'function') {
      resolve(null);
      return;
    }
    const chunks: Buffer[] = [];
    let size = 0;
    req.on('data', (chunk) => {
      const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk ?? ''));
      size += buffer.length;
      if (size > 32_768) {
        reject(new Error('too-large'));
        return;
      }
      chunks.push(buffer);
    });
    req.on('end', () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'));
      } catch {
        reject(new Error('invalid-json'));
      }
    });
    req.on('error', () => reject(new Error('read-error')));
  });
}

export default async function handler(req: RequestLike, res: ResponseLike): Promise<void> {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');

  const method = (req.method ?? 'GET').toUpperCase();
  const headers = req.headers ?? {};
  if (!originAllowed(headers.origin, headers.host)) {
    res.status(403).json({ error: 'Bu manzildan AI proksisiga murojaat qilib bo‘lmaydi.' });
    return;
  }

  if (method === 'GET') {
    const result = handleAiGet(process.env);
    if (result.headers) for (const [name, value] of Object.entries(result.headers)) res.setHeader(name, value);
    res.status(result.status).json(result.body);
    return;
  }

  if (method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    res.status(405).json({ error: 'Faqat GET va POST qo‘llanadi.' });
    return;
  }

  let raw: unknown;
  try {
    raw = await readRawBody(req);
  } catch (error) {
    const code = error instanceof Error ? error.message : '';
    if (code === 'too-large') {
      res.status(413).json({ error: 'So‘rov hajmi juda katta.' });
    } else {
      res.status(400).json({ error: 'So‘rov JSON emas.' });
    }
    return;
  }

  const result = await handleAiPost(raw, process.env, {
    clientIp: extractClientIp(headers),
    authorization: headers.authorization,
  });
  if (result.headers) for (const [name, value] of Object.entries(result.headers)) res.setHeader(name, value);
  res.status(result.status).json(result.body);
}
