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
 * Lenis drives the scroll elsewhere; nothing here touches scroll position,
 * `scroll-behavior` or `ScrollTrigger.refresh()`.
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

    let cancelled = false;
    let revert: (() => void) | null = null;

    void (async () => {
      const [gsapModule, triggerModule] = await Promise.all([
        import('gsap'),
        import('gsap/ScrollTrigger'),
      ]);
      if (cancelled) return;
      const gsap = gsapModule.default;
      const { ScrollTrigger } = triggerModule;
      gsap.registerPlugin(ScrollTrigger);

      const context = gsap.context(() => {
        // 1. One entrance per section, in the family's own pattern.
        const sections = gsap.utils.toArray<HTMLElement>('.xp section', root);
        for (const section of sections) {
          const items = section.querySelectorAll<HTMLElement>('.xp-reveal > *');
          if (items.length === 0) continue;
          gsap.fromTo(items, FROM[reveal], {
            ...TO[reveal],
            duration: 0.9,
            ease: 'power3.out',
            stagger: 0.07,
            scrollTrigger: trigger(section),
          });
        }

        // 2. Photographs drift against the page inside their own crop.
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

        // 3. The closing line arrives word by word.
        const closing = root.querySelector<HTMLElement>('.xp-closing');
        if (closing) {
          const words = closing.querySelectorAll<HTMLElement>('.xp-closing__word');
          if (words.length > 0) {
            gsap.from(words, {
              y: 26,
              autoAlpha: 0,
              filter: 'blur(5px)',
              duration: 0.8,
              ease: 'power3.out',
              stagger: 0.08,
              scrollTrigger: {
                trigger: closing,
                start: 'top 82%',
                toggleActions: 'play none none reset',
              },
            });
          }
        }

        // 4. Slow parallax on the decorative layer only.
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
      }, root);

      revert = () => context.revert();
    })();

    return () => {
      cancelled = true;
      revert?.();
    };
  }, [rootRef, reveal]);
}
