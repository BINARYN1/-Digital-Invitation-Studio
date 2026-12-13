import { useEffect, useState } from 'react';
import { detectQuality } from '../lib/quality';

/** OS-level reduced-motion preference, watched live. */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (!window.matchMedia) return;
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handler = (event: MediaQueryListEvent) => setReduced(event.matches);
    query.addEventListener('change', handler);
    return () => query.removeEventListener('change', handler);
  }, []);

  return reduced;
}

/**
 * Legacy three-step tier kept for existing call sites. The real decision now
 * comes from `detectQuality`, which reads the GPU, WebGL version and screen
 * class instead of guessing from memory alone.
 */
export function useDeviceTier(): 'low' | 'mid' | 'high' {
  const [tier] = useState<'low' | 'mid' | 'high'>(() => {
    const quality = detectQuality();
    if (quality.tier === 'high') return 'high';
    if (quality.tier === 'balanced') return 'mid';
    return 'low';
  });

  return tier;
}

/** Tracks a media query for responsive UI logic. */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(query).matches : false,
  );

  useEffect(() => {
    if (!window.matchMedia) return;
    const list = window.matchMedia(query);
    const handler = (event: MediaQueryListEvent) => setMatches(event.matches);
    setMatches(list.matches);
    list.addEventListener('change', handler);
    return () => list.removeEventListener('change', handler);
  }, [query]);

  return matches;
}
