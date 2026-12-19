import type { Invitation, InvitationContent, PhotoKey } from '../../lib/types';
import { TEMPLATE_PHOTOS, getTemplate } from '../../lib/templates/catalog';
import { resolveTemplatePhoto } from '../../lib/invitation';
import { SafeImage } from '../media/SafeImage';
import type { TemplateRecipe } from '../../lib/templates/identity';
import { formatLongDate } from '../../lib/format';

/** Props every layout component receives from the canvas renderer. */
export interface LayoutProps {
  invitation: Invitation;
  /** Message after the language override is applied. */
  message: string;
  /** Rendered QR image, used by the card and ticket layouts. */
  qrSrc?: string;
  /** Visual identity recipe of the selected template. */
  recipe: TemplateRecipe;
}

export const YEAR = (iso: string) => (iso ? iso.slice(0, 4) : '');

export function Photo({
  invitation,
  slot = 'cover',
  className,
}: {
  invitation: Invitation;
  slot?: PhotoKey;
  className?: string;
}) {
  const template = getTemplate(invitation.templateId);
  const fallback =
    slot === 'secondary'
      ? TEMPLATE_PHOTOS.secondary
      : slot === 'portrait'
        ? TEMPLATE_PHOTOS.portrait
        : TEMPLATE_PHOTOS[(template?.photo ?? 'cover') === 'secondary' ? 'secondary' : 'cover'];
  const custom = invitation.design.custom ?? {};
  const focalX = (custom.imageFocalX ?? 0) * 50 + 50;
  const focalY = (custom.imageFocalY ?? 0) * 50 + 50;
  const zoom = custom.imageZoom ?? 1;
  return (
    <SafeImage
      className={className}
      src={resolveTemplatePhoto(invitation, slot)}
      fallbackSrc={fallback}
      alt=""
      draggable={false}
      loading="lazy"
      decoding="async"
      style={{
        objectPosition: `${focalX}% ${focalY}%`,
        transform: `scale(${zoom})`,
        transformOrigin: 'center',
      }}
    />
  );
}

export function Rings({ color }: { color: string }) {
  return (
    <svg width="58" height="36" viewBox="0 0 58 36" fill="none" aria-hidden="true">
      <circle cx="22" cy="19" r="13" stroke={color} strokeWidth="0.9" />
      <circle cx="38" cy="19" r="13" stroke={color} strokeWidth="0.9" />
    </svg>
  );
}

export function Ornament({ invitation }: { invitation: Invitation }) {
  if (!invitation.design.ornament) return null;
  const { accent } = invitation.design.palette;
  return (
    <div className="inv-ornament" aria-hidden="true">
      <span style={{ background: accent }} />
      <Rings color={accent} />
      <span style={{ background: accent }} />
    </div>
  );
}

export function Meta({
  invitation,
  compact = false,
}: {
  invitation: Invitation;
  compact?: boolean;
}) {
  const { content } = invitation;
  return (
    <dl className={`inv-meta${compact ? ' inv-meta--compact' : ''}`}>
      <div>
        <dt>Sana</dt>
        <dd data-field="dateISO">{formatLongDate(content.dateISO)}</dd>
      </div>
      <div>
        <dt>Vaqt</dt>
        <dd data-field="timeText">{content.timeText || '—'}</dd>
      </div>
      {content.ceremony?.trim() ? (
        <div>
          <dt>Marosim</dt>
          <dd data-field="ceremony">{content.ceremony}</dd>
        </div>
      ) : null}
      {content.reception?.trim() ? (
        <div>
          <dt>Ziyofat</dt>
          <dd data-field="reception">{content.reception}</dd>
        </div>
      ) : null}
      <div>
        <dt>Joy</dt>
        <dd data-field="venue">
          {content.venue}
          {content.address ? (
            <span className="inv-meta__sub" data-field="address">
              {content.address}
            </span>
          ) : null}
        </dd>
      </div>
    </dl>
  );
}

export function Message({ text, className }: { text: string; className?: string }) {
  if (!text.trim()) return null;
  return (
    <p className={className ?? 'inv-message'} data-field="message">
      {text}
    </p>
  );
}

export function Program({ content, limit }: { content: InvitationContent; limit?: number }) {
  const items = limit ? content.program.slice(0, limit) : content.program;
  if (items.length === 0) return null;
  return (
    <ul className="inv-program">
      {items.map((item) => (
        <li key={item.id}>
          <span className="inv-program__time">{item.time}</span>
          <span className="inv-program__title">{item.title}</span>
          {item.note ? <span className="inv-program__note">{item.note}</span> : null}
        </li>
      ))}
    </ul>
  );
}

export function Parents({ invitation }: { invitation: Invitation }) {
  const { firstParents, secondParents } = invitation.content;
  if (!firstParents && !secondParents) return null;
  return (
    <div className="inv-parents">
      {firstParents ? <span data-field="firstParents">{firstParents}</span> : null}
      {firstParents && secondParents ? <span className="inv-parents__sep">·</span> : null}
      {secondParents ? <span data-field="secondParents">{secondParents}</span> : null}
    </div>
  );
}

export function CoupleNames({
  invitation,
  className = 'inv-name',
}: {
  invitation: Invitation;
  className?: string;
}) {
  const { firstName, secondName } = invitation.content;
  return (
    <div className="inv-names">
      {/* The artboard is a preview, so the names are paragraphs: the page
          keeps exactly one h1 (the template name or the live headline). */}
      <p className={className} data-field="firstName">
        {firstName || 'Ism'}
      </p>
      {secondName ? (
        <>
          <span className="inv-amp">&amp;</span>
          <p className={className} data-field="secondName">
            {secondName}
          </p>
        </>
      ) : null}
    </div>
  );
}

export { formatDateDots, formatLongDate, formatWeekday, initials } from '../../lib/format';
