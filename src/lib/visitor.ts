/**
 * A random, session-scoped visitor id.
 *
 * It exists so "unique visitors" means something: ten reloads in one visit are
 * one visitor, while a returning guest is counted again. It is deliberately
 * *not* a fingerprint — random bytes in sessionStorage, no canvas, no IP, no
 * user agent, gone when the tab closes.
 */
const KEY = 'taklifnoma.visitor';

export function visitorId(): string {
  try {
    const existing = window.sessionStorage.getItem(KEY);
    if (existing) return existing;
    const bytes = new Uint8Array(8);
    window.crypto.getRandomValues(bytes);
    const id = `v_${Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')}`;
    window.sessionStorage.setItem(KEY, id);
    return id;
  } catch {
    // Private mode or storage disabled: count this page view on its own.
    return `v_${Date.now().toString(36)}`;
  }
}
