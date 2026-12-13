import type { CSSProperties } from 'react';
import type { Template } from '../../lib/types';
import { FONTS, getCategory } from '../../lib/templates/catalog';
import { formatDateDots, initials } from '../../lib/format';
import { TEMPLATE_PHOTOS } from '../../lib/templates/catalog';
import { isVintageTvId } from '../../lib/templates/experiences';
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
 * Fast, real miniature of a template. It reuses the template's palette,
 * typography and layout traits instead of an image screenshot, so the catalogue
 * stays light while every card still looks like the invitation it opens.
 */
export function TemplateThumb({
  template,
  firstName = 'Aziza',
  secondName = 'Sardor',
  dateISO = '2027-06-12',
  className,
}: ThumbProps) {
  const category = getCategory(template.category);
  const palette = template.palette;
  const style: CSSProperties = {
    ['--thumb-paper' as string]: palette.paper,
    ['--thumb-ink' as string]: palette.ink,
    ['--thumb-muted' as string]: palette.muted,
    ['--thumb-line' as string]: palette.line,
    ['--thumb-accent' as string]: palette.accent,
    ['--thumb-display' as string]: FONTS[template.font].family,
  };
  const layout = template.layout;
  const photo = TEMPLATE_PHOTOS[template.photo];
  const monogram = initials(firstName, secondName);
  // The story template is not a printed card: its miniature is the old set
  // in the sepia room, so the card promises the experience it opens.
  const isTv = isVintageTvId(template.id);

  return (
    <div
      className={`thumb thumb--${layout}${palette.dark ? ' is-dark' : ''}${isTv ? ' thumb--tv' : ''}${className ? ` ${className}` : ''}`}
      style={style}
      aria-hidden="true"
    >
      {(layout === 'classic-frame' ||
        layout === 'floral-arch' ||
        layout === 'editorial-split' ||
        layout === 'photo-overlay' ||
        layout === 'program-timeline' ||
        layout === 'grid-poster' ||
        layout === 'ribbon' ||
        layout === 'mosaic-collage') && (
        <img className="thumb__photo" src={photo} alt="" loading="lazy" decoding="async" />
      )}

      {layout === 'classic-frame' && <span className="thumb__border thumb__border--double" />}
      {layout === 'letterpress' && <span className="thumb__border" />}
      {layout === 'night-gold' && <span className="thumb__border thumb__border--double" />}
      {layout === 'card-qr' && <span className="thumb__border" />}
      {layout === 'duotone-band' && <span className="thumb__band" />}
      {layout === 'ribbon' && <span className="thumb__ribbon" />}
      {layout === 'letterpress' && <span className="thumb__rules" />}
      {layout === 'grid-poster' && <span className="thumb__grid" />}
      {layout === 'card-qr' && <span className="thumb__qr" />}

      {(layout === 'classic-frame' || layout === 'card-qr') && (
        <span className="thumb__monogram">{monogram}</span>
      )}

      {isTv ? (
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
          <span className="thumb__tv-label">{category.name}</span>
        </div>
      ) : (
        <div className="thumb__content">
          <span className="thumb__eyebrow">{category.name}</span>
          <span className="thumb__names">
            {firstName}
            {secondName ? <em>&amp;</em> : null}
            {secondName}
          </span>
          <span className="thumb__date">{formatDateDots(dateISO)}</span>
        </div>
      )}
    </div>
  );
}
