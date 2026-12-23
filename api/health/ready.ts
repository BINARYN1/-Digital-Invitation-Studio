/**
 * GET /health/ready -> 200 { "status": "ready" } or 503 { "status": "not_ready" }
 *
 * Public readiness endpoint. It checks that server Supabase configuration is
 * present and reachable, without exposing URLs, keys, or error details.
 * Vercel rewrites /health/ready to this function (see vercel.json).
 */
import { healthReadiness } from '../_health-core';

interface RequestLike {
  method?: string;
}

interface ResponseLike {
  status: (code: number) => ResponseLike;
  setHeader: (name: string, value: string) => void;
  json: (body: unknown) => void;
  end: () => void;
}

export default async function handler(req: RequestLike, res: ResponseLike): Promise<void> {
  const method = (req.method ?? 'GET').toUpperCase();
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  if (method !== 'GET' && method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    res.status(405).json({ status: 'method_not_allowed' });
    return;
  }
  const result = await healthReadiness(process.env);
  for (const [name, value] of Object.entries(result.headers)) res.setHeader(name, value);
  if (method === 'HEAD') {
    res.status(result.status).end();
    return;
  }
  res.status(result.status).json(result.body);
}
