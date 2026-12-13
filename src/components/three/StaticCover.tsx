import type { CSSProperties } from 'react';
import type { Invitation } from '../../lib/types';
import { FONTS } from '../../lib/templates/catalog';
import { formatLongDate, initials } from '../../lib/format';

interface StaticCoverProps {
  invitation: Invitation;
  /** Decorative motion is skipped for reduced-motion guests. */
  motion: boolean;
  /** Shown instead of silence when 3D could not start. */
  reason?: string | null;
}

/**
 * The premium 2D rendering of the invitation opening.
 *
 * It is deliberately built from the invitation's own palette and typeface, so
 * a guest on a device without WebGL sees a designed cover rather than a broken
 * canvas. No gradients: paper, hairlines, a monogram seal and real type.
 */
export function StaticCover({ invitation, motion, reason }: StaticCoverProps) {
  const { palette, font } = invitation.design;
  const { content } = invitation;

  const style: CSSProperties = {
    ['--cover-paper' as string]: palette.paper,
    ['--cover-surface' as string]: palette.surface,
    ['--cover-ink' as string]: palette.ink,
    ['--cover-muted' as string]: palette.muted,
    ['--cover-line' as string]: palette.line,
    ['--cover-accent' as string]: palette.accent,
    ['--cover-display' as string]: FONTS[font]?.family ?? FONTS.cormorant.family,
  };

  return (
    <div className={`cover2d${motion ? ' cover2d--motion' : ''}`} style={style}>
      <div className="cover2d__back" aria-hidden="true" />
      <article className="cover2d__card">
        <span className="cover2d__rule" aria-hidden="true" />
        <span className="cover2d__eyebrow">{content.eventTitle}</span>
        <span className="cover2d__seal" aria-hidden="true">
          {initials(content.firstName, content.secondName)}
        </span>
        <h2 className="cover2d__names">
          {content.firstName || 'Ism'}
          {content.secondName ? (
            <>
              <span className="cover2d__amp">&amp;</span>
              {content.secondName}
            </>
          ) : null}
        </h2>
        <span className="cover2d__meta">{formatLongDate(content.dateISO)}</span>
        <span className="cover2d__venue">
          {content.timeText ? `${content.timeText} · ` : ''}
          {content.venue}
        </span>
        <span className="cover2d__rule cover2d__rule--short" aria-hidden="true" />
      </article>
      {reason ? <p className="cover2d__note">{reason}</p> : null}
    </div>
  );
}
