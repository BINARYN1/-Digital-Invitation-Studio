/**
 * Sharing preview for one published invitation.
 *
 * Serverless function for Node hosts (Vercel-style `api/` folder). It answers
 * with a small HTML document that carries the Open Graph tags crawlers read,
 * then sends the visitor to the real app. Only published invitations are
 * exposed — a draft returns 404 with `noindex`.
 *
 * Required server environment:
 *   SUPABASE_URL, SUPABASE_ANON_KEY (or the VITE_* names), SITE_URL
 *
 * The anon key is used read-only and is subject to RLS: the `invitations`
 * policy lets anyone read published rows only.
 */

interface HeadersLike {
  [key: string]: string | string[] | undefined;
  'user-agent'?: string | string[];
  'x-forwarded-host'?: string | string[];
  host?: string | string[];
}

interface RequestLike {
  query?: Record<string, string | string[] | undefined>;
  url?: string;
  headers?: HeadersLike;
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
    address?: string;
    message?: string;
    photos?: unknown;
  };
  design?: { photos?: Record<string, string> };
}

const SLUG_RE = /^[a-z0-9](?:[a-z0-9-]{0,78}[a-z0-9])?$/;
const CRAWLER_RE =
  /TelegramBot|WhatsApp|facebookexternalhit|Twitterbot|Discordbot|Slackbot|LinkedInBot|Googlebot|bingbot|Applebot|Pinterest|redditbot|SkypeUriPreview|Embedly|vkShare|W3C_Validator/i;

function env(name: string, fallback = ''): string {
  const value = process.env[name] ?? process.env[`VITE_${name}`] ?? fallback;
  return String(value ?? '').trim();
}

function first(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value) ?? '';
}

/** Host header values are only accepted in a plain hostname[:port] shape. */
function validHost(value: string): boolean {
  if (!value || value.length > 253) return false;
  return /^[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?(?::\d{1,5})?$/i.test(value);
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

function safeImage(candidate: string | undefined, fallback: string, site: string): string {
  if (candidate) {
    const value = candidate.trim();
    if (!value) return fallback;
    // Already a full HTTP URL — use directly.
    if (/^https?:\/\//i.test(value)) return value;
    // Relative path — resolve against the site origin.
    if (value.startsWith('/')) return `${site}${value}`;
    // Relative path without leading slash.
    return `${site}/${value}`;
  }
  return fallback;
}

function fail(res: ResponseLike, code: number, message: string): void {
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.status(code).send(message);
}

export default async function handler(req: RequestLike, res: ResponseLike): Promise<void> {
  const raw = req.query?.slug;
  const rawSlug = (Array.isArray(raw) ? raw[0] : raw) ?? '';
  const slug = rawSlug.trim().toLowerCase();
  const configuredSite = (env('SITE_URL') || env('PUBLIC_SITE_URL')).replace(/\/$/, '');
  const host = first(req.headers?.['x-forwarded-host']) || first(req.headers?.host);
  const site = (
    configuredSite || (host && validHost(host) ? `https://${host}` : '') || 'https://taklifnoma.studio'
  ).replace(/\/$/, '');

  if (!slug || !SLUG_RE.test(slug)) {
    fail(res, 400, 'Bad slug');
    return;
  }

  const base = env('SUPABASE_URL');
  const key = env('SUPABASE_ANON_KEY');
  if (!base || !key) {
    fail(res, 500, 'Server is not configured');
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
      fail(res, 502, 'Upstream error');
      return;
    }
    const rows = (await response.json()) as InvitationRow[];
    row = rows[0] ?? null;
  } catch {
    fail(res, 502, 'Upstream unreachable');
    return;
  }

  if (!row) {
    fail(res, 404, 'Not found');
    return;
  }

  const query = req.query ?? {};
  const requestPath = `${req.url ?? ''}`;
  const noindex = first(query.noindex) === '1' || requestPath.includes('/g/');
  const userAgent = first(req.headers?.['user-agent']);
  const isCrawler = CRAWLER_RE.test(userAgent);

  const content = row.content ?? {};
  const names = [content.firstName, content.secondName].filter(Boolean).join(' va ');
  const eventTitle = content.eventTitle || row.title;
  const title = clamp(names ? `${names} — ${eventTitle}` : row.title || 'Taklifnoma', 80);
  const when = [content.dateISO, content.timeText].filter(Boolean).join(' · ');
  const description = clamp(
    [when, content.venue, content.message].filter(Boolean).join(' · ') || row.title,
    180,
  );
  const image = safeImage(row.design?.photos?.cover, `${site}/images/og-default.jpg`, site);
  const canonical = `${site}/i/${encodeURIComponent(row.slug)}`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: title,
    startDate: content.dateISO || undefined,
    description,
    url: noindex ? undefined : canonical,
    image,
    eventStatus: 'https://schema.org/EventScheduled',
    organizer: { '@type': 'Organization', name: 'Taklifnoma Studio', url: `${site}/` },
    location: content.venue
      ? {
          '@type': 'Place',
          name: content.venue,
          address: content.address || undefined,
        }
      : undefined,
  };

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('X-Robots-Tag', noindex ? 'noindex, nofollow' : 'index, follow');
  res.setHeader('Cache-Control', noindex ? 'private, no-store' : 'public, max-age=300, s-maxage=900');
  if (!noindex) res.setHeader('Link', `<${canonical}>; rel="canonical"`);

  const redirect = !noindex && !isCrawler;
  // Always redirect to the same origin. A configured SITE_URL is used for
  // canonical/Open Graph URLs, while the browser redirect never trusts a header
  // host (which could otherwise turn this route into an open redirect).
  const redirectPath = `/i/${encodeURIComponent(row.slug)}`;
  const redirectScript = redirect
    ? `<script>window.location.replace(${JSON.stringify(redirectPath).replace(/</g, '\\u003c')});</script>`
    : '';

  res.status(200).send(`<!doctype html>
<html lang="uz">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(description)}" />
<meta name="robots" content="${noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large'}" />
${noindex ? '' : `<link rel="canonical" href="${escapeHtml(canonical)}" />`}
<meta property="og:type" content="article" />
<meta property="og:site_name" content="Taklifnoma Studio" />
<meta property="og:title" content="${escapeHtml(title)}" />
<meta property="og:description" content="${escapeHtml(description)}" />
<meta property="og:url" content="${escapeHtml(noindex ? '' : canonical)}" />
<meta property="og:image" content="${escapeHtml(image)}" />
<meta property="og:image:secure_url" content="${escapeHtml(image)}" />
<meta property="og:image:type" content="image/jpeg" />
<meta property="og:locale" content="uz_UZ" />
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
    <p><a href="${escapeHtml(canonical)}">Taklifnomani ochish</a></p>
  </div>
</main>
${redirectScript}
</body>
</html>`);
}
