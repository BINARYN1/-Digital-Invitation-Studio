import { memo, useMemo } from 'react';
import type { CSSProperties } from 'react';
import type { Template } from '../../lib/types';
import { FONTS, getCategory } from '../../lib/templates/catalog';
import { formatDateDots, initials } from '../../lib/format';
import { previewInvitation } from '../../lib/invitation';
import { isVintageTvId } from '../../lib/templates/experiences';
import { InvitationCanvas } from './InvitationCanvas';
import { ScaledFrame } from './ScaledFrame';
import '../../styles/vintage-tv-thumb.css';

interface ThumbProps {
  template: Template;
  /** Sample names shown in the miniature. */
  firstName?: string;
  secondName?: string;
  dateISO?: string;
  className?: string;
}

/**
 * Compact preview used on project cards and lists.
 *
 * It is not a separate illustration: it renders the real invitation canvas
 * (same palette, typography, layout, photo choice and spacing) with the
 * project's own names and date. The interactive television template keeps its
 * own room miniature because its guest page is not a printed card.
 */
export const TemplateThumb = memo(function TemplateThumb({
  template,
  firstName = 'Aziza',
  secondName = 'Sardor',
  dateISO = '2027-06-12',
  className,
}: ThumbProps) {
  const base = useMemo(() => previewInvitation(template), [template]);
  const invitation = useMemo(
    () => ({
      ...base,
      content: { ...base.content, firstName, secondName, dateISO },
    }),
    [base, firstName, secondName, dateISO],
  );
  const palette = template.palette;
  const style: CSSProperties = {
    ['--thumb-paper' as string]: palette.paper,
    ['--thumb-ink' as string]: palette.ink,
    ['--thumb-muted' as string]: palette.muted,
    ['--thumb-line' as string]: palette.line,
    ['--thumb-accent' as string]: palette.accent,
    ['--thumb-display' as string]: FONTS[template.font].family,
  };
  const isTv = isVintageTvId(template.id);

  if (isTv) {
    const category = getCategory(template.category);
    const monogram = initials(firstName, secondName);
    return (
      <div
        className={`thumb thumb--tv${palette.dark ? ' is-dark' : ''}${className ? ` ${className}` : ''}`}
        style={style}
        aria-hidden="true"
      >
        <div className="thumb__tv-room">
          <span className="thumb__tv-set">
            <span className="thumb__tv-screen">
              <span className="thumb__tv-kicker">Kino kechasi</span>
              <span className="thumb__tv-names">
                {firstName}
                {secondName ? <em>&amp;</em> : null}
                {secondName}
              </span>
              <span className="thumb__tv-date">{formatDateDots(dateISO)}</span>
              <span className="thumb__tv-dots" aria-hidden="true">
                <i />
                <i />
                <i />
                <i />
              </span>
            </span>
            <span className="thumb__tv-console">
              <i />
              <i />
            </span>
          </span>
          <span className="thumb__tv-label">
            {category.name} · {monogram}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`thumb thumb--real${palette.dark ? ' is-dark' : ''}${className ? ` ${className}` : ''}`}
      style={style}
      aria-hidden="true"
    >
      <ScaledFrame
        baseWidth={820}
        baseHeight={1180}
        maxWidth={820}
        className="thumb__frame"
      >
        <InvitationCanvas key={`${template.id}:${template.layout}`} invitation={invitation} />
      </ScaledFrame>
    </div>
  );
});
