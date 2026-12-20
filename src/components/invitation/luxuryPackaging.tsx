import type { JSX } from 'react';
import type { Invitation } from '../../lib/types';
import type { LayoutProps } from './canvasParts';
import {
  Photo,
  Parents,
  formatDateDots,
  formatLongDate,
  formatWeekday,
  initials,
} from './canvasParts';
import {
  PACKAGING_COMPOSITIONS,
  packagingKeyOf,
  type PackagingKey,
} from '../../lib/templates/luxuryPackaging';
import '../../styles/luxury-packaging.css';

/* ==========================================================================
   Packaging kit — original medallion, satin bow, garden roses and envelopes
   --------------------------------------------------------------------------
   All artwork is drawn in SVG with solid fills and a light drop shadow.
   Paper, vellum and glass are solid layers with shadows and blur, never
   gradients. Ribbons use layered solid bands and strokes for their sheen.
   ========================================================================== */

function monogramOf(invitation: Invitation): string {
  const raw = initials(invitation.content.firstName, invitation.content.secondName);
  const letters = Array.from(raw)
    .filter((char) => /[\p{L}\p{N}]/u.test(char))
    .slice(0, 2)
    .join('');
  return (letters || 'W').toUpperCase();
}

function yearOf(invitation: Invitation): string {
  return invitation.content.dateISO ? invitation.content.dateISO.slice(0, 4) : 'MMXXVI';
}

/** Embossed round medallion carrying the couple's initials. */
function Medallion({
  className = '',
  monogram,
}: {
  className?: string;
  monogram: string;
}) {
  const size = monogram.length <= 1 ? 56 : 44;
  return (
    <svg className={`lp-art lp-medal ${className}`} viewBox="0 0 120 120" aria-hidden="true">
      <circle className="lp-medal__base" cx="60" cy="60" r="55" />
      <circle className="lp-medal__ring" cx="60" cy="60" r="49" />
      <circle className="lp-medal__ring lp-medal__ring--thin" cx="60" cy="60" r="43" />
      <path className="lp-medal__gloss" d="M28 44 C 36 28 52 18 70 16 C 56 24 44 34 36 48 C 33 53 26 50 28 44Z" />
      <path className="lp-medal__glint" d="M84 94 C 92 88 98 80 102 72" />
      <circle className="lp-medal__dot" cx="60" cy="23" r="2" />
      <circle className="lp-medal__dot" cx="60" cy="97" r="2" />
      <text
        className="lp-medal__shadow"
        x="61"
        y={60 + size * 0.34 + 2}
        textAnchor="middle"
        fontSize={size}
      >
        {monogram}
      </text>
      <text className="lp-medal__mono" x="60" y={60 + size * 0.34} textAnchor="middle" fontSize={size}>
        {monogram}
      </text>
    </svg>
  );
}

/** Wide satin gift bow with four tails, two loops and a soft knot. */
function SatinBow({ className = '' }: { className?: string }) {
  return (
    <svg className={`lp-art lp-satin-bow ${className}`} viewBox="0 0 280 230" aria-hidden="true">
      {/* four tails */}
      <path className="lp-satin-bow__tail" d="M122 96 C 104 138 88 178 72 224 L 104 204 L 128 228 C 132 186 140 140 150 100Z" />
      <path className="lp-satin-bow__tail lp-satin-bow__tail--deep" d="M158 96 C 176 138 192 178 208 224 L 176 204 L 152 228 C 148 186 140 140 130 100Z" />
      <path className="lp-satin-bow__tail lp-satin-bow__tail--short" d="M112 100 C 86 124 60 142 32 158 L 64 166 L 68 198 C 90 170 112 138 130 104Z" />
      <path className="lp-satin-bow__tail lp-satin-bow__tail--deep lp-satin-bow__tail--short" d="M168 100 C 194 124 220 142 248 158 L 216 166 L 212 198 C 190 170 168 138 150 104Z" />
      <path className="lp-satin-bow__tail-hi" d="M104 128 C 94 156 86 180 80 204" />
      <path className="lp-satin-bow__tail-hi" d="M176 128 C 186 156 194 180 200 204" />
      {/* loops */}
      <path className="lp-satin-bow__loop" d="M138 86 C 108 34 48 6 20 34 C -4 60 16 106 58 114 C 92 120 120 106 140 92Z" />
      <path className="lp-satin-bow__loop lp-satin-bow__loop--deep" d="M142 86 C 172 34 232 6 260 34 C 284 60 264 106 222 114 C 188 120 160 106 140 92Z" />
      <path className="lp-satin-bow__loop-in" d="M124 82 C 102 52 64 38 46 52 C 32 64 42 88 66 94 C 88 100 110 92 124 86Z" />
      <path className="lp-satin-bow__loop-in" d="M156 82 C 178 52 216 38 234 52 C 248 64 238 88 214 94 C 192 100 170 92 156 86Z" />
      <path className="lp-satin-bow__sheen" d="M38 40 C 58 28 90 34 114 56" />
      <path className="lp-satin-bow__sheen" d="M242 40 C 222 28 190 34 166 56" />
      <path className="lp-satin-bow__sheen lp-satin-bow__sheen--short" d="M46 100 C 66 108 88 104 106 94" />
      {/* knot */}
      <rect className="lp-satin-bow__knot" x="116" y="68" width="48" height="42" rx="15" />
      <path className="lp-satin-bow__knot-hi" d="M124 78 C 132 71 148 71 156 78" />
      <path className="lp-satin-bow__knot-hi lp-satin-bow__knot-hi--low" d="M126 98 C 134 102 146 102 154 98" />
    </svg>
  );
}

function GardenRose({
  x,
  y,
  r,
  rot = 0,
  tone = 'main',
}: {
  x: number;
  y: number;
  r: number;
  rot?: number;
  tone?: 'main' | 'soft' | 'deep';
}) {
  const outer = tone === 'deep' ? 'lp-rose__petal lp-rose__petal--deep' : tone === 'soft' ? 'lp-rose__petal lp-rose__petal--soft' : 'lp-rose__petal';
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      {[0, 1, 2, 3, 4].map((index) => (
        <path
          key={`o-${index}`}
          className={index % 2 === 0 ? outer : 'lp-rose__petal lp-rose__petal--light'}
          d={`M0 6 C ${-r * 0.28} ${-r * 0.62} ${-r * 0.94} ${-r * 0.76} ${-r * 1.04} ${-r * 0.18} C ${-r * 1.1} ${r * 0.36} ${-r * 0.62} ${r * 0.8} ${-r * 0.06} ${r * 0.56}Z`}
          transform={`rotate(${index * 72})`}
        />
      ))}
      {[0, 1, 2, 3, 4].map((index) => (
        <path
          key={`i-${index}`}
          className={index % 2 === 0 ? 'lp-rose__petal lp-rose__petal--light' : outer}
          d={`M0 4 C ${-r * 0.22} ${-r * 0.42} ${-r * 0.66} ${-r * 0.52} ${-r * 0.74} ${-r * 0.12} C ${-r * 0.8} ${r * 0.26} ${-r * 0.44} ${r * 0.56} ${-r * 0.04} ${r * 0.4}Z`}
          transform={`rotate(${index * 72 + 36}) scale(.78)`}
        />
      ))}
      <path
        className="lp-rose__swirl"
        d={`M ${-r * 0.2} ${r * 0.08} C ${-r * 0.16} ${-r * 0.24} ${r * 0.16} ${-r * 0.28} ${r * 0.26} ${-r * 0.06} C ${r * 0.32} ${r * 0.14} ${r * 0.1} ${r * 0.28} ${-r * 0.04} ${r * 0.2}`}
      />
      <circle className="lp-rose__heart" r={r * 0.07} />
    </g>
  );
}

function RoseLeaf({
  x,
  y,
  scale = 1,
  rot = 0,
  tone = 'lp-leaf',
}: {
  x: number;
  y: number;
  scale?: number;
  rot?: number;
  tone?: string;
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`}>
      <path className={tone} d="M0 0 C 16 -22 52 -26 84 -2 C 52 19 18 16 0 0Z" />
      <path className="lp-leaf__vein" d="M4 0 C 28 -2 54 -2 78 -2" />
      <path className="lp-leaf__vein lp-leaf__vein--thin" d="M24 -2 C 34 -10 46 -13 58 -11 M32 2 C 44 8 56 8 66 4" />
    </g>
  );
}

/** Garden rose cluster with buds, leaves and small filler blossoms. */
function FloralCluster({ className = '' }: { className?: string }) {
  return (
    <svg className={`lp-art lp-cluster ${className}`} viewBox="0 0 320 320" aria-hidden="true">
      <g className="lp-cluster__stems">
        <path className="lp-stem" d="M18 302 C 70 262 106 220 132 166" />
        <path className="lp-stem lp-stem--thin" d="M92 252 C 140 228 186 196 218 152" />
        <path className="lp-stem lp-stem--thin" d="M132 210 C 168 226 212 224 254 208" />
        <path className="lp-stem lp-stem--thin" d="M150 164 C 172 132 204 110 236 94" />
        <RoseLeaf x={44} y={286} scale={0.74} rot={-38} tone="lp-leaf" />
        <RoseLeaf x={84} y={264} scale={0.68} rot={-72} tone="lp-leaf lp-leaf--soft" />
        <RoseLeaf x={132} y={230} scale={0.64} rot={-8} tone="lp-leaf lp-leaf--dark" />
        <RoseLeaf x={170} y={196} scale={0.6} rot={-42} tone="lp-leaf" />
        <RoseLeaf x={220} y={206} scale={0.62} rot={22} tone="lp-leaf lp-leaf--soft" />
        <RoseLeaf x={244} y={132} scale={0.58} rot={-26} tone="lp-leaf lp-leaf--dark" />
        <RoseLeaf x={96} y={158} scale={0.52} rot={-110} tone="lp-leaf" />
        <RoseLeaf x={262} y={238} scale={0.5} rot={38} tone="lp-leaf lp-leaf--soft" />
        <RoseLeaf x={184} y={86} scale={0.5} rot={-66} tone="lp-leaf" />
      </g>
      <g className="lp-cluster__blooms">
        <GardenRose x={136} y={154} r={64} rot={-8} tone="main" />
        <GardenRose x={228} y={108} r={46} rot={14} tone="soft" />
        <GardenRose x={232} y={214} r={40} rot={-18} tone="deep" />
        <GardenRose x={86} y={242} r={32} rot={8} tone="soft" />
        <circle className="lp-cluster__bud" cx="268" cy="168" r="9" />
        <circle className="lp-cluster__bud" cx="186" cy="58" r="8" />
        <circle className="lp-cluster__bud" cx="48" cy="196" r="7" />
        <circle className="lp-cluster__berry" cx="204" cy="164" r="5" />
        <circle className="lp-cluster__berry" cx="76" cy="172" r="4" />
        <circle className="lp-cluster__berry" cx="280" cy="82" r="4" />
      </g>
      <g className="lp-cluster__filler">
        {[0, 1, 2, 3, 4].map((index) => (
          <path
            key={index}
            className="lp-filler__petal"
            d="M0 0 C -7 -6 -8 -15 0 -19 C 8 -15 7 -6 0 0Z"
            transform={`translate(${274 + Math.cos((index * 72 * Math.PI) / 180) * 8} ${54 + Math.sin((index * 72 * Math.PI) / 180) * 8}) rotate(${index * 72})`}
          />
        ))}
        <circle className="lp-filler__center" cx="274" cy="54" r="3.4" />
      </g>
    </svg>
  );
}

/** Envelope pocket with a printed floral liner inside the V opening. */
function FloralEnvelopePocket({ className = '' }: { className?: string }) {
  return (
    <svg className={`lp-art lp-env ${className}`} viewBox="0 0 660 380" aria-hidden="true">
      <defs>
        <pattern id="lp-floral-liner" width="44" height="44" patternUnits="userSpaceOnUse">
          <rect width="44" height="44" className="lp-liner__bg" />
          <path className="lp-liner__leaf" d="M6 30 C 12 20 24 18 34 22 C 26 30 16 34 6 30Z" />
          <path className="lp-liner__leaf lp-liner__leaf--soft" d="M30 40 C 30 30 36 22 44 20 C 44 30 40 38 30 40Z" />
          <g transform="translate(30 12)">
            {[0, 1, 2, 3, 4].map((index) => (
              <ellipse
                key={index}
                className="lp-liner__petal"
                cx="0"
                cy="-5"
                rx="2.6"
                ry="4.2"
                transform={`rotate(${index * 72})`}
              />
            ))}
            <circle className="lp-liner__center" r="1.8" />
          </g>
          <circle className="lp-liner__berry" cx="14" cy="10" r="2.2" />
          <circle className="lp-liner__berry" cx="20" cy="40" r="1.8" />
        </pattern>
      </defs>
      <path className="lp-env__back" d="M0 76 L330 0 L660 76 L660 106 L330 32 L0 106Z" />
      <path className="lp-env__liner" d="M10 92 L330 214 L650 92 L640 72 L330 190 L20 72Z" fill="url(#lp-floral-liner)" />
      <path className="lp-env__body" d="M0 94 L330 216 L660 94 L660 366 C 660 372 656 376 650 376 L10 376 C 4 376 0 372 0 366Z" />
      <path className="lp-env__lip" d="M0 94 L330 216 L660 94 L660 86 L330 206 L0 86Z" />
      <path className="lp-env__seam" d="M0 104 L254 276" />
      <path className="lp-env__seam" d="M660 104 L406 276" />
      <path className="lp-env__seam lp-env__seam--short" d="M330 216 L330 374" />
      <path className="lp-env__edge" d="M14 366 H646" />
    </svg>
  );
}

function FlowerDivider({ className = '' }: { className?: string }) {
  return (
    <svg className={`lp-glyph ${className}`} viewBox="0 0 46 30" aria-hidden="true">
      {[0, 1, 2, 3, 4].map((index) => (
        <path
          key={index}
          className="lp-glyph__petal"
          d="M23 15 C 19 11 18 5 23 2 C 28 5 27 11 23 15Z"
          transform={`rotate(${index * 72} 23 15)`}
        />
      ))}
      <circle className="lp-glyph__center" cx="23" cy="15" r="3.6" />
      <path className="lp-glyph__leaf" d="M8 22 C 12 18 16 18 20 20 C 16 24 12 24 8 22Z" />
      <path className="lp-glyph__leaf" d="M38 22 C 34 18 30 18 26 20 C 30 24 34 24 38 22Z" />
    </svg>
  );
}

/* ==========================================================================
   Shared letter parts
   ========================================================================== */

function LpMeta({
  invitation,
  className = '',
}: {
  invitation: Invitation;
  className?: string;
}) {
  const { content } = invitation;
  return (
    <dl className={`lp-meta ${className}`}>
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
          {content.address ? (
            <span className="lp-sub" data-field="address">
              {content.address}
            </span>
          ) : null}
        </dd>
      </div>
    </dl>
  );
}

function LpFoot({
  invitation,
  className = '',
}: {
  invitation: Invitation;
  className?: string;
}) {
  const { content } = invitation;
  return (
    <div className={`lp-foot ${className}`}>
      <Parents invitation={invitation} />
      <span>
        {formatDateDots(content.dateISO)} · {formatWeekday(content.dateISO)}
      </span>
    </div>
  );
}

function LpNames({
  invitation,
  className = '',
  nameClass = 'lp-name',
  ampClass = 'lp-amp',
}: {
  invitation: Invitation;
  className?: string;
  nameClass?: string;
  ampClass?: string;
}) {
  const { content } = invitation;
  return (
    <div className={`lp-names ${className}`}>
      <p className={nameClass} data-field="firstName">
        {content.firstName}
      </p>
      {content.secondName ? (
        <>
          <span className={ampClass}>&amp;</span>
          <p className={`${nameClass} ${nameClass}--second`} data-field="secondName">
            {content.secondName}
          </p>
        </>
      ) : null}
    </div>
  );
}

/* ==========================================================================
   1 — Layered Vellum
   ========================================================================== */

function LayeredVellum({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  return (
    <div className="lp lp--vellum">
      <div className="lp-lv-base" aria-hidden="true" />
      <figure className="lp-lv-photo" aria-hidden="true">
        <Photo invitation={invitation} slot="cover" className="lp-photo" />
      </figure>
      <span className="lp-lv-photo-tag" aria-hidden="true">
        Vol. 01 · {yearOf(invitation)}
      </span>
      <div className="lp-lv-vellum" aria-hidden="true" />
      <span className="lp-lv-vellum-edge" aria-hidden="true" />
      <span className="lp-kicker lp-lv-kicker" data-field="eventTitle">
        {content.eventTitle}
      </span>
      <LpNames invitation={invitation} className="lp-lv-names" nameClass="lp-lv-name" ampClass="lp-lv-amp" />
      <span className="lp-lv-rule" aria-hidden="true" />
      <p className="lp-message lp-lv-message" data-field="message">
        {message}
      </p>
      <LpMeta invitation={invitation} className="lp-lv-meta" />
      <span className="lp-lv-closing">Sizni kutamiz</span>
      <Medallion className="lp-lv-medal" monogram={monogramOf(invitation)} />
      <LpFoot invitation={invitation} className="lp-lv-foot" />
    </div>
  );
}

/* ==========================================================================
   2 — Ribbon Package
   ========================================================================== */

function RibbonPackage({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  return (
    <div className="lp lp--ribbon">
      <div className="lp-rp-back" aria-hidden="true" />
      <div className="lp-rp-box" aria-hidden="true" />
      <div className="lp-rp-box-inner" aria-hidden="true" />
      <span className="lp-rp-ribbon lp-rp-ribbon--v" aria-hidden="true" />
      <span className="lp-rp-ribbon lp-rp-ribbon--h" aria-hidden="true" />
      <span className="lp-kicker lp-rp-kicker" data-field="eventTitle">
        {content.eventTitle}
      </span>
      <LpNames invitation={invitation} className="lp-rp-names" nameClass="lp-rp-name" ampClass="lp-rp-amp" />
      <span className="lp-rp-rule" aria-hidden="true" />
      <p className="lp-message lp-rp-message" data-field="message">
        {message}
      </p>
      <span className="lp-rp-script">Sealed for you</span>
      <SatinBow className="lp-rp-bow" />
      <Medallion className="lp-rp-medal" monogram={monogramOf(invitation)} />
      <LpMeta invitation={invitation} className="lp-rp-meta" />
      <span className="lp-rp-closing">Sizni kutamiz</span>
      <span className="lp-rp-orn" aria-hidden="true">
        <i />
        <b />
        <i />
      </span>
      <LpFoot invitation={invitation} className="lp-rp-foot" />
    </div>
  );
}

/* ==========================================================================
   3 — Multi-card Suite
   ========================================================================== */

function MultiCardSuite({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  const year = yearOf(invitation);
  return (
    <div className="lp lp--suite">
      <div className="lp-ms-card lp-ms-card--left" aria-hidden="true">
        <span className="lp-ms-side-label">Dastur</span>
        <span className="lp-ms-side-number">01</span>
        <span className="lp-ms-side-rule" />
        <span className="lp-ms-side-note">Marosim tartibi</span>
      </div>
      <div className="lp-ms-card lp-ms-card--right" aria-hidden="true">
        <span className="lp-ms-side-label">R.S.V.P.</span>
        <span className="lp-ms-side-number">02</span>
        <span className="lp-ms-side-rule" />
        <span className="lp-ms-side-note">{content.timeText || 'Kutamiz'}</span>
      </div>
      <div className="lp-ms-main" aria-hidden="true" />
      <Medallion className="lp-ms-roundel" monogram={monogramOf(invitation)} />
      <span className="lp-kicker lp-ms-kicker" data-field="eventTitle">
        {content.eventTitle}
      </span>
      <LpNames invitation={invitation} className="lp-ms-names" nameClass="lp-ms-name" ampClass="lp-ms-amp" />
      <span className="lp-ms-rule" aria-hidden="true" />
      <p className="lp-message lp-ms-message" data-field="message">
        {message}
      </p>
      <LpMeta invitation={invitation} className="lp-ms-meta" />
      <span className="lp-ms-closing">Sizni kutamiz</span>
      <LpFoot invitation={invitation} className="lp-ms-foot" />
      <span className="lp-ms-caption" aria-hidden="true">
        Suite of three cards · {year}
      </span>
    </div>
  );
}

/* ==========================================================================
   4 — Floral Envelope
   ========================================================================== */

function FloralEnvelope({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  return (
    <div className="lp lp--floral">
      <div className="lp-fe-frame" aria-hidden="true" />
      <div className="lp-fe-card" aria-hidden="true" />
      <span className="lp-kicker lp-fe-kicker" data-field="eventTitle">
        {content.eventTitle}
      </span>
      <LpNames invitation={invitation} className="lp-fe-names" nameClass="lp-fe-name" ampClass="lp-fe-amp" />
      <span className="lp-fe-rule" aria-hidden="true">
        <i />
        <FlowerDivider />
        <i />
      </span>
      <p className="lp-message lp-fe-message" data-field="message">
        {message}
      </p>
      <LpMeta invitation={invitation} className="lp-fe-meta" />
      <span className="lp-fe-closing">Sizni kutamiz</span>
      <LpFoot invitation={invitation} className="lp-fe-foot" />
      <FloralEnvelopePocket className="lp-fe-env" />
      <Medallion className="lp-fe-medal" monogram={monogramOf(invitation)} />
      <span className="lp-fe-env-line">Sealed with love</span>
      <span className="lp-fe-env-date">
        {formatDateDots(content.dateISO)} · {formatWeekday(content.dateISO)}
      </span>
      <FloralCluster className="lp-fe-cluster lp-fe-cluster--top" />
      <FloralCluster className="lp-fe-cluster lp-fe-cluster--bottom" />
    </div>
  );
}

/* ==========================================================================
   5 — Transparent Overlay
   ========================================================================== */

function TransparentOverlay({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  return (
    <div className="lp lp--overlay">
      <figure className="lp-to-photo" aria-hidden="true">
        <Photo invitation={invitation} slot="cover" className="lp-photo" />
      </figure>
      <span className="lp-to-shade" aria-hidden="true" />
      <div className="lp-to-glass lp-to-glass--offset" aria-hidden="true" />
      <div className="lp-to-glass" aria-hidden="true" />
      <span className="lp-to-side" aria-hidden="true">
        Luxury Packaging · Invitation
      </span>
      <div className="lp-to-chip">
        <span data-field="dateISO">{formatDateDots(content.dateISO)}</span>
        <i aria-hidden="true" />
        <span>{formatWeekday(content.dateISO)}</span>
      </div>
      <span className="lp-kicker lp-to-kicker" data-field="eventTitle">
        {content.eventTitle}
      </span>
      <LpNames invitation={invitation} className="lp-to-names" nameClass="lp-to-name" ampClass="lp-to-amp" />
      <span className="lp-to-rule" aria-hidden="true" />
      <p className="lp-message lp-to-message" data-field="message">
        {message}
      </p>
      <LpMeta invitation={invitation} className="lp-to-meta" />
      <span className="lp-to-closing">Sizni kutamiz</span>
      <LpFoot invitation={invitation} className="lp-to-foot" />
    </div>
  );
}

/* ==========================================================================
   6 — Luxury Folder
   ========================================================================== */

function LuxuryFolder({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  return (
    <div className="lp lp--folder">
      <div className="lp-lf-folder" aria-hidden="true" />
      <div className="lp-lf-card" aria-hidden="true" />
      <span className="lp-kicker lp-lf-kicker" data-field="eventTitle">
        {content.eventTitle}
      </span>
      <LpNames invitation={invitation} className="lp-lf-names" nameClass="lp-lf-name" ampClass="lp-lf-amp" />
      <span className="lp-lf-rule" aria-hidden="true" />
      <p className="lp-message lp-lf-message" data-field="message">
        {message}
      </p>
      <LpMeta invitation={invitation} className="lp-lf-meta" />
      <span className="lp-lf-closing">Sizni kutamiz</span>
      <div className="lp-lf-pocket" aria-hidden="true" />
      <Medallion className="lp-lf-medal" monogram={monogramOf(invitation)} />
      <span className="lp-lf-pocket-line">With joy · {yearOf(invitation)}</span>
      <span className="lp-lf-pocket-date">{formatDateDots(content.dateISO)}</span>
      <LpFoot invitation={invitation} className="lp-lf-foot" />
    </div>
  );
}

/* ==========================================================================
   7 — Folded Invitation
   ========================================================================== */

function FoldedInvitation({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  return (
    <div className="lp lp--folded">
      <div className="lp-fi-back" aria-hidden="true" />
      <div className="lp-fi-card" aria-hidden="true" />
      <span className="lp-fi-crease" aria-hidden="true" />
      <figure className="lp-fi-photo" aria-hidden="true">
        <Photo invitation={invitation} slot="cover" className="lp-photo" />
      </figure>
      <span className="lp-kicker lp-fi-kicker" data-field="eventTitle">
        {content.eventTitle}
      </span>
      <LpNames invitation={invitation} className="lp-fi-names" nameClass="lp-fi-name" ampClass="lp-fi-amp" />
      <span className="lp-fi-rule" aria-hidden="true" />
      <span className="lp-fi-date" aria-hidden="true">
        {formatDateDots(content.dateISO)} · {formatWeekday(content.dateISO)}
      </span>
      <p className="lp-message lp-fi-message" data-field="message">
        {message}
      </p>
      <LpMeta invitation={invitation} className="lp-fi-meta" />
      <span className="lp-fi-closing">Sizni kutamiz</span>
      <LpFoot invitation={invitation} className="lp-fi-foot" />
    </div>
  );
}

/* ==========================================================================
   8 — Royal Stationery Set
   ========================================================================== */

function RoyalStationerySet({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  const year = yearOf(invitation);
  const program = content.program.slice(0, 3);
  const mono = monogramOf(invitation);
  return (
    <div className="lp lp--royal">
      <div className="lp-rs-frame" aria-hidden="true" />
      <span className="lp-rs-ribbon" aria-hidden="true" />
      <div className="lp-rs-menu" aria-hidden="true">
        <span className="lp-rs-menu-title">Dastur</span>
        <span className="lp-rs-menu-rule" />
        {program.length > 0 ? (
          <ul className="lp-rs-program">
            {program.map((item) => (
              <li key={item.id}>
                <span>{item.time}</span>
                <strong>{item.title}</strong>
              </li>
            ))}
          </ul>
        ) : (
          <span className="lp-rs-menu-note">Sizni kutamiz</span>
        )}
        <span className="lp-rs-menu-year">{year}</span>
      </div>
      <div className="lp-rs-envelope" aria-hidden="true">
        <span className="lp-rs-env-flap" />
        <span className="lp-rs-env-edge" />
        <span className="lp-rs-env-line" />
        <span className="lp-rs-env-line lp-rs-env-line--short" />
      </div>
      <Medallion className="lp-rs-medal" monogram={mono} />
      <div className="lp-rs-card" aria-hidden="true" />
      <span className="lp-kicker lp-rs-kicker" data-field="eventTitle">
        {content.eventTitle}
      </span>
      <LpNames invitation={invitation} className="lp-rs-names" nameClass="lp-rs-name" ampClass="lp-rs-amp" />
      <span className="lp-rs-rule" aria-hidden="true" />
      <p className="lp-message lp-rs-message" data-field="message">
        {message}
      </p>
      <LpMeta invitation={invitation} className="lp-rs-meta" />
      <span className="lp-rs-closing">Sizni kutamiz</span>
      <figure className="lp-rs-photo" aria-hidden="true">
        <span className="lp-rs-photo-mat">
          <Photo invitation={invitation} slot="cover" className="lp-photo" />
        </span>
        <figcaption>With love · {year}</figcaption>
      </figure>
      <div className="lp-rs-tag" aria-hidden="true">
        <span className="lp-rs-tag-hole" />
        <span className="lp-rs-tag-mono">{mono}</span>
        <span className="lp-rs-tag-rule" />
        <span className="lp-rs-tag-title">Save the Date</span>
        <span className="lp-rs-tag-date">{formatDateDots(content.dateISO)}</span>
      </div>
      <LpFoot invitation={invitation} className="lp-rs-foot" />
    </div>
  );
}

/* ========================================================================== */

const COMPOSITIONS: Record<PackagingKey, (props: LayoutProps) => JSX.Element> = {
  vellum: LayeredVellum,
  ribbon: RibbonPackage,
  suite: MultiCardSuite,
  floral: FloralEnvelope,
  overlay: TransparentOverlay,
  folder: LuxuryFolder,
  folded: FoldedInvitation,
  royal: RoyalStationerySet,
};

/** Renders the Luxury Packaging composition of a template, when it has one. */
export function LuxuryPackagingComposition({ invitation, ...rest }: LayoutProps) {
  const key = packagingKeyOf(invitation.templateId);
  if (!key) return null;
  const Component = COMPOSITIONS[key];
  return (
    <div className="lp-shell" data-lp={key} data-lp-name={PACKAGING_COMPOSITIONS[key].name}>
      <Component invitation={invitation} {...rest} />
    </div>
  );
}

export function packagingCompositionName(invitation: Invitation): string | undefined {
  const key = packagingKeyOf(invitation.templateId);
  return key ? PACKAGING_COMPOSITIONS[key].label : undefined;
}
