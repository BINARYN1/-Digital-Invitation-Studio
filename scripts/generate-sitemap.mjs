/**
 * Writes public/sitemap.xml from the committed template/category id list.
 *
 * The list is generated once from `src/lib/templates/catalog.ts` and stored in
 * `src/lib/templates/sitemap-paths.json`, so this Node script does not need to
 * import TypeScript. When templates change, refresh the JSON and run:
 *
 *   node scripts/generate-sitemap.mjs
 *
 * On Vercel, `/sitemap.xml` is served by `api/sitemap.ts`, which reads the same
 * JSON file and adds published invitations from Supabase.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const paths = JSON.parse(
  readFileSync(resolve(root, 'src/lib/templates/sitemap-paths.json'), 'utf8'),
);
const site = (process.env.SITE_URL || process.env.VITE_SITE_URL || 'https://taklifnoma.studio').replace(
  /\/$/,
  '',
);

const entries = [
  { loc: `${site}/`, priority: '1.0', changefreq: 'weekly' },
  { loc: `${site}/shablonlar`, priority: '0.9', changefreq: 'weekly' },
  ...(paths.categories ?? []).map((id) => ({
    loc: `${site}/kategoriya/${encodeURIComponent(id)}`,
    priority: '0.7',
    changefreq: 'weekly',
  })),
  ...(paths.templates ?? []).map((id) => ({
    loc: `${site}/shablon/${encodeURIComponent(id)}`,
    priority: '0.6',
    changefreq: 'monthly',
  })),
  { loc: `${site}/maxfiylik`, priority: '0.3', changefreq: 'yearly' },
  { loc: `${site}/shartlar`, priority: '0.3', changefreq: 'yearly' },
];

const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries
  .map((entry) => `  <url><loc>${entry.loc}</loc><changefreq>${entry.changefreq}</changefreq><priority>${entry.priority}</priority></url>`)
  .join('\n')}
</urlset>
`;

writeFileSync(resolve(root, 'public/sitemap.xml'), body, 'utf8');
console.log(`sitemap: ${entries.length} URLs`);
