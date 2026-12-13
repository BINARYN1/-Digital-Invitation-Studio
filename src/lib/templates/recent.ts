/**
 * Recently viewed templates.
 *
 * Stored on this device only. It is a convenience list, not analytics: nothing
 * is sent anywhere and the list never leaves the browser.
 */
const KEY = 'taklifnoma.recent-templates';
const LIMIT = 8;

export function readRecentTemplates(): string[] {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const value = JSON.parse(raw) as unknown;
    if (!Array.isArray(value)) return [];
    return value.filter((entry): entry is string => typeof entry === 'string').slice(0, LIMIT);
  } catch {
    return [];
  }
}

export function recordRecentTemplate(id: string): void {
  try {
    const next = [id, ...readRecentTemplates().filter((entry) => entry !== id)].slice(0, LIMIT);
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* private mode: the rail simply stays empty */
  }
}
