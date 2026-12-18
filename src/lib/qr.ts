import QRCode from 'qrcode';
import { siteOrigin } from './site';

/**
 * Public invitation URLs, QR codes and share helpers.
 *
 * Every public link is built and checked here, so a share button, a QR code
 * and the copy action always point to the same real invitation page.
 */

const SLUG_RE = /^[a-z0-9](?:[a-z0-9-]{0,78}[a-z0-9])?$/;
const TOKEN_RE = /^[A-Za-z0-9_-]{6,64}$/;
const MAX_QR_TEXT = 1024;
const SAFE_SVG_START = /^<svg(?:\s|>)/i;

export function isValidInvitationSlug(slug: string | undefined | null): boolean {
  return typeof slug === 'string' && SLUG_RE.test(slug);
}

function validSlug(slug: string): string {
  const clean = (slug ?? '').trim();
  if (!isValidInvitationSlug(clean)) throw new Error('invalid_invitation_slug');
  return clean;
}

/** Real public invitation URL, for example https://site/i/aziza-sardor. */
export function publicInvitationUrl(slug: string): string {
  return `${siteOrigin()}/i/${encodeURIComponent(validSlug(slug))}`;
}

/** Real personal guest URL, for example https://site/i/aziza-sardor/g/token. */
export function guestInvitationUrl(slug: string, guestToken: string): string {
  const cleanToken = (guestToken ?? '').trim();
  if (!TOKEN_RE.test(cleanToken)) throw new Error('invalid_guest_token');
  return `${publicInvitationUrl(slug)}/g/${encodeURIComponent(cleanToken)}`;
}

/** Returns null instead of throwing when a saved slug or token is malformed. */
export function safePublicInvitationUrl(slug: string | undefined | null): string | null {
  try {
    const url = publicInvitationUrl(slug ?? '');
    return isValidPublicInvitationUrl(url) ? url : null;
  } catch {
    return null;
  }
}

export function safeGuestInvitationUrl(
  slug: string | undefined | null,
  guestToken: string | undefined | null,
): string | null {
  try {
    const url = guestInvitationUrl(slug ?? '', guestToken ?? '');
    return isValidPublicInvitationUrl(url) ? url : null;
  } catch {
    return null;
  }
}

/**
 * Blocks wrong links: other origins, drafts with query strings, private paths,
 * credentials, hashes and malformed slugs or guest tokens.
 */
export function isValidPublicInvitationUrl(raw: string | undefined | null): boolean {
  if (!raw || raw.length > 2048) return false;
  try {
    const url = new URL(raw);
    const base = new URL(siteOrigin());
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return false;
    if (url.origin !== base.origin) return false;
    if (url.username || url.password || url.search || url.hash) return false;
    const parts = url.pathname.split('/').filter(Boolean);
    if (parts[0] !== 'i' || !isValidInvitationSlug(parts[1])) return false;
    if (parts.length === 2) return true;
    return parts.length === 4 && parts[2] === 'g' && TOKEN_RE.test(parts[3]);
  } catch {
    return false;
  }
}

function assertQrText(text: string): string {
  const value = (text ?? '').trim();
  if (!value || value.length > MAX_QR_TEXT) throw new Error('invalid_qr_text');
  return value;
}

function clampSize(size: number): number {
  if (!Number.isFinite(size)) return 512;
  return Math.max(128, Math.min(2048, Math.round(size)));
}

const QR_OPTIONS = {
  margin: 4,
  errorCorrectionLevel: 'H' as const,
  color: { dark: '#14120F', light: '#FFFFFF' },
};

/** Generates a sharp PNG QR code with a full 4-module quiet zone. */
export async function qrDataUrl(text: string, size = 512): Promise<string> {
  const value = assertQrText(text);
  const png = await QRCode.toDataURL(value, { ...QR_OPTIONS, width: clampSize(size) });
  if (!png.startsWith('data:image/png;base64,')) throw new Error('qr_png_failed');
  return png;
}

/** Rejects anything that is not a plain, script-free SVG document. */
export function assertSafeSvg(svg: string): string {
  const value = (svg ?? '').trim();
  if (!value || value.length > 200_000) throw new Error('invalid_svg');
  if (!SAFE_SVG_START.test(value)) throw new Error('invalid_svg');
  if (
    /<script\b/i.test(value) ||
    /<foreignObject\b/i.test(value) ||
    /<iframe\b/i.test(value) ||
    /<object\b/i.test(value) ||
    /<embed\b/i.test(value) ||
    /<!ENTITY\b/i.test(value) ||
    /\son[a-z]+\s*=/i.test(value) ||
    /javascript:/i.test(value) ||
    /<(?:image|use|a)\b[^>]*(?:href|src)\s*=\s*["']?(?!#)/i.test(value)
  ) {
    throw new Error('unsafe_svg');
  }
  return value;
}

/** Generates a locally rendered SVG QR code and checks it before returning. */
export async function qrSvg(text: string, size = 512): Promise<string> {
  const value = assertQrText(text);
  const svg = await QRCode.toString(value, {
    ...QR_OPTIONS,
    type: 'svg',
    width: clampSize(size),
  });
  return assertSafeSvg(svg);
}

function safeFilename(filename: string, fallback: string): string {
  const clean = (filename || fallback)
    .replace(/[\u0000-\u001f\u007f\\/:*?"<>|]+/g, '-')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 120);
  return clean || fallback;
}

/** Downloads a generated QR PNG without a backend round-trip. */
export function downloadDataUrl(dataUrl: string, filename: string): void {
  if (!dataUrl || !dataUrl.startsWith('data:image/png;base64,')) {
    throw new Error('invalid_png');
  }
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = safeFilename(filename, 'taklifnoma-qr.png');
  document.body.appendChild(link);
  link.click();
  link.remove();
}

/** Downloads a checked SVG QR code from a local Blob. */
export function downloadSvg(svg: string, filename: string): void {
  const checked = assertSafeSvg(svg);
  const blob = new Blob([checked], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = safeFilename(filename, 'taklifnoma-qr.svg');
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Web Share API is available only in secure contexts on supported browsers. */
export function canUseWebShare(): boolean {
  return (
    typeof navigator !== 'undefined' &&
    typeof navigator.share === 'function' &&
    (typeof window === 'undefined' || window.isSecureContext !== false)
  );
}

/** Opens the native share sheet. Returns false when it is not available. */
export async function shareNative(data: { title: string; text?: string; url: string }): Promise<boolean> {
  if (!canUseWebShare() || !isValidPublicInvitationUrl(data.url)) return false;
  await navigator.share(data);
  return true;
}

/** Copies text, falling back to a hidden textarea when Clipboard API is blocked. */
export async function copyText(text: string): Promise<boolean> {
  if (!text) return false;
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to the textarea fallback.
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.top = '-9999px';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    area.setSelectionRange(0, text.length);
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

/** Encodes the message and URL for WhatsApp. Invalid URLs are blocked. */
export function whatsappShareUrl(url: string, text = ''): string | null {
  if (!isValidPublicInvitationUrl(url)) return null;
  const message = text.trim() ? `${text.trim()}\n${url}` : url;
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

/** Encodes the URL and message for Telegram. Invalid URLs are blocked. */
export function telegramShareUrl(url: string, text = ''): string | null {
  if (!isValidPublicInvitationUrl(url)) return null;
  const params = [`url=${encodeURIComponent(url)}`];
  if (text.trim()) params.push(`text=${encodeURIComponent(text.trim())}`);
  return `https://t.me/share/url?${params.join('&')}`;
}
