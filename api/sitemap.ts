/**
 * Sitemap of the public catalogue and every published invitation.
 *
 * Serverless function for Node hosts (`api/` folder). Drafts are excluded by
 * the query and by the RLS policy; nothing private reaches the file.
 */

interface RequestLike {
  url?: string;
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

function env(name: string): string {
  return String(process.env[name] ?? process.env[`VITE_${name}`] ?? '').trim();
}

function xmlEscape(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export default async function handler(_req: RequestLike, res: ResponseLike): Promise<void> {
  const site = (env('SITE_URL') || 'https://taklifnoma.studio').replace(/\/$/, '');
  const base = env('SUPABASE_URL');
  const key = env('SUPABASE_ANON_KEY');

  const urls: { loc: string; lastmod?: string }[] = [
    { loc: `${site}/` },
    { loc: `${site}/shablonlar` },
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
          urls.push({ loc: `${site}/i/${row.slug}`, lastmod: row.updated_at.slice(0, 10) });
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
      }</url>`,
  )
  .join('\n')}
</urlset>`;

  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=600, s-maxage=3600');
  res.status(200).send(body);
}
