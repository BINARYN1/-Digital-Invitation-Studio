import { useEffect } from 'react';
import type Lenis from 'lenis';

/**
 * Lenis smooth scrolling, started once for the guest page.
 *
 * The same pattern the Muzey site uses: Lenis drives the scroll, GSAP's ticker
 * drives Lenis, and every Lenis scroll frame updates ScrollTrigger. Nothing
 * else touches `requestAnimationFrame`, and `ScrollTrigger.refresh()` is never
 * called by hand — a refresh while Lenis is running resets the trigger progress
 * and can freeze a scroll-driven film on its first frame.
 *
 * It is skipped for reduced motion, and with a tall/preview container the
 * caller can switch it off. The instance is shared, so two components never
 * start two loops.
 */

type LenisInstance = Lenis;

let instance: LenisInstance | null = null;
let starting: Promise<void> | null = null;
let users = 0;
let detach: (() => void) | null = null;

async function start(): Promise<void> {
  if (instance) return;
  if (starting) return starting;

  starting = (async () => {
    const [lenisModule, gsapModule, triggerModule] = await Promise.all([
      import('lenis'),
      import('gsap'),
      import('gsap/ScrollTrigger'),
    ]);
    if (instance || users === 0) return;

    const LenisClass = lenisModule.default;
    const gsap = gsapModule.default;
    const { ScrollTrigger } = triggerModule;
    gsap.registerPlugin(ScrollTrigger);

    const lenis = new LenisClass({
      lerp: 0.1,
      wheelMultiplier: 1,
      smoothWheel: true,
      syncTouch: false,
      gestureOrientation: 'vertical',
    });

    const onScroll = () => ScrollTrigger.update();
    lenis.on('scroll', onScroll);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    instance = lenis;
    detach = () => {
      lenis.off('scroll', onScroll);
      gsap.ticker.remove(tick);
      gsap.ticker.lagSmoothing(500, 33);
      lenis.destroy();
      instance = null;
    };
  })();

  try {
    await starting;
  } finally {
    starting = null;
  }
}

export function useSmoothScroll(active = true) {
  useEffect(() => {
    if (!active) return;
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    users += 1;
    void start().catch(() => undefined);

    return () => {
      users = Math.max(0, users - 1);
      if (users === 0 && detach) {
        detach();
        detach = null;
      }
    };
  }, [active]);
}
