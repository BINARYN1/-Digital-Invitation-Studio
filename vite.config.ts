import { defineConfig, loadEnv, type Plugin } from 'vite';
import type { IncomingMessage, ServerResponse } from 'node:http';
import react from '@vitejs/plugin-react';
import { handleAiGet, handleAiPost, originAllowed } from './api/_ai-core';
import { extractClientIp } from './api/_rate-limit';
import { healthLiveness, healthReadiness } from './api/_health-core';

const MAX_AI_BODY = 32_768;

function readBody(req: IncomingMessage, limit: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let size = 0;
    req.on('data', (chunk: Buffer | string) => {
      const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      size += buffer.length;
      if (size > limit) {
        reject(new Error('too-large'));
        return;
      }
      chunks.push(buffer);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', () => reject(new Error('read-error')));
  });
}

/**
 * Serves `/api/ai` in `vite dev` and `vite preview` with the same core as
 * `api/ai.ts`. Server keys are read here (Node side) with an empty prefix and
 * are never exposed through `import.meta.env`; only VITE_* variables reach
 * the browser bundle.
 */
function aiProxyPlugin(): Plugin {
  const attach = (middlewares: { use: (path: string, handler: (req: IncomingMessage, res: ServerResponse) => void) => void }, mode: string, root: string) => {
    middlewares.use('/api/ai', (req, res) => {
      const send = (status: number, body: Record<string, unknown>, headers?: Record<string, string>) => {
        res.statusCode = status;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.setHeader('Cache-Control', 'no-store');
        if (headers) for (const [name, value] of Object.entries(headers)) res.setHeader(name, value);
        res.end(JSON.stringify(body));
      };
      const env = { ...loadEnv(mode, root, ''), ...process.env };
      const method = (req.method ?? 'GET').toUpperCase();

      if (!originAllowed(req.headers.origin, req.headers.host)) {
        send(403, { error: 'Bu manzildan AI proksisiga murojaat qilib bo‘lmaydi.' });
        return;
      }
      if (method === 'GET') {
        const result = handleAiGet(env);
        send(result.status, result.body, result.headers);
        return;
      }
      if (method !== 'POST') {
        send(405, { error: 'Faqat GET va POST qo‘llanadi.' }, { Allow: 'GET, POST' });
        return;
      }
      void readBody(req, MAX_AI_BODY)
        .then(async (raw) => {
          let parsed: unknown;
          try {
            parsed = JSON.parse(raw || '{}');
          } catch {
            send(400, { error: 'So‘rov JSON emas.' });
            return;
          }
          const result = await handleAiPost(parsed, env, {
            clientIp: extractClientIp(req.headers as Record<string, string | string[] | undefined>),
            authorization: req.headers.authorization,
          });
          send(result.status, result.body, result.headers);
        })
        .catch((error: unknown) => {
          const code = error instanceof Error ? error.message : '';
          if (code === 'too-large') send(413, { error: 'So‘rov hajmi juda katta.' });
          else send(400, { error: 'So‘rovni o‘qib bo‘lmadi.' });
        });
    });
  };

  return {
    name: 'ai-proxy',
    configureServer(server) {
      attach(server.middlewares, server.config.mode, server.config.root);
    },
    configurePreviewServer(server) {
      attach(server.middlewares, server.config.mode, server.config.root);
    },
  };
}

/**
 * Serves `/health` and `/health/ready` locally with the same core as the
 * serverless functions. Production routing is in vercel.json.
 */
function healthProbePlugin(): Plugin {
  interface Middleware {
    (req: IncomingMessage, res: ServerResponse, next: () => void): void;
  }
  const attach = (middlewares: { use: (handler: Middleware) => void }, mode: string, root: string) => {
    middlewares.use((req, res, next) => {
      const path = (req.url ?? '/').split('?')[0];
      if (path !== '/health' && path !== '/health/ready') {
        next();
        return;
      }
      const method = (req.method ?? 'GET').toUpperCase();
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Cache-Control', 'no-store');
      if (method !== 'GET' && method !== 'HEAD') {
        res.statusCode = 405;
        res.setHeader('Allow', 'GET, HEAD');
        res.end(JSON.stringify({ status: 'method_not_allowed' }));
        return;
      }
      const send = (result: { status: number; body: Record<string, string>; headers: Record<string, string> }) => {
        for (const [name, value] of Object.entries(result.headers)) res.setHeader(name, value);
        res.statusCode = result.status;
        if (method === 'HEAD') {
          res.end();
          return;
        }
        res.end(JSON.stringify(result.body));
      };
      if (path === '/health') {
        send(healthLiveness());
        return;
      }
      const env = { ...loadEnv(mode, root, ''), ...process.env };
      void healthReadiness(env, fetch)
        .then(send)
        .catch(() => {
          res.statusCode = 503;
          res.end(JSON.stringify({ status: 'not_ready' }));
        });
    });
  };

  return {
    name: 'health-probes',
    configureServer(server) {
      attach(server.middlewares, server.config.mode, server.config.root);
    },
    configurePreviewServer(server) {
      attach(server.middlewares, server.config.mode, server.config.root);
    },
  };
}

export default defineConfig({
  plugins: [react(), aiProxyPlugin(), healthProbePlugin()],
  server: {
    host: '127.0.0.1',
    port: 5173,
  },
  preview: {
    host: '127.0.0.1',
    port: 4173,
  },
  build: {
    target: 'es2020',
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three', '@react-three/fiber'],
          // Framework and data clients change far less often than product code,
          // so they keep their own long-lived chunks.
          react: ['react', 'react-dom', 'react-router-dom'],
          supabase: ['@supabase/supabase-js'],
        },
      },
    },
  },
});
