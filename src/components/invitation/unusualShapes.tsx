import type { JSX } from 'react';
import type { Invitation } from '../../lib/types';
import type { LayoutProps } from './canvasParts';
import {
  Photo,
  Parents,
  formatDateDots,
  formatLongDate,
  formatWeekday,
} from './canvasParts';
import {
  UNUSUAL_SHAPE_COMPOSITIONS,
  unusualShapeKeyOf,
  type UnusualShapeKey,
} from '../../lib/templates/unusualShapes';
import '../../styles/unusual-shapes.css';

/* ==========================================================================
   Shared helpers
   ========================================================================== */

/** Die-cut scallop outline: four rounded corners with outward bumps. */
function scallopPath(x0: number, y0: number, x1: number, y1: number, R: number, step: number): string {
  const round = (value: number) => Number(value.toFixed(2));
  const parts: string[] = [`M ${round(x0 + R)} ${round(y0)}`];
  const bump = (length: number) => {
    const count = Math.max(1, Math.round(length / step));
    const width = length / count;
    return { count, width, radius: width / 2 };
  };

  const top = bump(x1 - R - (x0 + R));
  for (let index = 0; index < top.count; index += 1) {
    parts.push(`a ${round(top.radius)} ${round(top.radius)} 0 0 1 ${round(top.width)} 0`);
  }
  parts.push(`a ${R} ${R} 0 0 1 ${R} ${R}`);

  const right = bump(y1 - R - (y0 + R));
  for (let index = 0; index < right.count; index += 1) {
    parts.push(`a ${round(right.radius)} ${round(right.radius)} 0 0 1 0 ${round(right.width)}`);
  }
  parts.push(`a ${R} ${R} 0 0 1 ${-R} ${R}`);

  const bottom = bump(x1 - R - (x0 + R));
  for (let index = 0; index < bottom.count; index += 1) {
    parts.push(`a ${round(bottom.radius)} ${round(bottom.radius)} 0 0 1 ${-round(bottom.width)} 0`);
  }
  parts.push(`a ${R} ${R} 0 0 1 ${-R} ${-R}`);

  const left = bump(y1 - R - (y0 + R));
  for (let index = 0; index < left.count; index += 1) {
    parts.push(`a ${round(left.radius)} ${round(left.radius)} 0 0 1 0 ${-round(left.width)}`);
  }
  parts.push(`a ${R} ${R} 0 0 1 ${R} ${-R} Z`);
  return parts.join(' ');
}

function RingMark({ className = '' }: { className?: string }) {
  return (
    <svg className={`ue-art ue-rings ${className}`} viewBox="0 0 90 44" aria-hidden="true">
      <circle cx="32" cy="22" r="17" />
      <circle cx="58" cy="22" r="17" />
      <path d="M45 6 l4 -5 l4 5" />
    </svg>
  );
}

/* ==========================================================================
   1 — Scalloped Invitation
   ========================================================================== */

function ScallopedInvitation({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  const card = scallopPath(30, 30, 790, 1150, 48, 44);
  const inner = scallopPath(66, 66, 754, 1114, 36, 44);
  return (
    <div className="ue ue--scalloped">
      <svg className="ue-art ue-sc-card" viewBox="0 0 820 1180" aria-hidden="true">
        <path className="ue-sc-card__fill" d={card} />
        <path className="ue-sc-card__line" d={inner} />
      </svg>
      <span className="ue-sc-dot ue-sc-dot--l" aria-hidden="true" />
      <span className="ue-sc-dot ue-sc-dot--r" aria-hidden="true" />
      <span className="ue-eyebrow ue-sc-eyebrow" data-field="eventTitle">{content.eventTitle}</span>
      <RingMark className="ue-sc-rings" />
      <div className="ue-sc-names">
        <p className="ue-sc-name" data-field="firstName">{content.firstName}</p>
        {content.secondName ? (
          <>
            <span className="ue-sc-amp">&amp;</span>
            <p className="ue-sc-name" data-field="secondName">{content.secondName}</p>
          </>
        ) : null}
      </div>
      <div className="ue-sc-rule" aria-hidden="true"><span /></div>
      <figure className="ue-sc-photo" aria-hidden="true">
        <Photo invitation={invitation} slot="cover" className="ue-photo" />
        <span className="ue-sc-photo-rim" />
      </figure>
      <p className="ue-message ue-sc-message" data-field="message">{message}</p>
      <dl className="ue-meta ue-sc-meta">
        <div>
          <dt>Sana</dt>
          <dd data-field="dateISO">{formatLongDate(content.dateISO)}</dd>
        </div>
        <div>
          <dt>Vaqt</dt>
          <dd data-field="timeText">{content.timeText || '—'}</dd>
        </div>
        <div>
          <dt>Joy</dt>
          <dd>
            <span data-field="venue">{content.venue}</span>
            {content.address ? <span className="ue-sub" data-field="address">{content.address}</span> : null}
          </dd>
        </div>
      </dl>
      <div className="ue-foot ue-sc-foot">
        <Parents invitation={invitation} />
        <span className="ue-sc-date">{formatDateDots(content.dateISO)}</span>
      </div>
    </div>
  );
}

/* ==========================================================================
   2 — Modern Arch
   ========================================================================== */

function ModernArch({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  return (
    <div className="ue ue--arch">
      <div className="ue-ar-outline" aria-hidden="true" />
      <div className="ue-ar-outline ue-ar-outline--inner" aria-hidden="true" />
      <span className="ue-ar-sun" aria-hidden="true" />
      <span className="ue-ar-side ue-ar-side--left">{formatDateDots(content.dateISO)}</span>
      <span className="ue-ar-side ue-ar-side--right">Save the date</span>
      <div className="ue-ar-panel">
        <figure className="ue-ar-photo" aria-hidden="true">
          <Photo invitation={invitation} slot="cover" className="ue-photo" />
          <span className="ue-ar-photo-veil" />
        </figure>
        <div className="ue-ar-body">
          <span className="ue-eyebrow ue-ar-eyebrow" data-field="eventTitle">{content.eventTitle}</span>
          <div className="ue-ar-names">
            <p className="ue-ar-name" data-field="firstName">{content.firstName}</p>
            {content.secondName ? (
              <>
                <span className="ue-ar-amp">&amp;</span>
                <p className="ue-ar-name" data-field="secondName">{content.secondName}</p>
              </>
            ) : null}
          </div>
          <span className="ue-ar-rule" aria-hidden="true" />
          <p className="ue-ar-when">
            <span data-field="dateISO">{formatLongDate(content.dateISO)}</span>
            <span className="ue-ar-when__dot" aria-hidden="true">·</span>
            <span data-field="timeText">{content.timeText || '—'}</span>
          </p>
          <p className="ue-ar-venue" data-field="venue">{content.venue}</p>
          {content.address ? <p className="ue-ar-address" data-field="address">{content.address}</p> : null}
          <p className="ue-message ue-ar-message" data-field="message">{message}</p>
          <div className="ue-foot ue-ar-foot">
            <Parents invitation={invitation} />
            <span>{formatDateDots(content.dateISO)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   3 — Organic Wave
   ========================================================================== */

function OrganicWave({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  return (
    <div className="ue ue--wave">
      <svg className="ue-art ue-wv-bg" viewBox="0 0 820 1180" preserveAspectRatio="none" aria-hidden="true">
        <path className="ue-wv-sheet" d="M0 228 C118 142 250 186 372 208 C512 232 648 168 820 212 L820 1180 L0 1180 Z" />
        <path className="ue-wv-band ue-wv-band--top" d="M0 198 C132 118 262 160 388 182 C520 206 666 148 820 186 L820 214 C652 176 512 234 374 212 C248 190 122 148 0 232 Z" />
        <path className="ue-wv-ribbon ue-wv-ribbon--olive" d="M0 330 C86 286 148 332 200 382 C246 426 216 512 144 526 C80 540 24 496 0 448 Z" />
        <path className="ue-wv-ribbon ue-wv-ribbon--clay" d="M820 404 C748 376 690 414 668 470 C650 520 690 584 754 596 C780 600 804 592 820 580 Z" />
        <path className="ue-wv-wave ue-wv-wave--a" d="M0 1068 C138 1006 268 1090 432 1058 C590 1026 700 1092 820 1052 L820 1180 L0 1180 Z" />
        <path className="ue-wv-wave ue-wv-wave--b" d="M0 1112 C160 1056 300 1130 470 1104 C618 1082 724 1128 820 1100 L820 1180 L0 1180 Z" />
      </svg>
      <span className="ue-eyebrow ue-wv-eyebrow" data-field="eventTitle">{content.eventTitle}</span>
      <span className="ue-wv-script">Save the date</span>
      <div className="ue-wv-names">
        <p className="ue-wv-name" data-field="firstName">{content.firstName}</p>
        {content.secondName ? (
          <>
            <span className="ue-wv-amp">&amp;</span>
            <p className="ue-wv-name ue-wv-name--second" data-field="secondName">{content.secondName}</p>
          </>
        ) : null}
      </div>
      <span className="ue-wv-blob-back" aria-hidden="true" />
      <span className="ue-wv-blob-ring" aria-hidden="true" />
      <figure className="ue-wv-photo" aria-hidden="true">
        <Photo invitation={invitation} slot="cover" className="ue-photo" />
      </figure>
      <p className="ue-message ue-wv-message" data-field="message">{message}</p>
      <dl className="ue-meta ue-wv-meta">
        <div>
          <dt>Sana</dt>
          <dd data-field="dateISO">{formatLongDate(content.dateISO)}</dd>
        </div>
        <div>
          <dt>Vaqt</dt>
          <dd data-field="timeText">{content.timeText || '—'}</dd>
        </div>
        <div>
          <dt>Joy</dt>
          <dd>
            <span data-field="venue">{content.venue}</span>
            {content.address ? <span className="ue-sub" data-field="address">{content.address}</span> : null}
          </dd>
        </div>
      </dl>
      <div className="ue-foot ue-wv-foot">
        <Parents invitation={invitation} />
        <span className="ue-wv-dots">{formatDateDots(content.dateISO)}</span>
      </div>
    </div>
  );
}

/* ==========================================================================
   4 — Circular Invitation
   ========================================================================== */

function CircularInvitation({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  return (
    <div className="ue ue--circular">
      <span className="ue-ci-ring" aria-hidden="true" />
      <span className="ue-ci-ring ue-ci-ring--dots" aria-hidden="true" />
      <span className="ue-ci-spark ue-ci-spark--top" aria-hidden="true">✦</span>
      <span className="ue-ci-spark ue-ci-spark--left" aria-hidden="true">✦</span>
      <span className="ue-ci-spark ue-ci-spark--right" aria-hidden="true">✦</span>
      <div className="ue-ci-disc">
        <figure className="ue-ci-photo" aria-hidden="true">
          <Photo invitation={invitation} slot="cover" className="ue-photo" />
        </figure>
        <span className="ue-eyebrow ue-ci-eyebrow" data-field="eventTitle">{content.eventTitle}</span>
        <div className="ue-ci-names">
          <p className="ue-ci-name" data-field="firstName">{content.firstName}</p>
          {content.secondName ? (
            <>
              <span className="ue-ci-amp">&amp;</span>
              <p className="ue-ci-name" data-field="secondName">{content.secondName}</p>
            </>
          ) : null}
        </div>
        <span className="ue-ci-rule" aria-hidden="true">✦</span>
        <p className="ue-message ue-ci-message" data-field="message">{message}</p>
        <dl className="ue-meta ue-ci-meta">
          <div>
            <dt>Sana</dt>
            <dd data-field="dateISO">{formatLongDate(content.dateISO)}</dd>
          </div>
          <div>
            <dt>Vaqt</dt>
            <dd data-field="timeText">{content.timeText || '—'}</dd>
          </div>
          <div>
            <dt>Joy</dt>
            <dd>
              <span data-field="venue">{content.venue}</span>
              {content.address ? <span className="ue-sub" data-field="address">{content.address}</span> : null}
            </dd>
          </div>
        </dl>
      </div>
      <div className="ue-foot ue-ci-foot">
        <Parents invitation={invitation} />
        <span className="ue-ci-foot-date">{formatWeekday(content.dateISO)} · {formatDateDots(content.dateISO)}</span>
      </div>
    </div>
  );
}

/* ==========================================================================
   5 — Layered Window
   ========================================================================== */

function LayeredWindow({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  return (
    <div className="ue ue--window">
      <span className="ue-lw-tag ue-lw-tag--left">N° 05</span>
      <span className="ue-lw-tag ue-lw-tag--right">{content.dateISO.slice(0, 4)}</span>
      <div className="ue-lw-layer ue-lw-layer--outer" aria-hidden="true" />
      <div className="ue-lw-layer ue-lw-layer--blue" aria-hidden="true" />
      <div className="ue-lw-layer ue-lw-layer--inner" aria-hidden="true" />
      <figure className="ue-lw-photo" aria-hidden="true">
        <Photo invitation={invitation} slot="cover" className="ue-photo" />
        <span className="ue-lw-shade" />
      </figure>
      <span className="ue-lw-keystone" aria-hidden="true" />
      <div className="ue-lw-base">
        <span className="ue-eyebrow ue-lw-eyebrow" data-field="eventTitle">{content.eventTitle}</span>
        <div className="ue-lw-names">
          <p className="ue-lw-name" data-field="firstName">{content.firstName}</p>
          {content.secondName ? (
            <>
              <span className="ue-lw-amp">&amp;</span>
              <p className="ue-lw-name" data-field="secondName">{content.secondName}</p>
            </>
          ) : null}
        </div>
        <p className="ue-message ue-lw-message" data-field="message">{message}</p>
        <dl className="ue-meta ue-lw-meta">
          <div>
            <dt>Sana</dt>
            <dd data-field="dateISO">{formatLongDate(content.dateISO)}</dd>
          </div>
          <div>
            <dt>Vaqt</dt>
            <dd data-field="timeText">{content.timeText || '—'}</dd>
          </div>
          <div>
            <dt>Joy</dt>
            <dd>
              <span data-field="venue">{content.venue}</span>
              {content.address ? <span className="ue-sub" data-field="address">{content.address}</span> : null}
            </dd>
          </div>
        </dl>
        <div className="ue-foot ue-lw-foot">
          <Parents invitation={invitation} />
          <span>{formatDateDots(content.dateISO)}</span>
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   6 — Asymmetric Editorial
   ========================================================================== */

function AsymmetricEditorial({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  return (
    <div className="ue ue--editorial">
      <span className="ue-ed-bar" aria-hidden="true" />
      <div className="ue-ed-top">
        <span data-field="eventTitle">{content.eventTitle}</span>
        <span>№ 01 / {content.dateISO.slice(0, 4)}</span>
      </div>
      <span className="ue-ed-toprule" aria-hidden="true" />
      <span className="ue-ed-side">Save the date — {formatDateDots(content.dateISO)}</span>
      <span className="ue-ed-star ue-ed-star--tag" aria-hidden="true">✳</span>
      <div className="ue-ed-head">
        <p className="ue-ed-name" data-field="firstName">{content.firstName}</p>
        {content.secondName ? (
          <>
            <span className="ue-ed-amp" aria-hidden="true">&amp;</span>
            <p className="ue-ed-name ue-ed-name--second" data-field="secondName">{content.secondName}</p>
          </>
        ) : null}
      </div>
      <figure className="ue-ed-photo" aria-hidden="true">
        <Photo invitation={invitation} slot="cover" className="ue-photo" />
      </figure>
      <div className="ue-ed-caption">
        <span>01</span>
        <span>The day</span>
      </div>
      <p className="ue-message ue-ed-message" data-field="message">{message}</p>
      <div className="ue-ed-place">
        <span className="ue-eyebrow">Joy</span>
        <p className="ue-ed-venue" data-field="venue">{content.venue}</p>
        {content.address ? <p className="ue-ed-address" data-field="address">{content.address}</p> : null}
        <span className="ue-eyebrow ue-ed-place__time">Vaqt</span>
        <p className="ue-ed-time" data-field="timeText">{content.timeText || '—'} · {formatWeekday(content.dateISO)}</p>
      </div>
      <span className="ue-ed-bottomrule" aria-hidden="true" />
      <p className="ue-ed-bigdate" data-field="dateISO">{formatDateDots(content.dateISO)}</p>
      <span className="ue-ed-star ue-ed-star--big" aria-hidden="true">✳</span>
      <p className="ue-ed-kicker">Sizni kutamiz</p>
      <div className="ue-foot ue-ed-foot">
        <Parents invitation={invitation} />
        <span>Taklifnoma · {content.dateISO.slice(0, 4)}</span>
      </div>
    </div>
  );
}

/* ==========================================================================
   7 — Magazine Cover
   ========================================================================== */

function MagazineCover({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  return (
    <div className="ue ue--cover">
      <figure className="ue-mc-photo" aria-hidden="true">
        <Photo invitation={invitation} slot="cover" className="ue-photo" />
      </figure>
      <span className="ue-mc-top" aria-hidden="true" />
      <div className="ue-mc-kickerrow">
        <span>The wedding issue</span>
        <span>№ 01 · {content.dateISO.slice(0, 4)}</span>
      </div>
      <div className="ue-mc-names">
        <p className="ue-mc-name" data-field="firstName">{content.firstName}</p>
        {content.secondName ? (
          <>
            <span className="ue-mc-amp">&amp;</span>
            <p className="ue-mc-name ue-mc-name--second" data-field="secondName">{content.secondName}</p>
          </>
        ) : null}
      </div>
      <span className="ue-eyebrow ue-mc-eyebrow" data-field="eventTitle">{content.eventTitle}</span>
      <div className="ue-mc-flash">
        <span className="ue-eyebrow">Sana</span>
        <p className="ue-mc-date" data-field="dateISO">{formatLongDate(content.dateISO)}</p>
        <p className="ue-mc-time" data-field="timeText">{content.timeText || '—'} · {formatWeekday(content.dateISO)}</p>
        <span className="ue-mc-flashrule" aria-hidden="true" />
        <span className="ue-eyebrow">Joy</span>
        <p className="ue-mc-venue" data-field="venue">{content.venue}</p>
        {content.address ? <p className="ue-mc-address" data-field="address">{content.address}</p> : null}
      </div>
      <span className="ue-mc-side" aria-hidden="true">Sevgi · Bayram · Xotira</span>
      <div className="ue-mc-bar">
        <p className="ue-message ue-mc-message" data-field="message">{message}</p>
        <div className="ue-foot ue-mc-foot">
          <Parents invitation={invitation} />
          <span>{formatDateDots(content.dateISO)}</span>
        </div>
        <div className="ue-mc-code" aria-hidden="true">
          <span className="ue-mc-barcode" />
          <span className="ue-mc-barcodetext">№ 01 · {formatDateDots(content.dateISO)}</span>
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   8 — Folded Paper
   ========================================================================== */

function FoldedPaper({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  const initials = `${content.firstName.trim().charAt(0)}${content.secondName.trim().charAt(0)}`.toUpperCase();
  return (
    <div className="ue ue--folded">
      <div className="ue-fp-sheet">
        <span className="ue-fp-dogear" aria-hidden="true" />
        <div className="ue-fp-panel ue-fp-panel--one">
          <span className="ue-fp-stamp" aria-hidden="true">{initials || 'A'}</span>
          <span className="ue-fp-stamptext">Taklifnoma</span>
          <span className="ue-eyebrow ue-fp-eyebrow" data-field="eventTitle">{content.eventTitle}</span>
          <div className="ue-fp-names">
            <p className="ue-fp-name" data-field="firstName">{content.firstName}</p>
            {content.secondName ? (
              <>
                <span className="ue-fp-amp">&amp;</span>
                <p className="ue-fp-name ue-fp-name--second" data-field="secondName">{content.secondName}</p>
              </>
            ) : null}
          </div>
          <span className="ue-fp-ornament" aria-hidden="true">— ✦ —</span>
        </div>
        <figure className="ue-fp-photo" aria-hidden="true">
          <Photo invitation={invitation} slot="cover" className="ue-photo" />
          <figcaption className="ue-fp-tag">
            <span>bizning kun</span>
            <span>{formatDateDots(content.dateISO)}</span>
          </figcaption>
        </figure>
        <div className="ue-fp-panel ue-fp-panel--three">
          <p className="ue-message ue-fp-message" data-field="message">{message}</p>
          <dl className="ue-meta ue-fp-meta">
            <div>
              <dt>Sana</dt>
              <dd data-field="dateISO">{formatLongDate(content.dateISO)}</dd>
            </div>
            <div>
              <dt>Vaqt</dt>
              <dd data-field="timeText">{content.timeText || '—'}</dd>
            </div>
            <div>
              <dt>Joy</dt>
              <dd>
                <span data-field="venue">{content.venue}</span>
                {content.address ? <span className="ue-sub" data-field="address">{content.address}</span> : null}
              </dd>
            </div>
          </dl>
          <div className="ue-foot ue-fp-foot">
            <Parents invitation={invitation} />
            <span>{formatWeekday(content.dateISO)}</span>
          </div>
        </div>
        <span className="ue-fp-fold ue-fp-fold--a" aria-hidden="true" />
        <span className="ue-fp-fold ue-fp-fold--b" aria-hidden="true" />
      </div>
    </div>
  );
}

const COMPOSITIONS: Record<UnusualShapeKey, (props: LayoutProps) => JSX.Element> = {
  scalloped: ScallopedInvitation,
  arch: ModernArch,
  wave: OrganicWave,
  circular: CircularInvitation,
  window: LayeredWindow,
  editorial: AsymmetricEditorial,
  cover: MagazineCover,
  folded: FoldedPaper,
};

/** Renders the Unusual Shapes composition of a template, when it has one. */
export function UnusualShapeComposition({ invitation, ...rest }: LayoutProps) {
  const key = unusualShapeKeyOf(invitation.templateId);
  if (!key) return null;
  const Component = COMPOSITIONS[key];
  return (
    <div className="ue-shell" data-ue={key} data-ue-name={UNUSUAL_SHAPE_COMPOSITIONS[key].name}>
      <Component invitation={invitation} {...rest} />
    </div>
  );
}

export function unusualShapeCompositionName(invitation: Invitation): string | undefined {
  const key = unusualShapeKeyOf(invitation.templateId);
  return key ? UNUSUAL_SHAPE_COMPOSITIONS[key].label : undefined;
}
