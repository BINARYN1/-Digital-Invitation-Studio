/**
 * URL allow-list for anything a host types into an invitation.
 *
 * The studio stores free text (gallery links, film URLs, guest contacts), so
 * every such value is checked once more at render time. A `javascript:` or
 * `data:text/html` URL never reaches an `href` or a media element.
 */

export type UrlKind = 'link' | 'image' | 'video';

const IMAGE_PREFIXES = ['data:image/jpeg;', 'data:image/png;', 'data:image/webp;', 'data:image/gif;'];

/** Removes leading and embedded control characters that browsers ignore in schemes. */
function normalize(raw: string): string {
  return raw.replace(/[\u0000-\u0020\u007f]+/g, '').trim();
}

export function isSafeUrl(raw: string | undefined | null, kind: UrlKind = 'link'): boolean {
  if (!raw) return false;
  const value = normalize(raw);
  if (value.length === 0 || value.length > 4096) return false;

  const lower = value.toLowerCase();

  if (kind === 'image') {
    if (IMAGE_PREFIXES.some((prefix) => lower.startsWith(prefix))) return true;
    if (lower.startsWith('blob:')) return true;
    // Local media library reference: short, validated id, never a raw path.
    if (/^media:[A-Za-z0-9_-]{4,64}$/.test(value)) return true;
  }
  if (kind === 'video' && (lower.startsWith('blob:') || lower.startsWith('data:video/'))) {
    return true;
  }
  if (!/^https?:\/\//i.test(value)) return false;

  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return false;
    if (!url.hostname || url.username || url.password) return false;
    return true;
  } catch {
    return false;
  }
}

/** Returns the normalized URL when it is allowed, otherwise null. */
export function safeUrl(raw: string | undefined | null, kind: UrlKind = 'link'): string | null {
  if (!isSafeUrl(raw, kind)) return null;
  return normalize(raw as string);
}

/** Keeps only safe gallery entries, so one bad link cannot break the page. */
export function safeList(values: string[] | undefined, kind: UrlKind = 'image'): string[] {
  return (values ?? []).filter((value) => isSafeUrl(value, kind));
}

/** A phone number that is safe inside a `tel:` link. */
export function safePhone(raw: string | undefined | null): string | null {
  if (!raw) return null;
  const cleaned = raw.replace(/[^\d+]/g, '');
  return cleaned.replace(/\D/g, '').length >= 5 ? cleaned : null;
}
