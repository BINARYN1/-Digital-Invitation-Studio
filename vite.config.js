// NOTE: Vite loads vite.config.js before vite.config.ts when both exist.
// Keep this file and vite.config.ts in sync.
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { handleAiGet, handleAiPost, originAllowed } from './api/_ai-core.ts';

const MAX_AI_BODY = 32_768;

function readBody(req, limit) {
    return new Promise((resolve, reject) => {
        const chunks = [];
        let size = 0;
        req.on('data', (chunk) => {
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
 * `api/ai.ts`. Server keys are read here (Node side) and never exposed through
 * `import.meta.env`; only VITE_* variables reach the browser bundle.
 */
function aiProxyPlugin() {
    const attach = (middlewares, mode, root) => {
        middlewares.use('/api/ai', (req, res) => {
            const send = (status, body, headers) => {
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
                    let parsed;
                    try {
                        parsed = JSON.parse(raw || '{}');
                    } catch {
                        send(400, { error: 'So‘rov JSON emas.' });
                        return;
                    }
                    const result = await handleAiPost(parsed, env);
                    send(result.status, result.body, result.headers);
                })
                .catch((error) => {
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

export default defineConfig({
    plugins: [react(), aiProxyPlugin()],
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
