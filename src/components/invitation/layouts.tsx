import type { LayoutId } from '../../lib/types';
import type { LayoutProps } from './canvasParts';
import {
  CoupleNames,
  Message,
  Meta,
  Ornament,
  Parents,
  Photo,
  Program,
  Rings,
  YEAR,
  formatDateDots,
  formatLongDate,
  formatWeekday,
  initials,
} from './canvasParts';
import { getCategory, getTemplate } from '../../lib/templates/catalog';

/** 01 — Classic double frame with a centred monogram. */
export function ClassicFrameLayout({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  return (
    <div className="inv-frame">
      <div className="inv-frame__hair" aria-hidden="true" />
      <div className="inv-frame__inner">
        <header className="inv-frame__head">
          <span className="inv-eyebrow" data-field="eventTitle">
            {content.eventTitle}
          </span>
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
  );
}

/** 02 — Asymmetric magazine split: photo column and details column. */
export function EditorialSplitLayout({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  const category = getCategory(getTemplate(invitation.templateId)?.category ?? 'boshqa');
  return (
    <div className="inv-split">
      <div className="inv-split__media">
        <Photo invitation={invitation} slot="cover" className="inv-split__img" />
        <span className="inv-split__caption">
          {category.latin} · {YEAR(content.dateISO)}
        </span>
      </div>
      <div className="inv-split__body">
        <span className="inv-eyebrow" data-field="eventTitle">
          {content.eventTitle}
        </span>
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
  );
}

/** 03 — Full-bleed photo above a compact details panel. */
export function PhotoOverlayLayout({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  return (
    <div className="inv-overlay">
      <div className="inv-overlay__media">
        <Photo invitation={invitation} slot="cover" className="inv-overlay__img" />
        <span className="inv-overlay__tag" data-field="eventTitle">
          {content.eventTitle}
        </span>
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
  );
}

/** 04 — Typographic poster: skeleton grid, no photo. */
export function MinimalTypeLayout({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  return (
    <div className="inv-minimal">
      <span className="inv-eyebrow" data-field="eventTitle">
        {content.eventTitle} — {YEAR(content.dateISO)}
      </span>
      <CoupleNames invitation={invitation} className="inv-minimal__name" />
      <p className="inv-minimal__note" data-field="message">
        {message}
      </p>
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
  );
}

/** 05 — Garden arch with rings and a framed photo. */
export function FloralArchLayout({ invitation, message }: LayoutProps) {
  const { content, design } = invitation;
  return (
    <div className="inv-arch">
      <div className="inv-arch__photo">
        <Photo invitation={invitation} slot="secondary" className="inv-arch__img" />
      </div>
      <div className="inv-arch__rings">
        <Rings color={design.palette.accent} />
      </div>
      <span className="inv-eyebrow" data-field="eventTitle">
        {content.eventTitle}
      </span>
      <CoupleNames invitation={invitation} />
      <Message text={message} />
      <Meta invitation={invitation} />
      <span className="inv-footnote inv-arch__foot">
        {content.dressCode ? `Dress code · ${content.dressCode}` : 'Sizni kutamiz'}
      </span>
    </div>
  );
}

/** 06 — Vertical programme timeline. */
export function ProgramTimelineLayout({ invitation }: LayoutProps) {
  const { content } = invitation;
  return (
    <div className="inv-timeline">
      <header>
        <span className="inv-eyebrow" data-field="eventTitle">
          {content.eventTitle}
        </span>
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
  );
}

/** 07 — Colour rail with turned names and numbered details. */
export function DuotoneBandLayout({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  return (
    <div className="inv-band">
      <div className="inv-band__rail">
        <span className="inv-band__kicker" data-field="eventTitle">
          {content.eventTitle}
        </span>
        <div className="inv-band__names">
          <span data-field="firstName">{content.firstName}</span>
          {content.secondName ? <span className="inv-band__amp">&amp;</span> : null}
          {content.secondName ? <span data-field="secondName">{content.secondName}</span> : null}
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
  );
}

/** 08 — Letterpress column with small caps and two-column details. */
export function LetterpressLayout({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  return (
    <div className="inv-letter">
      <div className="inv-letter__inner">
        <span className="inv-eyebrow" data-field="eventTitle">
          {content.eventTitle}
        </span>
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
  );
}

/** 09 — Dark gold night composition. */
export function NightGoldLayout({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  return (
    <div className="inv-night">
      <div className="inv-night__hair" aria-hidden="true" />
      <div className="inv-night__inner">
        <span className="inv-eyebrow" data-field="eventTitle">
          {content.eventTitle}
        </span>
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
  );
}

/** 10 — Swiss poster grid with a numbered information block. */
export function GridPosterLayout({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  return (
    <div className="inv-grid">
      <div className="inv-grid__top">
        <span className="inv-eyebrow" data-field="eventTitle">
          {content.eventTitle}
        </span>
        <span className="inv-footnote">{YEAR(content.dateISO)}</span>
      </div>
      <div className="inv-grid__title">
        <CoupleNames invitation={invitation} className="inv-grid__name" />
      </div>
      <div className="inv-grid__photo">
        <Photo invitation={invitation} slot="cover" className="inv-grid__img" />
      </div>
      <p className="inv-grid__message" data-field="message">
        {message}
      </p>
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
  );
}

/** 11 — Paper card with a QR corner and RSVP block. */
export function CardQrLayout({ invitation, message, qrSrc }: LayoutProps) {
  const { content } = invitation;
  return (
    <div className="inv-card">
      <div className="inv-card__inner">
        <div className="inv-card__head">
          <span className="inv-eyebrow" data-field="eventTitle">
            {content.eventTitle}
          </span>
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
  );
}

/** 12 — Asymmetric three-photo mosaic. */
export function MosaicCollageLayout({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  return (
    <div className="inv-mosaic">
      <div className="inv-mosaic__grid">
        <Photo invitation={invitation} slot="cover" className="inv-mosaic__a" />
        <Photo invitation={invitation} slot="portrait" className="inv-mosaic__b" />
        <Photo invitation={invitation} slot="secondary" className="inv-mosaic__c" />
        <div className="inv-mosaic__names">
          <span className="inv-eyebrow" data-field="eventTitle">
            {content.eventTitle}
          </span>
          <CoupleNames invitation={invitation} className="inv-mosaic__name" />
        </div>
      </div>
      <div className="inv-mosaic__body">
        <Message text={message} />
        <Meta invitation={invitation} />
        <Parents invitation={invitation} />
      </div>
    </div>
  );
}

/** 13 — Sideways vertical spine with a thin text column. */
export function VerticalSpineLayout({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  return (
    <div className="inv-spine">
      <span className="inv-spine__label" data-field="eventTitle">
        {content.eventTitle}
      </span>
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
  );
}

/** 14 — Perforated ticket with a stub. */
export function TicketStubLayout({ invitation, message, qrSrc }: LayoutProps) {
  const { content } = invitation;
  return (
    <div className="inv-ticket">
      <div className="inv-ticket__main">
        <span className="inv-eyebrow" data-field="eventTitle">
          {content.eventTitle}
        </span>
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
  );
}

/** 15 — Numbered contents list with no photo. */
export function IndexListLayout({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  return (
    <div className="inv-index">
      <header className="inv-index__head">
        <span className="inv-eyebrow" data-field="eventTitle">
          {content.eventTitle}
        </span>
        <CoupleNames invitation={invitation} className="inv-index__name" />
        <span className="inv-index__date">
          {formatLongDate(content.dateISO)} · {content.timeText}
        </span>
      </header>
      <ol className="inv-index__list">
        <li>
          <span className="inv-index__num">01</span>
          <em>Taklif</em>
          <p data-field="message">{message}</p>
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
            <p>{content.program.map((item) => `${item.time} ${item.title}`).join(' · ')}</p>
          </li>
        ) : null}
      </ol>
      <footer className="inv-index__foot">
        <Parents invitation={invitation} />
        <span className="inv-footnote">{content.dressCode}</span>
      </footer>
    </div>
  );
}

/** 16 — Diagonal ribbon band with side photo. */
export function RibbonLayout({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  return (
    <div className="inv-ribbon">
      <div className="inv-ribbon__band" aria-hidden="true" />
      <div className="inv-ribbon__photo">
        <Photo invitation={invitation} slot="secondary" className="inv-ribbon__img" />
      </div>
      <div className="inv-ribbon__content">
        <span className="inv-eyebrow" data-field="eventTitle">
          {content.eventTitle}
        </span>
        <CoupleNames invitation={invitation} />
        <Message text={message} />
        <Meta invitation={invitation} />
        <Parents invitation={invitation} />
      </div>
    </div>
  );
}

/**
 * Explicit layout → component registry. Every template layout resolves here by
 * id; there is no catch-all that silently renders another template's design.
 */
export const LAYOUT_COMPONENTS = {
  'classic-frame': ClassicFrameLayout,
  'editorial-split': EditorialSplitLayout,
  'photo-overlay': PhotoOverlayLayout,
  'minimal-type': MinimalTypeLayout,
  'floral-arch': FloralArchLayout,
  'program-timeline': ProgramTimelineLayout,
  'duotone-band': DuotoneBandLayout,
  letterpress: LetterpressLayout,
  'night-gold': NightGoldLayout,
  'grid-poster': GridPosterLayout,
  'card-qr': CardQrLayout,
  ribbon: RibbonLayout,
  'mosaic-collage': MosaicCollageLayout,
  'vertical-spine': VerticalSpineLayout,
  'ticket-stub': TicketStubLayout,
  'index-list': IndexListLayout,
} satisfies Record<LayoutId, (props: LayoutProps) => JSX.Element>;

export function layoutComponentFor(layout: LayoutId) {
  return (LAYOUT_COMPONENTS as Record<string, (props: LayoutProps) => JSX.Element | null>)[layout] ?? null;
}
