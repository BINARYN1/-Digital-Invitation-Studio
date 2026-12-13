import { useCallback, useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import type { Invitation, OpeningKind } from '../../lib/types';
import { FONTS } from '../../lib/templates/catalog';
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
 * This is not pretending to be 3D: it is layered cloth, paper and light, drawn
 * with CSS transforms and one SVG ornament. It costs a fraction of a WebGL
 * scene and works on every device. The reveal never starts on its own; it waits
 * for the guest's tap, which is also the moment audio is allowed to begin.
 */
export function CurtainReveal({ invitation, kind, onOpen, onGesture, autoStart }: CurtainRevealProps) {
  const reduced = useReducedMotion();
  const [opening, setOpening] = useState(false);
  const timer = useRef<number | null>(null);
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
    timer.current = window.setTimeout(onOpen, reduced ? 220 : 1500);
  }, [onGesture, onOpen, opening, reduced]);

  useEffect(
    () => () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    },
    [],
  );

  useEffect(() => {
    if (!autoStart || opening) return;
    const kick = window.setTimeout(start, 160);
    return () => window.clearTimeout(kick);
  }, [autoStart, opening, start]);

  return (
    <div
      className={`reveal reveal--${kind}${opening ? ' is-open' : ''}${reduced ? ' is-still' : ''}`}
      style={style}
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
