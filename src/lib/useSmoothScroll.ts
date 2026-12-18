import { useEffect } from 'react';
import type Lenis from 'lenis';

/**
 * Lenis smooth scrolling, started once for the guest page.
 *
 * Desktop wheel scrolling gets the smooth lerp. Touch screens keep native
 * scrolling (`syncTouch: false`, and the hook does not start at all for a
 * coarse pointer), and reduced-motion, save-data or low-power devices keep
 * plain native scroll. That keeps every scroll animation matched to what the
 * device can actually do.
 *
 * The same pattern the Muzey site uses: Lenis drives the scroll, GSAP's ticker
 * drives Lenis, and every Lenis scroll frame updates ScrollTrigger. Nothing
 * else touches `requestAnimationFrame`, and `ScrollTrigger.refresh()` is never
 * called by hand — a refresh while Lenis is running resets the trigger progress
 * and can freeze a scroll-driven film on its first frame.
 *
 * The instance is shared, so two components never start two loops.
 */

type LenisInstance = Lenis;

type NavigatorWithHints = Navigator & {
  deviceMemory?: number;
  connection?: { saveData?: boolean; effectiveType?: string };
};

let instance: LenisInstance | null = null;
let starting: Promise<void> | null = null;
let users = 0;
let detach: (() => void) | null = null;

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

/** Native scroll is faster and more reliable on touch and weak devices. */
function canSmoothScroll(): boolean {
  if (typeof window === 'undefined') return false;
  if (window.matchMedia(REDUCED_MOTION).matches) return false;
  if (window.matchMedia('(pointer: coarse)').matches) return false;
  const nav = navigator as NavigatorWithHints;
  if (nav.connection?.saveData) return false;
  if (/^slow-2g$|^2g$/i.test(nav.connection?.effectiveType ?? '')) return false;
  if ((nav.hardwareConcurrency ?? 4) <= 2) return false;
  if (typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 2) return false;
  return true;
}

async function start(): Promise<void> {
  if (instance) return;
  if (starting) return starting;

  const run = async () => {
    try {
      const [lenisModule, gsapModule, triggerModule] = await Promise.all([
        import('lenis'),
        import('gsap'),
        import('gsap/ScrollTrigger'),
      ]);
      // The caller may have unmounted or the device may have switched to
      // reduced motion while the chunks were loading.
      if (instance || users === 0 || !canSmoothScroll()) return;

      const LenisClass = lenisModule.default;
      const gsap = gsapModule.default;
      const { ScrollTrigger } = triggerModule;
      gsap.registerPlugin(ScrollTrigger);
      // Mobile browser bars resize the viewport; do not refresh triggers on
      // that vertical-only change.
      ScrollTrigger.config({ ignoreMobileResize: true });

      const lenis = new LenisClass({
        lerp: 0.1,
        wheelMultiplier: 1,
        smoothWheel: true,
        syncTouch: false,
        gestureOrientation: 'vertical',
        autoResize: true,
        respectReducedMotion: true,
      });

      const onScroll = () => ScrollTrigger.update();
      lenis.on('scroll', onScroll);

      const tick = (time: number) => {
        lenis.raf(time * 1000);
      };
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);

      // A restored tab or a browser refresh can change the page height while
      // the tab is hidden. Re-measure before the user continues scrolling.
      const onVisibility = () => {
        if (document.hidden) return;
        lenis.resize();
        ScrollTrigger.update();
      };
      document.addEventListener('visibilitychange', onVisibility);

      instance = lenis;
      detach = () => {
        document.removeEventListener('visibilitychange', onVisibility);
        lenis.off('scroll', onScroll);
        gsap.ticker.remove(tick);
        gsap.ticker.lagSmoothing(500, 33);
        lenis.destroy();
        instance = null;
      };
    } finally {
      starting = null;
    }
  };
  const pending = run();
  starting = pending;
  return pending;
}

export function useSmoothScroll(active = true) {
  useEffect(() => {
    if (!active) return;
    if (typeof window === 'undefined') return;

    const motion = window.matchMedia(REDUCED_MOTION);
    let held = false;

    const acquire = () => {
      if (held || !canSmoothScroll()) return;
      held = true;
      users += 1;
      void start().catch(() => undefined);
    };

    const release = () => {
      if (!held) return;
      held = false;
      users = Math.max(0, users - 1);
      if (users === 0 && detach) {
        detach();
        detach = null;
      }
    };

    const sync = () => {
      if (canSmoothScroll()) acquire();
      else release();
    };

    sync();
    motion.addEventListener('change', sync);

    return () => {
      motion.removeEventListener('change', sync);
      release();
    };
  }, [active]);
}
