import { useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import type { Template } from '../../lib/types';
import { previewInvitation } from '../../lib/invitation';
import { resolveVideoDesign } from '../../lib/designs';
import { familyOfTemplate } from '../../lib/templates/families';
import { getCategory, FONTS } from '../../lib/templates/catalog';
import { formatDateDots } from '../../lib/format';
import { InvitationCanvas } from './InvitationCanvas';
import { Icon } from '../Icon';
import '../../styles/template-preview.css';

/** The printed page is 820 × 1180; the card shows it at its own width. */
const PAGE_WIDTH = 820;

const LEFT_ALIGNED = new Set([
  'editorial-split',
  'index-list',
  'grid-poster',
  'duotone-band',
  'program-timeline',
]);

interface TemplatePreviewProps {
  template: Template;
  className?: string;
}

/**
 * The catalogue preview is the invitation itself, not a drawing of it.
 *
 * A film family shows its own poster and cover type, because that is what the
 * guest opens. Every other template renders the real `InvitationCanvas` at
 * phone width, so the card, the detail page and the published invitation can
 * never drift apart. The canvas mounts only when the card comes near the
 * viewport, which keeps a 106-card catalogue light.
 */
export function TemplatePreview({ template, className = '' }: TemplatePreviewProps) {
  const invitation = useMemo(() => previewInvitation(template), [template]);
  const family = familyOfTemplate(template.id);
  const host = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = host.current;
    if (!element) return;
    const measure = () => setScale(element.clientWidth / PAGE_WIDTH);
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(element);
    // A background tab never receives intersection callbacks, so it would show
    // empty frames until the visitor looks. Render at once in that case.
    if (document.visibilityState === 'hidden') setVisible(true);
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '700px 0px' },
    );
    observer.observe(element);
    return () => {
      resize.disconnect();
      observer.disconnect();
    };
  }, []);

  const palette = template.palette;
  const style: CSSProperties = {
    ['--tprev-paper' as string]: palette.paper,
    ['--tprev-ink' as string]: palette.ink,
    ['--tprev-muted' as string]: palette.muted,
    ['--tprev-line' as string]: palette.line,
    ['--tprev-accent' as string]: palette.accent,
    ['--tprev-display' as string]: FONTS[template.font].family,
  };

  if (family) {
    const design = resolveVideoDesign(invitation);
    const category = getCategory(template.category);
    const align = LEFT_ALIGNED.has(template.layout) ? 'left' : 'center';
    return (
      <div
        className={`tprev tprev--film tprev--${align}${palette.dark ? ' is-dark' : ''} ${className}`}
        style={style}
        aria-hidden="true"
      >
        <img
          className="tprev__poster"
          src={design.poster}
          alt=""
          decoding="async"
          draggable={false}
        />
        <span className="tprev__veil" />
        <span className="tprev__film-tag">
          <Icon name="play" size={11} />
          Video
        </span>
        <div className="tprev__cover">
          <span className="tprev__kicker">{category.name}</span>
          <span className="tprev__names">
            {invitation.content.firstName}
            {invitation.content.secondName ? <em>va</em> : null}
            {invitation.content.secondName}
          </span>
          <span className="tprev__date">{formatDateDots(invitation.content.dateISO)}</span>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={host}
      className={`tprev tprev--page${palette.dark ? ' is-dark' : ''} ${className}`}
      style={style}
      aria-hidden="true"
    >
      {visible && scale > 0 ? (
        <div className="tprev__page" style={{ transform: `scale(${scale})` }}>
          <InvitationCanvas invitation={invitation} />
        </div>
      ) : null}
    </div>
  );
}
