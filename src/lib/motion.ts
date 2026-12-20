import { useEffect, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { MotionPreset } from './opening-experiences';

/**
 * Shared GSAP setup for the invitation openings.
 *
 * All timelines are created inside `gsap.context()` in the component that owns
 * the scene, and reverted on cleanup. No infinite ambient tween is created
 * here: a film may loop as a <video>, but the motion layer has a finite start
 * and end so that ScrollTriggers and listeners never survive a route change.
 */
if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

export { gsap, ScrollTrigger };

export interface MotionPresetTokens {
  from: gsap.TweenVars;
  to: gsap.TweenVars;
  ease: string;
  duration: number;
  stagger: number;
}

const TO_VISIBLE: gsap.TweenVars = {
  x: 0,
  y: 0,
  scale: 1,
  rotation: 0,
  rotationX: 0,
  rotationY: 0,
  scaleY: 1,
  autoAlpha: 1,
  clipPath: 'inset(0% 0% 0% 0%)',
};

export const MOTION_PRESETS: Record<MotionPreset, MotionPresetTokens> = {
  bloom: {
    from: { y: 28, autoAlpha: 0, scale: 0.96, transformOrigin: '50% 100%' },
    to: { ...TO_VISIBLE },
    ease: 'power3.out',
    duration: 1.05,
    stagger: 0.09,
  },
  crown: {
    from: { y: 24, autoAlpha: 0, clipPath: 'inset(0% 0% 100% 0%)' },
    to: { ...TO_VISIBLE },
    ease: 'power2.out',
    duration: 1.2,
    stagger: 0.11,
  },
  drift: {
    from: { x: -20, y: 16, autoAlpha: 0 },
    to: { ...TO_VISIBLE },
    ease: 'power2.out',
    duration: 1.1,
    stagger: 0.08,
  },
  cinematic: {
    from: { y: 36, autoAlpha: 0, scale: 1.02 },
    to: { ...TO_VISIBLE },
    ease: 'power3.out',
    duration: 1.2,
    stagger: 0.1,
  },
  type: {
    from: { x: -22, y: 6, autoAlpha: 0, clipPath: 'inset(0% 100% 0% 0%)' },
    to: { ...TO_VISIBLE },
    ease: 'expo.out',
    duration: 0.95,
    stagger: 0.07,
  },
  paper: {
    from: { y: 20, autoAlpha: 0, rotation: -1.2, transformOrigin: '50% 100%' },
    to: { ...TO_VISIBLE },
    ease: 'power2.out',
    duration: 1.1,
    stagger: 0.09,
  },
  line: {
    from: { y: 12, autoAlpha: 0 },
    to: { ...TO_VISIBLE },
    ease: 'power2.out',
    duration: 0.8,
    stagger: 0.06,
  },
  page: {
    from: { y: 26, autoAlpha: 0, rotationY: -8, transformOrigin: '0% 50%' },
    to: { ...TO_VISIBLE },
    ease: 'power2.out',
    duration: 1.15,
    stagger: 0.09,
  },
  flap: {
    from: { y: 22, autoAlpha: 0, scaleY: 0.94, transformOrigin: '50% 100%' },
    to: { ...TO_VISIBLE },
    ease: 'power2.out',
    duration: 1.1,
    stagger: 0.09,
  },
  glass: {
    from: { y: 14, autoAlpha: 0, scale: 0.985, xPercent: 2 },
    to: { ...TO_VISIBLE, xPercent: 0 },
    ease: 'power2.out',
    duration: 1.0,
    stagger: 0.08,
  },
};

export function motionPreset(preset: MotionPreset): MotionPresetTokens {
  return MOTION_PRESETS[preset];
}

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export function prefersSaveData(): boolean {
  if (typeof navigator === 'undefined') return false;
  const connection = (
    navigator as unknown as { connection?: { saveData?: boolean } }
  ).connection;
  return Boolean(connection?.saveData);
}

/** Small subscription hook used for responsive source selection. */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(
    () => typeof window !== 'undefined' && window.matchMedia(query).matches,
  );
  useEffect(() => {
    const list = window.matchMedia(query);
    const sync = () => setMatches(list.matches);
    sync();
    list.addEventListener('change', sync);
    return () => list.removeEventListener('change', sync);
  }, [query]);
  return matches;
}

/** Tracks document visibility so offscreen films never keep playing. */
export function usePageVisible(): boolean {
  const [visible, setVisible] = useState(
    () => typeof document === 'undefined' || document.visibilityState !== 'hidden',
  );
  useEffect(() => {
    const sync = () => setVisible(document.visibilityState !== 'hidden');
    document.addEventListener('visibilitychange', sync);
    return () => document.removeEventListener('visibilitychange', sync);
  }, []);
  return visible;
}

/**
 * Responsive motion helper: builds alternating timelines for desktop and
 * phone, and falls back to a static state when the visitor prefers reduced
 * motion. Return the revert function from the owning GSAP context.
 */
export function scopedMatchMedia(
  scope: Element | null,
  builders: {
    desktop: () => void;
    mobile: () => void;
    reduced?: () => void;
  },
): () => void {
  if (!scope) return () => undefined;
  const mm = gsap.matchMedia(scope);
  mm.add(
    {
      reduce: '(prefers-reduced-motion: reduce)',
      phone: '(max-width: 720px)',
      desktop: '(min-width: 721px)',
    },
    (context) => {
      const conditions = context.conditions as {
        reduce?: boolean;
        phone?: boolean;
        desktop?: boolean;
      };
      if (conditions.reduce) {
        builders.reduced?.();
        return;
      }
      if (conditions.phone) builders.mobile();
      else if (conditions.desktop) builders.desktop();
    },
  );
  return () => mm.revert();
}
