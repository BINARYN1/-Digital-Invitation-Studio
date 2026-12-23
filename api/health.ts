/**
 * GET /health -> { "status": "ok" }
 *
 * Public liveness endpoint. It exposes no infrastructure details and reads no
 * user data. Vercel rewrites /health to this function (see vercel.json).
 */
import { healthLiveness } from './_health-core';

interface RequestLike {
  method?: string;
}

interface ResponseLike {
  status: (code: number) => ResponseLike;
  setHeader: (name: string, value: string) => void;
  json: (body: unknown) => void;
  end: () => void;
}

export default function handler(req: RequestLike, res: ResponseLike): void {
  const method = (req.method ?? 'GET').toUpperCase();
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  if (method !== 'GET' && method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    res.status(405).json({ status: 'method_not_allowed' });
    return;
  }
  const result = healthLiveness();
  for (const [name, value] of Object.entries(result.headers)) res.setHeader(name, value);
  if (method === 'HEAD') {
    res.status(result.status).end();
    return;
  }
  res.status(result.status).json(result.body);
}
