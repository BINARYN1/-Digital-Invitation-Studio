/**
 * Sitemap of the public catalogue and every published invitation.
 *
 * Serverless function for Node hosts (`api/` folder). Drafts are excluded by
 * the query and by the RLS policy; nothing private reaches the file.
 */

import sitemapPaths from '../src/lib/templates/sitemap-paths.json';

interface RequestLike {
  url?: string;
  headers?: Record<string, string | string[] | undefined>;
}

interface ResponseLike {
  status: (code: number) => ResponseLike;
  setHeader: (name: string, value: string) => void;
  send: (body: string) => void;
}

interface Row {
  slug: string;
  updated_at: string;
}

const SLUG_RE = /^[a-z0-9](?:[a-z0-9-]{0,78}[a-z0-9])?$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function env(name: string): string {
  return String(process.env[name] ?? process.env[`VITE_${name}`] ?? '').trim();
}

function xmlEscape(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export default async function handler(req: RequestLike, res: ResponseLike): Promise<void> {
  const configured = env('SITE_URL').replace(/\/$/, '');
  const hostHeader = req.headers?.host;
  const host = Array.isArray(hostHeader) ? hostHeader[0] : hostHeader;
  const site = (configured || (host ? `https://${host}` : '') || 'https://taklifnoma.studio').replace(
    /\/$/,
    '',
  );
  const base = env('SUPABASE_URL');
  const key = env('SUPABASE_ANON_KEY');

  const urls: { loc: string; lastmod?: string; changefreq?: string }[] = [
    { loc: `${site}/`, changefreq: 'weekly' },
    { loc: `${site}/shablonlar`, changefreq: 'weekly' },
    ...sitemapPaths.categories.map((id) => ({
      loc: `${site}/kategoriya/${encodeURIComponent(id)}`,
      changefreq: 'weekly',
    })),
    ...sitemapPaths.templates.map((id) => ({
      loc: `${site}/shablon/${encodeURIComponent(id)}`,
      changefreq: 'monthly',
    })),
    { loc: `${site}/maxfiylik`, changefreq: 'yearly' },
    { loc: `${site}/shartlar`, changefreq: 'yearly' },
  ];

  if (base && key) {
    try {
      const response = await fetch(
        `${base}/rest/v1/invitations?status=eq.published&select=slug,updated_at&order=updated_at.desc&limit=5000`,
        { headers: { apikey: key, Authorization: `Bearer ${key}` } },
      );
      if (response.ok) {
        const rows = (await response.json()) as Row[];
        rows.forEach((row) => {
          const slug = typeof row.slug === 'string' ? row.slug.trim().toLowerCase() : '';
          if (!SLUG_RE.test(slug)) return;
          const date = typeof row.updated_at === 'string' ? row.updated_at.slice(0, 10) : '';
          urls.push({
            loc: `${site}/i/${encodeURIComponent(slug)}`,
            lastmod: DATE_RE.test(date) ? date : undefined,
          });
        });
      }
    } catch {
      // A sitemap with the static routes is better than a 500 page.
    }
  }

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (item) =>
      `  <url><loc>${xmlEscape(item.loc)}</loc>${
        item.lastmod ? `<lastmod>${item.lastmod}</lastmod>` : ''
      }${item.changefreq ? `<changefreq>${item.changefreq}</changefreq>` : ''}</url>`,
  )
  .join('\n')}
</urlset>`;

  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=600, s-maxage=3600');
  res.status(200).send(body);
}
