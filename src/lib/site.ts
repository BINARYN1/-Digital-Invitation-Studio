/**
 * One place for the public site address. Deployment sets `VITE_SITE_URL`; in
 * development and local use the browser origin is the honest answer.
 */
const configured = (import.meta.env.VITE_SITE_URL as string | undefined)?.trim() ?? '';

export const SITE_NAME = 'Taklifnoma Studio';

export const SITE_DESCRIPTION =
  'Premium raqamli taklifnomalar: 211 shablon, vizual muharrir, 3D ochilish, musiqa va RSVP.';

export function siteOrigin(): string {
  if (configured) return configured.replace(/\/$/, '');
  if (typeof window !== 'undefined') return window.location.origin;
  return 'https://taklifnoma.studio';
}

export function absoluteUrl(path: string): string {
  return `${siteOrigin()}${path.startsWith('/') ? path : `/${path}`}`;
}

/** Only http(s) images can be used by social crawlers. */
export function shareImage(candidate: string | undefined | null): string | undefined {
  if (!candidate) return undefined;
  const value = candidate.trim();
  if (!value) return undefined;
  if (/^https?:\/\//i.test(value)) return value;
  if (value.startsWith('/')) return absoluteUrl(value);
  if (value.startsWith('data:')) return undefined;
  return undefined;
}
