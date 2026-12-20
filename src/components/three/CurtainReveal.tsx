import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import type { Invitation, OpeningKind } from '../../lib/types';
import { FONTS } from '../../lib/templates/catalog';
import { resolveOpeningExperience } from '../../lib/opening-experiences';
import { gsap, motionPreset } from '../../lib/motion';
import { formatLongDate, initials } from '../../lib/format';
import { Icon } from '../Icon';
import { useReducedMotion } from '../../hooks/useEnvironment';
import '../../styles/immersive.css';

interface CurtainRevealProps {
  invitation: Invitation;
  kind: Extract<OpeningKind, 'curtain' | 'floral' | 'garden'>;
  onOpen: () => void;
  /** Called inside the user gesture, so audio may start. */
  onGesture?: () => void;
  autoStart?: boolean;
}

/**
 * Silk, flowers and a garden path — a designed two-dimensional reveal for
 * templates whose art direction is not a book or an envelope.
 *
 * The physical scene (curtain / floral / garden) comes from the template
 * recipe; the GSAP timeline comes from the template's opening experience, so
 * two floral templates can still open with different pacing. Every tween lives
 * in one context and is reverted if the guest skips or the route changes.
 */
export function CurtainReveal({ invitation, kind, onOpen, onGesture, autoStart }: CurtainRevealProps) {
  const reduced = useReducedMotion();
  const [opening, setOpening] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const onOpenRef = useRef(onOpen);
  onOpenRef.current = onOpen;
  const experience = resolveOpeningExperience(invitation);
  const { content, design } = invitation;

  const style: CSSProperties = {
    ['--rv-paper' as string]: design.palette.paper,
    ['--rv-surface' as string]: design.palette.surface,
    ['--rv-ink' as string]: design.palette.ink,
    ['--rv-muted' as string]: design.palette.muted,
    ['--rv-line' as string]: design.palette.line,
    ['--rv-accent' as string]: design.palette.accent,
    ['--rv-display' as string]: FONTS[design.font]?.family ?? FONTS.cormorant.family,
  };

  const start = useCallback(() => {
    if (opening) return;
    onGesture?.();
    setOpening(true);
  }, [onGesture, opening]);

  useEffect(() => {
    if (!autoStart || opening) return;
    const kick = window.setTimeout(start, 160);
    return () => window.clearTimeout(kick);
  }, [autoStart, opening, start]);

  // One GSAP timeline drives the reveal and calls `onOpen` when it finishes.
  // The reduced-motion path hands over quickly without moving the layers.
  useLayoutEffect(() => {
    if (!opening) return;
    const root = rootRef.current;
    if (!root) return;

    if (reduced) {
      const timer = window.setTimeout(() => onOpenRef.current(), 220);
      return () => window.clearTimeout(timer);
    }

    const tokens = motionPreset(experience.motion);
    const ctx = gsap.context(() => {
      const left = root.querySelector<HTMLElement>('.reveal__panel--left');
      const right = root.querySelector<HTMLElement>('.reveal__panel--right');
      const paper = root.querySelector<HTMLElement>('.reveal__paper');
      const ornaments = root.querySelectorAll<HTMLElement>('.reveal__ornament');
      const petals = root.querySelector<HTMLElement>('.reveal__petals');
      const mobile = window.matchMedia('(max-width: 720px)').matches;
      const out = mobile ? 96 : 104;

      const tl = gsap.timeline({
        defaults: { ease: tokens.ease },
        onComplete: () => onOpenRef.current(),
      });

      // The paper lifts first, then the two layers part.
      tl.to(paper, { y: -10, scale: 1.028, duration: 0.5, ease: 'power2.out' }, 0);
      tl.to(ornaments, { scale: 1.05, autoAlpha: 0, duration: 0.55, stagger: 0.04 }, 0);

      if (experience.motion === 'drift' || experience.motion === 'bloom') {
        // Botanical / floral: a soft rotation while the layers part.
        if (left) tl.to(left, { xPercent: -out, rotation: -1.4, duration: 1.05 }, 0.12);
        if (right) tl.to(right, { xPercent: out, rotation: 1.4, duration: 1.05 }, 0.12);
        if (petals) tl.to(petals, { y: -18, autoAlpha: 0, duration: 0.9 }, 0.1);
      } else if (experience.motion === 'flap' || experience.motion === 'paper') {
        // Paper / envelope feel: a short scale settle before the panels slide.
        tl.to(paper, { rotation: -0.6, duration: 0.25, yoyo: true, repeat: 1 }, 0);
        if (left) tl.to(left, { xPercent: -out, duration: 1.0 }, 0.2);
        if (right) tl.to(right, { xPercent: out, duration: 1.0 }, 0.2);
        if (petals) tl.to(petals, { y: -10, autoAlpha: 0, duration: 0.7 }, 0.15);
      } else if (experience.motion === 'glass') {
        // Transparent layers: a quick lift and a clean slide.
        if (left) tl.to(left, { xPercent: -out, scaleY: 1.02, duration: 0.95, ease: 'power2.out' }, 0.08);
        if (right) tl.to(right, { xPercent: out, scaleY: 1.02, duration: 0.95, ease: 'power2.out' }, 0.08);
        tl.to(paper, { y: -6, autoAlpha: 1, duration: 0.4 }, 0);
      } else if (experience.motion === 'line' || experience.motion === 'type') {
        // Minimal / editorial: fast, precise removal of the cover.
        if (left) tl.to(left, { xPercent: -out, duration: 0.85, ease: 'power3.inOut' }, 0.06);
        if (right) tl.to(right, { xPercent: out, duration: 0.85, ease: 'power3.inOut' }, 0.06);
      } else {
        // Royal / cinematic / page: ceremonial sweep with a slower tail.
        if (left) tl.to(left, { xPercent: -out, duration: 1.15, ease: 'power2.inOut' }, 0.1);
        if (right) tl.to(right, { xPercent: out, duration: 1.15, ease: 'power2.inOut' }, 0.1);
        if (petals) tl.to(petals, { y: -18, autoAlpha: 0, duration: 0.95 }, 0.1);
      }

      tl.to(paper, { autoAlpha: 0, duration: 0.5, ease: 'power2.out' }, '-=0.55');
    }, root);

    return () => ctx.revert();
  }, [opening, reduced, experience.id, experience.motion]);

  return (
    <div
      ref={rootRef}
      className={`reveal reveal--${kind} reveal--exp-${experience.id}${
        opening && reduced ? ' is-open' : ''
      }${reduced ? ' is-still' : ''}`}
      style={style}
      data-experience={experience.id}
      data-opening={kind}
    >
      <div className="reveal__stage" aria-hidden={!opening}>
        <div className="reveal__paper">
          <span className="reveal__eyebrow">{content.eventTitle}</span>
          <span className="reveal__seal">{initials(content.firstName, content.secondName)}</span>
          <h1 className="reveal__names">
            {content.firstName || 'Ism'}
            {content.secondName ? (
              <>
                <span className="reveal__amp">&amp;</span>
                {content.secondName}
              </>
            ) : null}
          </h1>
          <span className="reveal__meta">
            {formatLongDate(content.dateISO)}
            {content.timeText ? ` · ${content.timeText}` : ''}
          </span>
          {content.venue ? <span className="reveal__venue">{content.venue}</span> : null}
        </div>

        <div className="reveal__panel reveal__panel--left" aria-hidden="true">
          <span className="reveal__fold" />
        </div>
        <div className="reveal__panel reveal__panel--right" aria-hidden="true">
          <span className="reveal__fold" />
        </div>

        <svg className="reveal__ornament reveal__ornament--tl" viewBox="0 0 160 160" aria-hidden="true">
          <path d="M4 156C4 96 44 56 104 56c32 0 52 10 52 10" fill="none" stroke="currentColor" strokeWidth="1" opacity=".55" />
          <path d="M24 150c8-34 28-56 58-64" fill="none" stroke="currentColor" strokeWidth=".8" opacity=".35" />
          <circle cx="96" cy="40" r="6" fill="none" stroke="currentColor" strokeWidth=".9" opacity=".5" />
          <circle cx="116" cy="56" r="4" fill="none" stroke="currentColor" strokeWidth=".9" opacity=".4" />
        </svg>
        <svg className="reveal__ornament reveal__ornament--br" viewBox="0 0 160 160" aria-hidden="true">
          <path d="M156 4c0 60-40 100-100 100-32 0-52-10-52-10" fill="none" stroke="currentColor" strokeWidth="1" opacity=".55" />
          <circle cx="64" cy="120" r="5" fill="none" stroke="currentColor" strokeWidth=".9" opacity=".45" />
        </svg>

        {kind !== 'curtain' ? (
          <div className="reveal__petals" aria-hidden="true">
            {Array.from({ length: 7 }).map((_, index) => (
              <span key={index} className={`reveal__petal reveal__petal--${index + 1}`} />
            ))}
          </div>
        ) : null}

        {kind === 'garden' ? <div className="reveal__aisle" aria-hidden="true" /> : null}
      </div>

      <div className="reveal__ui">
        <button
          type="button"
          className="btn btn--secondary reveal__button"
          onClick={start}
          disabled={opening}
        >
          {opening ? (
            <>
              <span className="spinner" /> Ochilmoqda
            </>
          ) : (
            <>
              {kind === 'curtain' ? 'Pardani ochish' : kind === 'floral' ? 'Gullarni ochish' : 'Bog‘ga kirish'}
              <Icon name="arrow-right" size={16} />
            </>
          )}
        </button>
        <button type="button" className="reveal__skip" onClick={onOpen}>
          O&apos;tkazib yuborish
        </button>
      </div>
    </div>
  );
}
