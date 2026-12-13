/**
 * Local, loopback-only sink for the browser video recorder.
 *
 * The recorder page POSTs a WebM blob here; it is written into
 * public/media/<name>.webm. Only simple file names inside that folder are
 * accepted, so the endpoint cannot be pointed at another path.
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const mediaDir = path.join(root, 'public', 'media');
fs.mkdirSync(mediaDir, { recursive: true });

const PORT = 4545;

http
  .createServer((req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Headers', 'content-type');
    if (req.method === 'OPTIONS') {
      res.writeHead(204).end();
      return;
    }
    if (req.method !== 'POST') {
      res.writeHead(405).end('POST only');
      return;
    }

    const url = new URL(req.url ?? '/', `http://127.0.0.1:${PORT}`);
    const name = url.searchParams.get('name') ?? '';
    if (!/^[a-z0-9-]+\.(webm|mp4)$/.test(name)) {
      res.writeHead(400).end('bad name');
      return;
    }

    const chunks = [];
    req.on('data', (chunk) => chunks.push(chunk));
    req.on('end', () => {
      const target = path.join(mediaDir, name);
      fs.writeFileSync(target, Buffer.concat(chunks));
      const size = fs.statSync(target).size;
      console.log(`saved ${target} (${size} bytes)`);
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ ok: true, name, size }));
    });
  })
  .listen(PORT, '127.0.0.1', () => {
    console.log(`video writer listening on http://127.0.0.1:${PORT}`);
  });
