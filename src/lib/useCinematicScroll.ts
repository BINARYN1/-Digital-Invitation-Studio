import { useEffect, type RefObject } from 'react';
import type { RevealPattern } from './cinematic-script';

/**
 * The scroll engine of a published invitation.
 *
 * One GSAP context owns every tween, so unmount reverts all of them at once and
 * no ScrollTrigger survives a route change. Each section gets one trigger and
 * one timeline: the heading opens through a mask, then the lines and the media
 * follow in a short stagger. Scrolling back above a section resets it, so the
 * page reads the same way in both directions.
 *
 * Lightweight devices (touch, save-data, low memory/cores) get a simple rise
 * fade with no blur, no photo parallax and no decorative scrub. Lenis drives
 * the scroll elsewhere; nothing here touches scroll position or
 * `scroll-behavior`.
 */

const FROM: Record<RevealPattern, Record<string, unknown>> = {
  rise: { y: 36, autoAlpha: 0 },
  letters: { y: 18, autoAlpha: 0, filter: 'blur(6px)' },
  mask: { y: 26, autoAlpha: 0, clipPath: 'inset(0% 0% 100% 0%)' },
  curtain: { y: 18, autoAlpha: 0, clipPath: 'inset(0% 100% 0% 0%)' },
  drift: { x: -28, autoAlpha: 0 },
  stack: { y: 56, autoAlpha: 0, scale: 0.988 },
  arch: { y: 42, autoAlpha: 0, scale: 0.975 },
};

const TO: Record<RevealPattern, Record<string, unknown>> = {
  rise: { y: 0, autoAlpha: 1 },
  letters: { y: 0, autoAlpha: 1, filter: 'blur(0px)' },
  mask: { y: 0, autoAlpha: 1, clipPath: 'inset(0% 0% 0% 0%)' },
  curtain: { y: 0, autoAlpha: 1, clipPath: 'inset(0% 0% 0% 0%)' },
  drift: { x: 0, autoAlpha: 1 },
  stack: { y: 0, autoAlpha: 1, scale: 1 },
  arch: { y: 0, autoAlpha: 1, scale: 1 },
};

const LIGHT_FROM = { y: 16, autoAlpha: 0 };
const LIGHT_TO = { y: 0, autoAlpha: 1 };

type NavigatorWithHints = Navigator & {
  deviceMemory?: number;
  connection?: { saveData?: boolean; effectiveType?: string };
};

function isLightweight(): boolean {
  const nav = navigator as NavigatorWithHints;
  if (window.matchMedia('(pointer: coarse)').matches) return true;
  if (nav.connection?.saveData) return true;
  if (/^slow-2g$|^2g$/i.test(nav.connection?.effectiveType ?? '')) return true;
  if ((nav.hardwareConcurrency ?? 4) <= 2) return true;
  if (typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 2) return true;
  return false;
}

const trigger = (section: HTMLElement) => ({
  trigger: section,
  start: 'top 82%',
  end: 'bottom 18%',
  toggleActions: 'play none none reset',
});

export function useCinematicScroll(
  rootRef: RefObject<HTMLElement | null>,
  reveal: RevealPattern,
) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const lightweight = isLightweight();
    const from = lightweight ? LIGHT_FROM : FROM[reveal];
    const to = lightweight ? LIGHT_TO : TO[reveal];
    const duration = lightweight ? 0.68 : 0.9;
    const stagger = lightweight ? 0.045 : 0.07;

    let cancelled = false;
    let revert: (() => void) | null = null;
    let cleanupExtra: (() => void) | null = null;

    void (async () => {
      const [gsapModule, triggerModule] = await Promise.all([
        import('gsap'),
        import('gsap/ScrollTrigger'),
      ]);
      if (cancelled) return;
      const gsap = gsapModule.default;
      const { ScrollTrigger } = triggerModule;
      gsap.registerPlugin(ScrollTrigger);
      ScrollTrigger.config({ ignoreMobileResize: true });

      const context = gsap.context(() => {
        // 1. One entrance per section, in the family's own pattern.
        const sections = gsap.utils.toArray<HTMLElement>('.xp section', root);
        for (const section of sections) {
          const items = section.querySelectorAll<HTMLElement>('.xp-reveal > *');
          if (items.length === 0) continue;
          gsap.fromTo(items, from, {
            ...to,
            duration,
            ease: 'power3.out',
            stagger,
            scrollTrigger: trigger(section),
          });
        }

        // 2. Photographs drift against the page inside their own crop. Skipped
        // on lightweight devices, where every scroll-driven tween costs frames.
        if (!lightweight) {
          const photos = gsap.utils.toArray<HTMLElement>('.xp-gallery__item img', root);
          for (const photo of photos) {
            gsap.fromTo(
              photo,
              { yPercent: -3.5, scale: 1.05 },
              {
                yPercent: 3.5,
                ease: 'none',
                scrollTrigger: {
                  trigger: photo.parentElement ?? photo,
                  start: 'top bottom',
                  end: 'bottom top',
                  scrub: 0.6,
                },
              },
            );
          }
        }

        // 3. The closing line arrives word by word.
        const closing = root.querySelector<HTMLElement>('.xp-closing');
        if (closing) {
          const words = closing.querySelectorAll<HTMLElement>('.xp-closing__word');
          if (words.length > 0) {
            const closingFrom = lightweight
              ? LIGHT_FROM
              : { y: 26, autoAlpha: 0, filter: 'blur(5px)' };
            gsap.from(words, {
              ...closingFrom,
              duration: lightweight ? 0.6 : 0.8,
              ease: 'power3.out',
              stagger: lightweight ? 0.05 : 0.08,
              scrollTrigger: {
                trigger: closing,
                start: 'top 82%',
                toggleActions: 'play none none reset',
              },
            });
          }
        }

        // 4. Slow parallax on the decorative layer only (desktop).
        if (!lightweight) {
          const decor = root.querySelector<HTMLElement>('.xp-decor');
          if (decor) {
            gsap.to(decor, {
              yPercent: 6,
              ease: 'none',
              scrollTrigger: {
                trigger: root,
                start: 'top top',
                end: 'bottom bottom',
                scrub: 1,
              },
            });
          }
        }
      }, root);

      // Lazy images and web fonts change the page height after the first
      // trigger pass. Re-measure on load and on real content-size changes, but
      // coalesce bursts into one frame so the scroll stays smooth.
      let refreshFrame = 0;
      let resizeObserver: ResizeObserver | null = null;
      let onLoad: (() => void) | null = null;

      const scheduleRefresh = () => {
        if (cancelled || refreshFrame) return;
        refreshFrame = window.requestAnimationFrame(() => {
          refreshFrame = 0;
          if (!cancelled) ScrollTrigger.refresh();
        });
      };

      if (typeof ResizeObserver !== 'undefined') {
        resizeObserver = new ResizeObserver(scheduleRefresh);
        resizeObserver.observe(root);
      }
      onLoad = scheduleRefresh;
      window.addEventListener('load', onLoad);
      if ('fonts' in document) {
        void document.fonts.ready
          .then(() => {
            if (!cancelled) scheduleRefresh();
          })
          .catch(() => undefined);
      }

      const refreshCleanup = () => {
        if (refreshFrame) window.cancelAnimationFrame(refreshFrame);
        refreshFrame = 0;
        resizeObserver?.disconnect();
        resizeObserver = null;
        if (onLoad) window.removeEventListener('load', onLoad);
        onLoad = null;
      };

      revert = () => context.revert();
      cleanupExtra = refreshCleanup;
    })();

    return () => {
      cancelled = true;
      revert?.();
      revert = null;
      cleanupExtra?.();
      cleanupExtra = null;
    };
  }, [rootRef, reveal]);
}
