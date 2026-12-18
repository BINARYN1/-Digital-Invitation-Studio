import React from 'react';
import { useRef } from 'react';
import type { CSSProperties } from 'react';
import type { DecorationItem, Invitation, InvitationContent, PhotoKey } from '../../lib/types';
import { FONTS, TEMPLATE_PHOTOS, getCategory, getTemplate, layoutMeta } from '../../lib/templates/catalog';
import { nameSize } from '../../lib/typography';
import { resolveTemplatePhoto } from '../../lib/invitation';
import { SafeImage } from '../media/SafeImage';
import {
  formatDateDots,
  formatLongDate,
  formatWeekday,
  initials,
} from '../../lib/format';
import '../../styles/layouts-extra.css';
import '../../styles/design-controls.css';

interface CanvasProps {
  invitation: Invitation;
  /** Rendered QR image for the card layout, when available. */
  qrSrc?: string;
  /** Overrides the invitation message (used by the language switch). */
  messageOverride?: string;
  className?: string;
  /**
   * Editor only: called with the content key when a printed line is clicked.
   * Guests see no difference — the click handler is not attached.
   */
  onPick?: (field: string) => void;
  /** Allow dragging decorative elements on the canvas. */
  editableDecorations?: boolean;
  onDecorationsChange?: (next: DecorationItem[]) => void;
}

const YEAR = (iso: string) => (iso ? iso.slice(0, 4) : '');

function Photo({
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
      style={{ objectPosition: `${focalX}% ${focalY}%`, transform: `scale(${zoom})`, transformOrigin: 'center' }}
    />
  );
}

function Rings({ color }: { color: string }) {
  return (
    <svg width="58" height="36" viewBox="0 0 58 36" fill="none" aria-hidden="true">
      <circle cx="22" cy="19" r="13" stroke={color} strokeWidth="0.9" />
      <circle cx="38" cy="19" r="13" stroke={color} strokeWidth="0.9" />
    </svg>
  );
}

function Ornament({ invitation }: { invitation: Invitation }) {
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

function Meta({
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

function Message({ text, className }: { text: string; className?: string }) {
  if (!text.trim()) return null;
  return (
    <p className={className ?? 'inv-message'} data-field="message">
      {text}
    </p>
  );
}

function Program({ content, limit }: { content: InvitationContent; limit?: number }) {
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

function Parents({ invitation }: { invitation: Invitation }) {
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

function CoupleNames({ invitation, className = 'inv-name' }: { invitation: Invitation; className?: string }) {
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

/** The 820×1180 invitation composition. */
export function InvitationCanvas({
  invitation,
  qrSrc,
  messageOverride,
  className,
  onPick,
  editableDecorations = false,
  onDecorationsChange,
}: CanvasProps) {
  const { design, content } = invitation;
  const category = getCategory(getTemplate(invitation.templateId)?.category ?? 'boshqa');
  // A stored font id that no longer exists must not blank the invitation.
  const displayFont = FONTS[design.font] ?? FONTS.cormorant;
  const message = messageOverride ?? content.message;

  const style: CSSProperties = {
    ['--inv-paper' as string]: design.palette.paper,
    ['--inv-ink' as string]: design.palette.ink,
    ['--inv-muted' as string]: design.palette.muted,
    ['--inv-line' as string]: design.palette.line,
    ['--inv-accent' as string]: design.palette.accent,
    ['--inv-surface' as string]: design.palette.surface,
    ['--inv-display' as string]: displayFont.family,
    ['--inv-body' as string]: "'Inter', system-ui, sans-serif",
  };

  const layout = layoutMeta(design.layout).id;
  const custom = design.custom ?? {};
  const canvasRef = useRef<HTMLDivElement>(null);
  const decorations = custom.decorations ?? [];

  const updateDecorationPosition = (id: string, x: number, y: number) => {
    if (!onDecorationsChange) return;
    onDecorationsChange(
      decorations.map((item) => (item.id === id ? { ...item, x, y } : item)),
    );
  };

  const beginDrag = (item: DecorationItem, event: React.PointerEvent<HTMLDivElement>) => {
    if (!editableDecorations || item.locked || !canvasRef.current) return;
    event.preventDefault();
    const target = event.currentTarget;
    target.setPointerCapture(event.pointerId);
    const move = (pointer: PointerEvent) => {
      const rect = canvasRef.current?.getBoundingClientRect();
      if (!rect) return;
      const x = Math.min(100, Math.max(0, ((pointer.clientX - rect.left) / rect.width) * 100));
      const y = Math.min(100, Math.max(0, ((pointer.clientY - rect.top) / rect.height) * 100));
      updateDecorationPosition(item.id, Number(x.toFixed(1)), Number(y.toFixed(1)));
    };
    const up = () => {
      target.releasePointerCapture(event.pointerId);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };

  const DECOR_GLYPH: Record<DecorationItem['kind'], string> = {
    flower: '✿',
    leaf: '🍃',
    star: '✦',
    heart: '♥',
    ring: '◯',
    butterfly: '🦋',
  };

  return (
    <div
      ref={canvasRef}
      className={[
        'inv',
        `inv--${layout}`,
        design.palette.dark ? 'is-dark' : '',
        `inv--type-${custom.textScale ?? 'base'}`,
        `inv--align-${custom.align ?? 'template'}`,
        `inv--border-${custom.border ?? 'template'}`,
        `inv--photo-${custom.imagePosition ?? 'center'}`,
        custom.motion === 'none' ? 'inv--still' : '',
        className ?? '',
      ]
        .filter(Boolean)
        .join(' ')}
      data-layout={layout}
      data-name-size={nameSize(content.firstName, content.secondName)}
      onClick={
        onPick
          ? (event) => {
              const node = (event.target as HTMLElement).closest('[data-field]');
              const field = node?.getAttribute('data-field');
              if (field) onPick(field);
            }
          : undefined
      }
      style={{
        ...style,
        ...(custom.titleOffset ? { ['--inv-title-offset' as string]: `${custom.titleOffset}%` } : {}),
      }}
    >
      {custom.backgroundMode === 'color' && custom.backgroundColor ? (
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            background: custom.backgroundColor,
            zIndex: 0,
            pointerEvents: 'none',
          }}
        />
      ) : null}
      {custom.backgroundMode === 'image' && custom.backgroundImage ? (
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: `url(${custom.backgroundImage})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            zIndex: 0,
            pointerEvents: 'none',
          }}
        />
      ) : null}
      {layout === 'classic-frame' && (
        <div className="inv-frame">
          <div className="inv-frame__hair" aria-hidden="true" />
          <div className="inv-frame__inner">
            <header className="inv-frame__head">
              <span className="inv-eyebrow">{content.eventTitle}</span>
              <div className="inv-monogram">{initials(content.firstName, content.secondName)}</div>
            </header>
            <CoupleNames invitation={invitation} />
            <Ornament invitation={invitation} />
            <Message text={message} />
            <Meta invitation={invitation} />
            <footer className="inv-frame__foot">
              <Parents invitation={invitation} />
              <span className="inv-footnote">
                {formatDateDots(content.dateISO)} · {content.timeText}
              </span>
            </footer>
          </div>
        </div>
      )}

      {layout === 'editorial-split' && (
        <div className="inv-split">
          <div className="inv-split__media">
            <Photo invitation={invitation} slot="cover" className="inv-split__img" />
            <span className="inv-split__caption">
              {category.latin} · {YEAR(content.dateISO)}
            </span>
          </div>
          <div className="inv-split__body">
            <span className="inv-eyebrow">{content.eventTitle}</span>
            <CoupleNames invitation={invitation} />
            <hr className="inv-hair" />
            <Message text={message} />
            <Meta invitation={invitation} compact />
            <div className="inv-split__foot">
              <Parents invitation={invitation} />
              {content.dressCode ? (
                <span className="inv-footnote">Dress code · {content.dressCode}</span>
              ) : (
                <span className="inv-footnote">Sizni kutamiz</span>
              )}
            </div>
          </div>
        </div>
      )}

      {layout === 'photo-overlay' && (
        <div className="inv-overlay">
          <div className="inv-overlay__media">
            <Photo invitation={invitation} slot="cover" className="inv-overlay__img" />
            <span className="inv-overlay__tag">{content.eventTitle}</span>
          </div>
          <div className="inv-overlay__panel">
            <CoupleNames invitation={invitation} />
            <Ornament invitation={invitation} />
            <Message text={message} />
            <div className="inv-overlay__meta">
              <div>
                <span className="inv-label">Sana</span>
                <strong>{formatLongDate(content.dateISO)}</strong>
                <span className="inv-footnote">{formatWeekday(content.dateISO)}</span>
              </div>
              <div>
                <span className="inv-label">Vaqt</span>
                <strong>{content.timeText}</strong>
              </div>
              <div>
                <span className="inv-label">Manzil</span>
                <strong>{content.venue}</strong>
                <span className="inv-footnote">{content.address}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {layout === 'minimal-type' && (
        <div className="inv-minimal">
          <span className="inv-eyebrow">
            {content.eventTitle} — {YEAR(content.dateISO)}
          </span>
          <CoupleNames invitation={invitation} className="inv-minimal__name" />
          <p className="inv-minimal__note">{message}</p>
          <div className="inv-minimal__grid">
            <div>
              <span className="inv-label">Sana</span>
              <span>{formatLongDate(content.dateISO)}</span>
            </div>
            <div>
              <span className="inv-label">Vaqt</span>
              <span>{content.timeText}</span>
            </div>
            <div>
              <span className="inv-label">Joy</span>
              <span>{content.venue}</span>
            </div>
            <div>
              <span className="inv-label">Manzil</span>
              <span>{content.address}</span>
            </div>
          </div>
          <div className="inv-minimal__foot">
            <Parents invitation={invitation} />
            <span className="inv-footnote">{content.dressCode}</span>
          </div>
        </div>
      )}

      {layout === 'floral-arch' && (
        <div className="inv-arch">
          <div className="inv-arch__photo">
            <Photo invitation={invitation} slot="secondary" className="inv-arch__img" />
          </div>
          <div className="inv-arch__rings">
            <Rings color={design.palette.accent} />
          </div>
          <span className="inv-eyebrow">{content.eventTitle}</span>
          <CoupleNames invitation={invitation} />
          <Message text={message} />
          <Meta invitation={invitation} />
          <span className="inv-footnote inv-arch__foot">
            {content.dressCode ? `Dress code · ${content.dressCode}` : 'Sizni kutamiz'}
          </span>
        </div>
      )}

      {layout === 'program-timeline' && (
        <div className="inv-timeline">
          <header>
            <span className="inv-eyebrow">{content.eventTitle}</span>
            <CoupleNames invitation={invitation} />
            <span className="inv-timeline__date">
              {formatLongDate(content.dateISO)} · {content.timeText}
            </span>
          </header>
          <div className="inv-timeline__body">
            <Program content={content} />
          </div>
          <div className="inv-timeline__foot">
            <div>
              <span className="inv-label">Manzil</span>
              <strong>{content.venue}</strong>
              <span className="inv-footnote">{content.address}</span>
            </div>
            <Parents invitation={invitation} />
          </div>
        </div>
      )}

      {layout === 'duotone-band' && (
        <div className="inv-band">
          <div className="inv-band__rail">
            <span className="inv-band__kicker">{content.eventTitle}</span>
            <div className="inv-band__names">
              <span>{content.firstName}</span>
              {content.secondName ? <span className="inv-band__amp">&amp;</span> : null}
              {content.secondName ? <span>{content.secondName}</span> : null}
            </div>
            <span className="inv-band__year">{YEAR(content.dateISO)}</span>
          </div>
          <div className="inv-band__body">
            <Message text={message} />
            <ol className="inv-band__list">
              <li>
                <span>01</span>
                <div>
                  <em>Sana</em>
                  <strong>{formatLongDate(content.dateISO)}</strong>
                </div>
              </li>
              <li>
                <span>02</span>
                <div>
                  <em>Vaqt</em>
                  <strong>{content.timeText}</strong>
                </div>
              </li>
              <li>
                <span>03</span>
                <div>
                  <em>Joy</em>
                  <strong>{content.venue}</strong>
                  <small>{content.address}</small>
                </div>
              </li>
              {content.dressCode ? (
                <li>
                  <span>04</span>
                  <div>
                    <em>Dress code</em>
                    <strong>{content.dressCode}</strong>
                  </div>
                </li>
              ) : null}
            </ol>
            <Parents invitation={invitation} />
          </div>
        </div>
      )}

      {layout === 'letterpress' && (
        <div className="inv-letter">
          <div className="inv-letter__inner">
            <span className="inv-eyebrow">{content.eventTitle}</span>
            <CoupleNames invitation={invitation} />
            <hr className="inv-hair" />
            <Message text={message} className="inv-letter__message" />
            <div className="inv-letter__cols">
              <div>
                <span className="inv-label">Sana va vaqt</span>
                <strong>{formatLongDate(content.dateISO)}</strong>
                <span>{content.timeText}</span>
              </div>
              <div>
                <span className="inv-label">Manzil</span>
                <strong>{content.venue}</strong>
                <span>{content.address}</span>
              </div>
            </div>
            {content.program.length > 0 ? (
              <div className="inv-letter__program">
                <span className="inv-label">Dastur</span>
                <Program content={content} limit={4} />
              </div>
            ) : null}
            <footer className="inv-letter__foot">
              <Parents invitation={invitation} />
              <span className="inv-footnote">{content.dressCode}</span>
            </footer>
          </div>
        </div>
      )}

      {layout === 'night-gold' && (
        <div className="inv-night">
          <div className="inv-night__hair" aria-hidden="true" />
          <div className="inv-night__inner">
            <span className="inv-eyebrow">{content.eventTitle}</span>
            <Ornament invitation={invitation} />
            <CoupleNames invitation={invitation} />
            <span className="inv-night__date">
              {formatLongDate(content.dateISO)} · {content.timeText}
            </span>
            <Message text={message} />
            <div className="inv-night__meta">
              <div>
                <span className="inv-label">Joy</span>
                <strong>{content.venue}</strong>
                <span className="inv-footnote">{content.address}</span>
              </div>
              <div>
                <span className="inv-label">Dress code</span>
                <strong>{content.dressCode || 'Erkin'}</strong>
              </div>
            </div>
            <Parents invitation={invitation} />
          </div>
        </div>
      )}

      {layout === 'grid-poster' && (
        <div className="inv-grid">
          <div className="inv-grid__top">
            <span className="inv-eyebrow">{content.eventTitle}</span>
            <span className="inv-footnote">{YEAR(content.dateISO)}</span>
          </div>
          <div className="inv-grid__title">
            <CoupleNames invitation={invitation} className="inv-grid__name" />
          </div>
          <div className="inv-grid__photo">
            <Photo invitation={invitation} slot="cover" className="inv-grid__img" />
          </div>
          <p className="inv-grid__message">{message}</p>
          <div className="inv-grid__cells">
            <div>
              <span className="inv-num">01</span>
              <span className="inv-label">Sana</span>
              <strong>{formatDateDots(content.dateISO)}</strong>
            </div>
            <div>
              <span className="inv-num">02</span>
              <span className="inv-label">Vaqt</span>
              <strong>{content.timeText}</strong>
            </div>
            <div>
              <span className="inv-num">03</span>
              <span className="inv-label">Joy</span>
              <strong>{content.venue}</strong>
            </div>
            <div>
              <span className="inv-num">04</span>
              <span className="inv-label">Manzil</span>
              <strong>{content.address}</strong>
            </div>
          </div>
          <div className="inv-grid__foot">
            <Parents invitation={invitation} />
            <span className="inv-footnote">{content.dressCode}</span>
          </div>
        </div>
      )}

      {layout === 'card-qr' && (
        <div className="inv-card">
          <div className="inv-card__inner">
            <div className="inv-card__head">
              <span className="inv-eyebrow">{content.eventTitle}</span>
              <div className="inv-monogram inv-monogram--sm">
                {initials(content.firstName, content.secondName)}
              </div>
            </div>
            <CoupleNames invitation={invitation} />
            <Message text={message} />
            <div className="inv-card__details">
              <div>
                <span className="inv-label">Sana</span>
                <strong>{formatLongDate(content.dateISO)}</strong>
                <span>{content.timeText}</span>
              </div>
              <div>
                <span className="inv-label">Joy</span>
                <strong>{content.venue}</strong>
                <span>{content.address}</span>
              </div>
            </div>
            <div className="inv-card__foot">
              <div className="inv-card__rsvp">
                <span className="inv-eyebrow">RSVP</span>
                <span className="inv-footnote">Shaxsiy havola orqali javob bering</span>
              </div>
              {qrSrc ? (
                <img className="inv-card__qr" src={qrSrc} alt="RSVP QR kodi" />
              ) : (
                <div className="inv-card__qr inv-card__qr--empty" aria-hidden="true" />
              )}
            </div>
            <Parents invitation={invitation} />
          </div>
        </div>
      )}

      {layout === 'mosaic-collage' && (
        <div className="inv-mosaic">
          <div className="inv-mosaic__grid">
            <Photo invitation={invitation} slot="cover" className="inv-mosaic__a" />
            <Photo invitation={invitation} slot="portrait" className="inv-mosaic__b" />
            <Photo invitation={invitation} slot="secondary" className="inv-mosaic__c" />
            <div className="inv-mosaic__names">
              <span className="inv-eyebrow">{content.eventTitle}</span>
              <CoupleNames invitation={invitation} className="inv-mosaic__name" />
            </div>
          </div>
          <div className="inv-mosaic__body">
            <Message text={message} />
            <Meta invitation={invitation} />
            <Parents invitation={invitation} />
          </div>
        </div>
      )}

      {layout === 'vertical-spine' && (
        <div className="inv-spine">
          <span className="inv-spine__label">{content.eventTitle}</span>
          <div className="inv-spine__body">
            <span className="inv-eyebrow">{formatDateDots(content.dateISO)}</span>
            <CoupleNames invitation={invitation} className="inv-spine__name" />
            <hr className="inv-hair" />
            <Message text={message} />
            <div className="inv-spine__foot">
              <Meta invitation={invitation} compact />
              <Parents invitation={invitation} />
              <span className="inv-footnote">{content.dressCode}</span>
            </div>
          </div>
        </div>
      )}

      {layout === 'ticket-stub' && (
        <div className="inv-ticket">
          <div className="inv-ticket__main">
            <span className="inv-eyebrow">{content.eventTitle}</span>
            <CoupleNames invitation={invitation} />
            <Message text={message} />
            <dl className="inv-ticket__rows">
              <div>
                <dt>Sana</dt>
                <dd>
                  {formatLongDate(content.dateISO)} · {content.timeText}
                </dd>
              </div>
              <div>
                <dt>Joy</dt>
                <dd>
                  {content.venue}
                  <span>{content.address}</span>
                </dd>
              </div>
            </dl>
            <Program content={content} limit={3} />
            <Parents invitation={invitation} />
          </div>
          <div className="inv-ticket__stub">
            {qrSrc ? (
              <img className="inv-ticket__qr" src={qrSrc} alt="RSVP QR kodi" />
            ) : (
              <span className="inv-ticket__mark" aria-hidden="true">
                {initials(content.firstName, content.secondName)}
              </span>
            )}
            <span className="inv-ticket__code">{formatDateDots(content.dateISO)}</span>
            <span className="inv-eyebrow">Kirish</span>
          </div>
        </div>
      )}

      {layout === 'index-list' && (
        <div className="inv-index">
          <header className="inv-index__head">
            <span className="inv-eyebrow">{content.eventTitle}</span>
            <CoupleNames invitation={invitation} className="inv-index__name" />
            <span className="inv-index__date">
              {formatLongDate(content.dateISO)} · {content.timeText}
            </span>
          </header>
          <ol className="inv-index__list">
            <li>
              <span className="inv-index__num">01</span>
              <em>Taklif</em>
              <p>{message}</p>
            </li>
            <li>
              <span className="inv-index__num">02</span>
              <em>Sana</em>
              <p>
                {formatLongDate(content.dateISO)}
                {content.timeText ? ` · ${content.timeText}` : ''}
              </p>
            </li>
            <li>
              <span className="inv-index__num">03</span>
              <em>Manzil</em>
              <p>
                {content.venue}
                <small>{content.address}</small>
              </p>
            </li>
            {content.program.length > 0 ? (
              <li>
                <span className="inv-index__num">04</span>
                <em>Dastur</em>
                <p>
                  {content.program.map((item) => `${item.time} ${item.title}`).join(' · ')}
                </p>
              </li>
            ) : null}
          </ol>
          <footer className="inv-index__foot">
            <Parents invitation={invitation} />
            <span className="inv-footnote">{content.dressCode}</span>
          </footer>
        </div>
      )}

      {layout === 'ribbon' && (
        <div className="inv-ribbon">
          <div className="inv-ribbon__band" aria-hidden="true" />
          <div className="inv-ribbon__photo">
            <Photo invitation={invitation} slot="secondary" className="inv-ribbon__img" />
          </div>
          <div className="inv-ribbon__content">
            <span className="inv-eyebrow">{content.eventTitle}</span>
            <CoupleNames invitation={invitation} />
            <Message text={message} />
            <Meta invitation={invitation} />
            <Parents invitation={invitation} />
          </div>
        </div>
      )}

      <div
        aria-hidden={!editableDecorations}
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: editableDecorations ? 'auto' : 'none',
          zIndex: 40,
        }}
      >
        {decorations.map((item) => (
          <div
            key={item.id}
            onPointerDown={(event) => beginDrag(item, event)}
            style={{
              position: 'absolute',
              left: `${item.x}%`,
              top: `${item.y}%`,
              transform: `translate(-50%, -50%) scale(${item.scale}) rotate(${item.rotation}deg)`,
              zIndex: item.zIndex,
              cursor: editableDecorations && !item.locked ? 'grab' : 'default',
              userSelect: 'none',
              fontSize: 26,
              lineHeight: 1,
            }}
          >
            {DECOR_GLYPH[item.kind]}
          </div>
        ))}
      </div>
    </div>
  );
}

