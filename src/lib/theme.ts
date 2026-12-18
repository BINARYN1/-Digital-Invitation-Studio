import type { ThemePreference } from './types';

/**
 * Applies the account's colour theme to the document root.
 * The tokens in `tokens.css` read `html[data-theme='dark']`, so every page
 * (dashboard, editor sidebar, settings) follows the same choice.
 */
export function resolveTheme(preference: ThemePreference | undefined): 'light' | 'dark' {
  if (preference === 'dark') return 'dark';
  if (preference === 'light') return 'light';
  if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
}

export function applyThemePreference(preference: ThemePreference | undefined): 'light' | 'dark' {
  const resolved = resolveTheme(preference);
  if (typeof document !== 'undefined') {
    const root = document.documentElement;
    root.dataset.theme = resolved;
    root.dataset.themePreference = preference ?? 'system';
    root.style.colorScheme = resolved;
  }
  return resolved;
}
