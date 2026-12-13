/** Collision-resistant, URL-safe identifiers. */
export function uid(prefix = ''): string {
  const random =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 10)
      : Math.random().toString(36).slice(2, 12);
  return `${prefix}${random}`;
}

const SLUG_SAFE = /[^a-z0-9-]/g;

/** Build a readable slug such as `aziza-sardor-nikoh`. */
export function slugify(input: string, fallback = 'taklifnoma'): string {
  const base = input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/['’`]/g, '')
    .replace(/\s+/g, '-')
    .replace(SLUG_SAFE, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return base || fallback;
}

/** Append a short suffix so shared links stay unique. */
export function uniqueSlug(base: string): string {
  return `${slugify(base, 'taklifnoma')}-${uid().slice(0, 4)}`;
}

export function token(length = 8): string {
  const alphabet = 'abcdefghijkmnopqrstuvwxyz23456789';
  const bytes = new Uint8Array(length);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) crypto.getRandomValues(bytes);
  else for (let i = 0; i < length; i += 1) bytes[i] = Math.floor(Math.random() * 256);
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('');
}
