import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

/** Stamps a unique build id and precache asset list into dist/sw.js after each build. */
const root = process.cwd();
const file = resolve(root, 'dist', 'sw.js');
if (!existsSync(file)) {
  console.error('stamp-sw: dist/sw.js not found');
  process.exit(1);
}
const assetsDir = resolve(root, 'dist', 'assets');
const assets = existsSync(assetsDir)
  ? readdirSync(assetsDir)
      .filter((name) => /\.(js|css)$/.test(name))
      .map((name) => `/assets/${name}`)
  : [];
const buildId = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
const source = readFileSync(file, 'utf8');
const stamped = source
  .replace(/__BUILD_ID__/g, buildId)
  .replace('/*__BUILD_ASSETS__*/[]', JSON.stringify(assets));
writeFileSync(file, stamped, 'utf8');
console.log(`stamp-sw: ${buildId}, ${assets.length} assets`);
