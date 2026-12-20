---
name: gsap-motion-design
description: Build, review and debug GSAP motion in the Digital Invitation Studio — opening timelines, envelope/book/curtain reveals, typography entrances, ScrollTrigger film scrubbing, responsive motion, reduced-motion fallbacks and cleanup. Use before editing any opening or invitation animation.
license: MIT
metadata:
  author: taklifnoma-studio
  version: "1.0"
---

# GSAP Motion Design

GSAP (`gsap` 3.15, already installed) is the only motion engine for invitation
openings. CSS handles static layout and small hover states; it must not compete
with GSAP for the same transform/opacity properties.

## When to use

- Editing `src/components/experience/CinematicOpening.tsx`,
  `CinematicIntro.tsx`, `src/components/three/CurtainReveal.tsx`,
  `src/components/experience/InvitationExperience.tsx` or
  `src/lib/useCinematicScroll.ts`.
- Adding an opening experience, an entrance preset or a scroll effect.
- Fixing animation cleanup, stale timelines, reduced motion or jank.

## Project architecture

| File | Responsibility |
|---|---|
| `src/lib/opening-experiences.ts` | Typed experiences (`floral`, `royal`, `botanical`, `cinematic`, `editorial`, `vintage`, `minimal`, `book`, `envelope`, `glass`) and their `motion` preset. |
| `src/lib/motion.ts` | `gsap`, registered `ScrollTrigger`, `MOTION_PRESETS`, `gsap.context()` helpers, `useMediaQuery`, `usePageVisible`, `prefersReducedMotion`, `prefersSaveData`. |
| `src/components/experience/CinematicOpening.tsx` | Hero type entrance + scrub `ScrollTrigger` for the opening film. |
| `src/components/experience/CinematicIntro.tsx` | Cover entrance + leaving fade. |
| `src/components/three/CurtainReveal.tsx` | 2D curtain/floral/garden reveal timeline; calls `onOpen` on completion. |
| `src/lib/useCinematicScroll.ts` | Section reveals on the long invitation page. |

## Practical workflow

1. Identify the owning component and the experience preset it should use.
   Do not add a new universal fade.
2. Read `MOTION_PRESETS` in `src/lib/motion.ts` and decide whether an existing
   preset fits; add a new preset only when the art direction truly needs it.
3. Create every tween inside `gsap.context(() => { ... }, rootRef.current)` in
   a `useLayoutEffect` (DOM entrance) or `useEffect` (post-paint / ScrollTrigger
   that can tolerate one frame). `useLayoutEffect` prevents a flash of visible
   type before `autoAlpha: 0` is applied.
4. Derive targets from a `rootRef`, never `document.querySelector`.
5. Keep dependencies honest: `[experience.id, experience.motion, reduced]` etc.
   Reset local refs (like `shownRef`) in a separate layout effect when the
   template/scene key changes.
6. Use `ScrollTrigger` only for a real scroll relationship (film scrub, section
   reveal). Kill it by returning the context revert.
7. Let CSS hide animations only as a pre-hydration fallback; when GSAP owns an
   element, disable its CSS `animation`/`transition` in a stylesheet loaded
   after the original (see `src/styles/opening-film.css`).

### Standard component pattern

```tsx
import { useLayoutEffect, useRef } from 'react';
import { gsap, motionPreset } from '../../lib/motion';

function Opening({ experience, reduced }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const tokens = motionPreset(experience.motion);

    const ctx = gsap.context(() => {
      const title = root.querySelectorAll<HTMLElement>('.opening__title');
      if (reduced) {
        gsap.set(title, tokens.to);
        return;
      }
      const tl = gsap.timeline({ defaults: { ease: tokens.ease } });
      tl.fromTo(title, tokens.from, {
        ...tokens.to,
        duration: tokens.duration,
        stagger: tokens.stagger,
        clearProps: 'transform,clipPath',
      });
    }, root);

    return () => ctx.revert();
  }, [experience.id, experience.motion, reduced]);

  return <div ref={rootRef}>...</div>;
}
```

### Scrub pattern (film hero)

```tsx
useLayoutEffect(() => {
  const root = rootRef.current;
  if (!root || !scrubMode) return;

  const ctx = gsap.context(() => {
    const video = videoRef.current;
    if (!video) return;

    ScrollTrigger.create({
      trigger: root,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => {
        root.style.setProperty('--co-p', self.progress.toFixed(4));
        const d = video.duration;
        if (Number.isFinite(d) && d > 0) {
          const t = self.progress * Math.max(0, d - 0.05);
          if (Math.abs(video.currentTime - t) > 0.06) video.currentTime = t;
        }
      },
    });
  }, root);

  return () => ctx.revert();
}, [scrubMode, activeSource, compact]);
```

### Responsive motion

Use `gsap.matchMedia()` (or the `useMediaQuery` hook for source selection) when
desktop and phone need different timelines:

```ts
const mm = gsap.matchMedia(root);
mm.add({ reduce: '(prefers-reduced-motion: reduce)', phone: '(max-width: 720px)', desktop: '(min-width: 721px)' }, (ctx) => {
  const { reduce, phone } = ctx.conditions as { reduce?: boolean; phone?: boolean };
  if (reduce) {
    gsap.set('.opening__title', { autoAlpha: 1, y: 0 });
    return;
  }
  if (phone) {
    gsap.from('.opening__title', { y: 18, autoAlpha: 0, duration: 0.8 });
  } else {
    gsap.from('.opening__title', { y: 32, autoAlpha: 0, duration: 1.05 });
  }
});
// cleanup: mm.revert(); inside the owning context or effect cleanup
```

## GSAP rules for this project

- **Finite timelines only.** No `repeat: -1` in GSAP. A looping `<video>` is
  allowed; ambient motion is not.
- **Prefer transform and opacity.** `autoAlpha`, `x`, `y`, `scale`, `rotation`,
  `clipPath` are allowed. Do not animate `width`, `height`, `top`, `left`,
  `margin`, `font-size`.
- **No blur filters** for entrances unless an existing documented case requires
  it; blur is expensive on low-end phones.
- **Do not animate everything at once.** Stagger groups and sequence
  paper → cover layers → type → date → action.
- **Cleanup is part of the feature.** `gsap.context()` revert kills timelines
  and `ScrollTrigger`s. Remove any manual listeners in the same cleanup.
- **Reduced motion:** skip the film source and set final states immediately
  (`gsap.set(..., tokens.to)`); CSS must leave everything readable.
- **Data saver:** do not autoplay/seek video when `navigator.connection.saveData`
  is true; use the matching poster.
- **No CSS conflict:** if GSAP animates an element, disable its CSS `animation`,
  `transition` and initial hidden state in `opening-film.css`.
- **State reset:** key scene components by template/film or reset `shownRef` when
  the scene key changes so a new template never inherits the previous reveal.

## Timeline debugging

- Slow down a timeline: `tl.timeScale(0.3)` or pause at a label with
  `tl.pause('reveal')` in DevTools.
- Confirm a timeline is gone after unmount:
  `gsap.globalTimeline.getChildren().filter((t) => !t.parent)` should return to
  its previous count, and `ScrollTrigger.getAll().length` should drop back.
- Check for CSS motion hijacking GSAP: temporarily add
  `outline: 1px solid red` or inspect computed `animation-name` in DevTools.
- Log trigger progress in `onUpdate` instead of adding scroll listeners.

## Common mistakes

| Mistake | Fix |
|---|---|
| `useEffect(() => { gsap.to(...) })` without cleanup | Wrap in `gsap.context` and `revert()` on unmount. |
| Animating `.co__kicker` while CSS still has `transition: opacity 900ms` and `opacity: 0` | Add the override in `src/styles/opening-film.css` (`opacity: 1; transform: none; transition: none`). |
| Infinite decorative loops | Remove them; use finite timelines and IntersectionObserver-paused video. |
| Creating a `ScrollTrigger` with a stale trigger after template switch | Key the component and/or include source/template in effect deps; revert the context. |
| One fade for every template | Pick the `experience.motion` preset; add a new typed preset only if needed. |
| `onOpen` never fires because a timeline was killed or reduced motion skipped | Keep the reduced-motion `setTimeout` handover and call `onOpen` on the GSAP timeline's `onComplete`. |
| Adding CSS transitions on top of GSAP | Set `transition: none` for GSAP-owned elements in `opening-film.css`. |

## Verification checklist

- [ ] Every new tween is inside `gsap.context` and reverted on unmount.
- [ ] No `repeat: -1` or persistent scroll/resize listener was added.
- [ ] Reduced-motion path is immediate and readable.
- [ ] Data-saver path fetches no video.
- [ ] `ScrollTrigger.getAll()` does not grow after route changes or template switches.
- [ ] Element targets come from the component root ref.
- [ ] No layout property is animated.
- [ ] `npm run typecheck` passes.
- [ ] Checked in the browser at 360px, 390px and 1440px widths.

## References

- `src/lib/motion.ts`
- `src/lib/opening-experiences.ts`
- `src/components/experience/CinematicOpening.tsx`
- `src/components/experience/CinematicIntro.tsx`
- `src/components/three/CurtainReveal.tsx`
- `src/lib/useCinematicScroll.ts`
- GSAP docs: `gsap.context()`, `gsap.matchMedia()`, `ScrollTrigger.create()`
