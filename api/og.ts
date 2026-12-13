/**
 * Sharing preview for one published invitation.
 *
 * This is a serverless function for hosts that run Node (Vercel-style `api/`
 * folder). It answers with a small HTML document that carries the Open Graph
 * tags crawlers read, then sends the visitor to the real app. Only published
 * invitations are exposed — a draft returns 404.
 *
 * Required server environment:
 *   SUPABASE_URL, SUPABASE_ANON_KEY (or the VITE_* names), SITE_URL
 *
 * The anon key is used read-only and is subject to RLS: the `invitations`
 * policy lets anyone read published rows only.
 */

interface RequestLike {
  query?: Record<string, string | string[] | undefined>;
  url?: string;
}

interface ResponseLike {
  status: (code: number) => ResponseLike;
  setHeader: (name: string, value: string) => void;
  send: (body: string) => void;
  end: () => void;
}

interface InvitationRow {
  slug: string;
  title: string;
  content: {
    firstName?: string;
    secondName?: string;
    eventTitle?: string;
    dateISO?: string;
    timeText?: string;
    venue?: string;
    message?: string;
    photos?: unknown;
  };
  design?: { photos?: Record<string, string> };
}

function env(name: string, fallback = ''): string {
  const value = process.env[name] ?? process.env[`VITE_${name}`] ?? fallback;
  return String(value ?? '').trim();
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function clamp(value: string, max: number): string {
  const clean = value.replace(/\s+/g, ' ').trim();
  return clean.length > max ? `${clean.slice(0, max - 1)}…` : clean;
}

export default async function handler(req: RequestLike, res: ResponseLike): Promise<void> {
  const raw = req.query?.slug;
  const slug = Array.isArray(raw) ? raw[0] : raw;
  const site = (env('SITE_URL') || 'https://taklifnoma.studio').replace(/\/$/, '');

  if (!slug || !/^[a-z0-9-]{1,120}$/i.test(slug)) {
    res.status(400).send('Bad slug');
    return;
  }

  const base = env('SUPABASE_URL');
  const key = env('SUPABASE_ANON_KEY');
  if (!base || !key) {
    res.status(500).send('Server is not configured');
    return;
  }

  const endpoint = `${base}/rest/v1/invitations?slug=eq.${encodeURIComponent(
    slug,
  )}&status=eq.published&select=slug,title,content,design&limit=1`;

  let row: InvitationRow | null = null;
  try {
    const response = await fetch(endpoint, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
    });
    if (!response.ok) {
      res.status(502).send('Upstream error');
      return;
    }
    const rows = (await response.json()) as InvitationRow[];
    row = rows[0] ?? null;
  } catch {
    res.status(502).send('Upstream unreachable');
    return;
  }

  if (!row) {
    res.status(404).send('Not found');
    return;
  }

  const content = row.content ?? {};
  const names = [content.firstName, content.secondName].filter(Boolean).join(' va ');
  const title = names ? `${names} — ${content.eventTitle ?? row.title}` : row.title;
  const when = [content.dateISO, content.timeText].filter(Boolean).join(' · ');
  const description = clamp(
    [when, content.venue, content.message].filter(Boolean).join(' · '),
    180,
  );
  const image = row.design?.photos?.cover && /^https?:\/\//i.test(row.design.photos.cover)
    ? row.design.photos.cover
    : `${site}/images/og-default.jpg`;
  const url = `${site}/i/${encodeURIComponent(row.slug)}`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: title,
    startDate: content.dateISO ?? undefined,
    location: content.venue ? { '@type': 'Place', name: content.venue } : undefined,
    description,
    url,
    image,
  };

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=900');
  res.status(200).send(`<!doctype html>
<html lang="uz">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(description)}" />
<link rel="canonical" href="${escapeHtml(url)}" />
<meta property="og:type" content="article" />
<meta property="og:site_name" content="Taklifnoma Studio" />
<meta property="og:title" content="${escapeHtml(title)}" />
<meta property="og:description" content="${escapeHtml(description)}" />
<meta property="og:url" content="${escapeHtml(url)}" />
<meta property="og:image" content="${escapeHtml(image)}" />
<meta property="og:locale" content="uz" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="${escapeHtml(title)}" />
<meta name="twitter:description" content="${escapeHtml(description)}" />
<meta name="twitter:image" content="${escapeHtml(image)}" />
<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>
<style>html,body{margin:0;height:100%;background:#faf8f4;color:#14120f;font-family:Georgia,serif}main{min-height:100%;display:grid;place-items:center;text-align:center;padding:24px}a{color:#7c5a3e}</style>
</head>
<body>
<main>
  <div>
    <p style="letter-spacing:.3em;text-transform:uppercase;font-size:12px;color:#8a8175">Taklifnoma</p>
    <h1 style="font-weight:400;font-size:32px;margin:12px 0">${escapeHtml(title)}</h1>
    <p style="color:#4a443c">${escapeHtml(description)}</p>
    <p><a href="${escapeHtml(url)}">Taklifnomani ochish</a></p>
  </div>
</main>
</body>
</html>`);
}
