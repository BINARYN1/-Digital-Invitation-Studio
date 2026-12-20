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
  WAX_SEAL_COMPOSITIONS,
  waxSealKeyOf,
  type WaxSealKey,
} from '../../lib/templates/waxSeal';
import '../../styles/wax-seal.css';

/* ==========================================================================
   Stationery kit — original wax seal, ribbon, envelope and postage vectors
   --------------------------------------------------------------------------
   A wax seal is built from layered solid shapes: spilled wax, dark base,
   raised top, highlight lobes, pressed inner ring and an embossed monogram.
   Ribbon, bow and envelope are also solid vector shapes. No gradients are
   used; paper texture is added by CSS noise layers.
   ========================================================================== */

const SEAL_BLOB =
  'M100 7 C 118 4 132 14 148 22 C 168 30 184 44 188 66 C 193 84 199 100 189 118 C 181 136 175 154 156 166 C 140 180 126 196 102 191 C 80 197 58 184 42 170 C 24 158 9 140 11 118 C 7 100 15 84 21 66 C 29 46 43 32 62 22 C 74 14 86 10 100 7Z';

function sealMonogram(invitation: Invitation): string {
  const raw = initials(invitation.content.firstName, invitation.content.secondName);
  const letters = Array.from(raw)
    .filter((char) => /[\p{L}\p{N}]/u.test(char))
    .slice(0, 2)
    .join('');
  return (letters || 'W').toUpperCase();
}

function sealFontSize(monogram: string): number {
  if (monogram.length <= 1) return 76;
  return 58;
}

/** Pressed wax seal with embossed monogram, spill lobes and gloss highlights. */
function WaxSeal({ className = '', monogram }: { className?: string; monogram: string }) {
  const size = sealFontSize(monogram);
  const baseline = 100 + size * 0.33;
  return (
    <svg className={`wx-art wx-seal ${className}`} viewBox="0 0 200 200" aria-hidden="true">
      {/* spilled wax lobes around the rim */}
      <g className="wx-seal__spill">
        <ellipse cx="24" cy="108" rx="17" ry="11" transform="rotate(-24 24 108)" />
        <ellipse cx="166" cy="36" rx="15" ry="10" transform="rotate(32 166 36)" />
        <ellipse cx="176" cy="142" rx="14" ry="10" transform="rotate(-28 176 142)" />
        <ellipse cx="74" cy="188" rx="15" ry="8" transform="rotate(10 74 188)" />
        <circle cx="194" cy="72" r="6" />
        <circle cx="10" cy="74" r="5" />
      </g>
      {/* main wax body */}
      <path className="wx-seal__base" d={SEAL_BLOB} />
      <g transform="translate(9 8) scale(0.91)">
        <path className="wx-seal__top" d={SEAL_BLOB} />
      </g>
      {/* gloss lobes suggested by solid light shapes */}
      <path
        className="wx-seal__gloss"
        d="M36 62 C 48 40 68 28 92 22 C 78 32 64 44 56 62 C 52 70 40 70 36 62Z"
      />
      <path
        className="wx-seal__gloss wx-seal__gloss--soft"
        d="M154 42 C 168 52 178 68 182 88 C 172 74 162 60 148 50Z"
      />
      <path className="wx-seal__glint" d="M120 174 C 136 166 150 154 160 138" />
      <path className="wx-seal__glint wx-seal__glint--short" d="M34 138 C 40 148 48 156 58 162" />
      {/* pressed inner ring */}
      <circle className="wx-seal__ring" cx="100" cy="100" r="68" />
      <circle className="wx-seal__ring wx-seal__ring--thin" cx="100" cy="100" r="61" />
      <path className="wx-seal__star" d="M100 46 l4.5 10.5 L115 61 l-10.5 4.5 L100 76 l-4.5 -10.5 L85 61 l10.5 -4.5Z" />
      <circle className="wx-seal__dot" cx="72" cy="100" r="2.4" />
      <circle className="wx-seal__dot" cx="128" cy="100" r="2.4" />
      {/* embossed monogram */}
      <text
        className="wx-seal__mono-shadow"
        x="101"
        y={baseline + 2}
        textAnchor="middle"
        fontSize={size}
      >
        {monogram}
      </text>
      <text className="wx-seal__mono" x="100" y={baseline} textAnchor="middle" fontSize={size}>
        {monogram}
      </text>
      {/* tiny wax speckles */}
      <circle className="wx-seal__speck" cx="66" cy="150" r="1.7" />
      <circle className="wx-seal__speck" cx="140" cy="146" r="1.3" />
      <circle className="wx-seal__speck" cx="152" cy="72" r="1.5" />
    </svg>
  );
}

/** Two swallow-tail ribbon ends that sit behind a seal. */
function RibbonTails({ className = '' }: { className?: string }) {
  return (
    <svg className={`wx-art wx-tails ${className}`} viewBox="0 0 140 260" aria-hidden="true">
      <path className="wx-tails__tail" d="M14 0 H64 V238 L39 214 L14 238Z" transform="rotate(-7 40 0)" />
      <path className="wx-tails__tail wx-tails__tail--deep" d="M76 0 H126 V238 L101 214 L76 238Z" transform="rotate(7 100 0)" />
      <path className="wx-tails__stripe" d="M38 10 V214" />
      <path className="wx-tails__stripe" d="M100 10 V214" />
      <path className="wx-tails__edge" d="M18 6 H60 M80 6 H122" />
    </svg>
  );
}

/** Open envelope pocket with a V-cut front and folded side seams. */
function EnvelopeOpen({ className = '' }: { className?: string }) {
  return (
    <svg className={`wx-art wx-env ${className}`} viewBox="0 0 660 380" aria-hidden="true">
      <path className="wx-env__back" d="M0 78 L330 0 L660 78 L660 108 L330 32 L0 108Z" />
      <path className="wx-env__body" d="M0 96 L330 218 L660 96 L660 366 C 660 372 656 376 650 376 L10 376 C 4 376 0 372 0 366Z" />
      <path className="wx-env__lip" d="M0 96 L330 218 L660 96 L660 88 L330 208 L0 88Z" />
      <path className="wx-env__seam" d="M0 106 L254 278" />
      <path className="wx-env__seam" d="M660 106 L406 278" />
      <path className="wx-env__seam wx-env__seam--short" d="M330 218 L330 376" />
      <path className="wx-env__edge" d="M14 366 H646" />
      {/* paper liner visible inside the V opening */}
      <path className="wx-env__liner" d="M22 98 L330 212 L638 98 L608 86 L330 188 L52 86Z" />
    </svg>
  );
}

/** Hand-drawn floral spray that flanks the Floral Wax seal. */
function FloralSpray({ className = '' }: { className?: string }) {
  return (
    <svg className={`wx-art wx-spray ${className}`} viewBox="0 0 260 240" aria-hidden="true">
      <g className="wx-art__cast">
        <path className="wx-stem" d="M252 228 C 212 208 152 170 106 114 C 82 84 58 56 26 32" />
        <path className="wx-stem wx-stem--thin" d="M172 180 C 140 172 108 168 70 174" />
        <path className="wx-stem wx-stem--thin" d="M132 140 C 142 110 156 84 184 64" />
        <path className="wx-stem wx-stem--thin" d="M76 78 C 64 68 48 62 32 62" />
        <g className="wx-leaf" transform="translate(228 206) rotate(146) scale(.62)">
          <path d="M0 0 C 16 -20 50 -22 78 -2 C 50 18 18 15 0 0Z" />
          <path className="wx-leaf__vein" d="M4 0 C 26 -2 50 -2 72 -2" />
        </g>
        <g className="wx-leaf wx-leaf--soft" transform="translate(198 172) rotate(-16) scale(.58)">
          <path d="M0 0 C 16 -20 50 -22 78 -2 C 50 18 18 15 0 0Z" />
          <path className="wx-leaf__vein" d="M4 0 C 26 -2 50 -2 72 -2" />
        </g>
        <g className="wx-leaf" transform="translate(158 140) rotate(166) scale(.56)">
          <path d="M0 0 C 16 -20 50 -22 78 -2 C 50 18 18 15 0 0Z" />
          <path className="wx-leaf__vein" d="M4 0 C 26 -2 50 -2 72 -2" />
        </g>
        <g className="wx-leaf wx-leaf--dark" transform="translate(124 106) rotate(196) scale(.5)">
          <path d="M0 0 C 16 -20 50 -22 78 -2 C 50 18 18 15 0 0Z" />
          <path className="wx-leaf__vein" d="M4 0 C 26 -2 50 -2 72 -2" />
        </g>
        <g className="wx-leaf wx-leaf--soft" transform="translate(128 146) rotate(-40) scale(.5)">
          <path d="M0 0 C 16 -20 50 -22 78 -2 C 50 18 18 15 0 0Z" />
          <path className="wx-leaf__vein" d="M4 0 C 26 -2 50 -2 72 -2" />
        </g>
        <g className="wx-leaf" transform="translate(96 160) rotate(132) scale(.48)">
          <path d="M0 0 C 16 -20 50 -22 78 -2 C 50 18 18 15 0 0Z" />
          <path className="wx-leaf__vein" d="M4 0 C 26 -2 50 -2 72 -2" />
        </g>
        <g className="wx-leaf wx-leaf--soft" transform="translate(70 92) rotate(150) scale(.46)">
          <path d="M0 0 C 16 -20 50 -22 78 -2 C 50 18 18 15 0 0Z" />
          <path className="wx-leaf__vein" d="M4 0 C 26 -2 50 -2 72 -2" />
        </g>
      </g>
      <g className="wx-art__bloom">
        <FlowerBloom x={44} y={38} r={26} rot={10} />
        <FlowerBloom x={78} y={174} r={22} rot={-14} />
        <FlowerBloom x={184} y={64} r={19} rot={18} />
        <circle className="wx-berry" cx="106" cy="96" r="5" />
        <circle className="wx-berry" cx="154" cy="122" r="4" />
        <circle className="wx-berry" cx="206" cy="120" r="4.5" />
        <circle className="wx-berry" cx="58" cy="126" r="4" />
      </g>
    </svg>
  );
}

function FlowerBloom({ x, y, r, rot = 0 }: { x: number; y: number; r: number; rot?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      {Array.from({ length: 5 }, (_, index) => (
        <path
          key={index}
          className={index % 2 === 0 ? 'wx-petal' : 'wx-petal wx-petal--soft'}
          d={`M0 0 C ${-r * 0.5} ${-r * 0.45} ${-r * 0.56} ${-r * 1.4} 0 ${-r * 1.32} C ${r * 0.56} ${-r * 1.4} ${r * 0.5} ${-r * 0.45} 0 0Z`}
          transform={`rotate(${index * 72})`}
        />
      ))}
      <circle className="wx-bloom-center" r={r * 0.22} />
    </g>
  );
}

/** Satin bow with two loops, two tails and a gathered knot. */
function RibbonBow({ className = '' }: { className?: string }) {
  return (
    <svg className={`wx-art wx-bow ${className}`} viewBox="0 0 260 220" aria-hidden="true">
      {/* tails */}
      <path className="wx-bow__tail" d="M122 86 C 104 122 92 158 86 202 L 114 184 L 132 208 C 130 166 134 126 140 90Z" />
      <path className="wx-bow__tail wx-bow__tail--deep" d="M140 86 C 158 122 172 158 180 200 L 150 184 L 132 210 C 136 168 132 128 126 90Z" />
      <path className="wx-bow__tail-hi" d="M112 110 C 104 140 100 164 98 186" />
      <path className="wx-bow__tail-hi" d="M150 108 C 160 140 168 166 172 188" />
      {/* loops */}
      <path className="wx-bow__loop" d="M126 72 C 104 24 52 8 28 34 C 8 56 22 96 54 106 C 82 114 110 100 128 84Z" />
      <path className="wx-bow__loop wx-bow__loop--deep" d="M134 72 C 156 24 208 8 232 34 C 252 56 238 96 206 106 C 178 114 150 100 132 84Z" />
      <path className="wx-bow__loop-in" d="M116 70 C 96 42 62 32 48 46 C 36 60 46 82 66 88 C 84 94 104 86 116 78Z" />
      <path className="wx-bow__loop-in" d="M144 70 C 164 42 198 32 212 46 C 224 60 214 82 194 88 C 176 94 156 86 144 78Z" />
      <path className="wx-bow__sheen" d="M42 42 C 58 32 84 36 104 54" />
      <path className="wx-bow__sheen" d="M218 42 C 202 32 176 36 156 54" />
      {/* knot */}
      <rect className="wx-bow__knot" x="108" y="60" width="44" height="44" rx="14" />
      <path className="wx-bow__knot-hi" d="M116 70 C 122 64 138 64 144 70" />
    </svg>
  );
}

/** Round postmark with wavy cancellation lines for the Heritage Letter. */
function Postmark({ className = '', monogram }: { className?: string; monogram: string }) {
  return (
    <svg className={`wx-art wx-postmark ${className}`} viewBox="0 0 220 150" aria-hidden="true">
      <defs>
        <path
          id="wx-post-arc"
          d="M 70 82 m -43 0 a 43 43 0 1 1 86 0 a 43 43 0 1 1 -86 0"
        />
      </defs>
      <circle className="wx-postmark__ring" cx="70" cy="82" r="54" />
      <circle className="wx-postmark__ring wx-postmark__ring--thin" cx="70" cy="82" r="48" />
      <circle className="wx-postmark__ring wx-postmark__ring--thin" cx="70" cy="82" r="32" />
      <text className="wx-postmark__text">
        <textPath href="#wx-post-arc" startOffset="6%">
          HERITAGE · LETTER · POST
        </textPath>
      </text>
      <text className="wx-postmark__mono" x="70" y="92" textAnchor="middle" fontSize="30">
        {monogram}
      </text>
      {[48, 72, 96].map((y) => (
        <path
          key={y}
          className="wx-postmark__wave"
          d={`M128 ${y} C 140 ${y - 10} 150 ${y + 10} 162 ${y} C 174 ${y - 10} 184 ${y + 10} 196 ${y} C 202 ${y - 6} 208 ${y + 6} 216 ${y}`}
        />
      ))}
    </svg>
  );
}

/** Faint ruled lines of a letter sheet. */
function LetterLines({ className = '' }: { className?: string }) {
  return (
    <svg className={`wx-art wx-lines ${className}`} viewBox="0 0 628 360" preserveAspectRatio="none" aria-hidden="true">
      {Array.from({ length: 12 }, (_, index) => (
        <line key={index} x1="0" x2="628" y1={8 + index * 30} y2={8 + index * 30} />
      ))}
    </svg>
  );
}

/** Corner flourish: two fine rules and a diamond. */
function CornerFlourish({ className = '' }: { className?: string }) {
  return (
    <svg className={`wx-art wx-corner ${className}`} viewBox="0 0 96 96" aria-hidden="true">
      <path className="wx-corner__line" d="M4 92 V 24 C 4 12 12 4 24 4 H 92" />
      <path className="wx-corner__line wx-corner__line--thin" d="M14 88 V 30 C 14 20 20 14 30 14 H 88" />
      <path className="wx-corner__gem" d="M34 16 l8 8 l-8 8 l-8 -8Z" />
      <circle className="wx-corner__dot" cx="54" cy="24" r="2.4" />
      <circle className="wx-corner__dot" cx="24" cy="54" r="2.4" />
    </svg>
  );
}

function FlowerGlyph({ className = '' }: { className?: string }) {
  return (
    <svg className={`wx-glyph ${className}`} viewBox="0 0 40 40" aria-hidden="true">
      {Array.from({ length: 5 }, (_, index) => (
        <path
          key={index}
          className="wx-petal"
          d="M20 20 C 15 16 14 9 20 5 C 26 9 25 16 20 20Z"
          transform={`rotate(${index * 72} 20 20)`}
        />
      ))}
      <circle className="wx-bloom-center" cx="20" cy="20" r="4.4" />
    </svg>
  );
}

/* ==========================================================================
   Shared letter parts
   ========================================================================== */

function WaxMeta({
  invitation,
  className = '',
}: {
  invitation: Invitation;
  className?: string;
}) {
  const { content } = invitation;
  return (
    <dl className={`wx-meta ${className}`}>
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
            <span className="wx-sub" data-field="address">
              {content.address}
            </span>
          ) : null}
        </dd>
      </div>
    </dl>
  );
}

function WaxFoot({
  invitation,
  className = '',
}: {
  invitation: Invitation;
  className?: string;
}) {
  const { content } = invitation;
  return (
    <div className={`wx-foot ${className}`}>
      <Parents invitation={invitation} />
      <span>
        {formatDateDots(content.dateISO)} · {formatWeekday(content.dateISO)}
      </span>
    </div>
  );
}

function WaxNames({
  invitation,
  className = '',
  nameClass = 'wx-name',
  ampClass = 'wx-amp',
}: {
  invitation: Invitation;
  className?: string;
  nameClass?: string;
  ampClass?: string;
}) {
  const { content } = invitation;
  return (
    <div className={`wx-names ${className}`}>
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
   1 — Classic Wax Seal
   ========================================================================== */

function ClassicWaxSeal({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  return (
    <div className="wx wx--classic">
      <div className="wx-frame wx-frame--classic" aria-hidden="true" />
      <span className="wx-corner-mark wx-corner-mark--tl" aria-hidden="true" />
      <span className="wx-corner-mark wx-corner-mark--tr" aria-hidden="true" />
      <span className="wx-corner-mark wx-corner-mark--bl" aria-hidden="true" />
      <span className="wx-corner-mark wx-corner-mark--br" aria-hidden="true" />
      <RibbonTails className="wx-cw-tails" />
      <WaxSeal className="wx-cw-seal" monogram={sealMonogram(invitation)} />
      <span className="wx-kicker wx-cw-kicker" data-field="eventTitle">
        {content.eventTitle}
      </span>
      <WaxNames invitation={invitation} className="wx-cw-names" nameClass="wx-cw-name" ampClass="wx-cw-amp" />
      <span className="wx-rule wx-cw-rule" aria-hidden="true" />
      <p className="wx-message wx-cw-message" data-field="message">
        {message}
      </p>
      <WaxMeta invitation={invitation} className="wx-cw-meta" />
      <span className="wx-cw-closing">Sizni kutamiz</span>
      <span className="wx-cw-rule-small" aria-hidden="true" />
      <WaxFoot invitation={invitation} className="wx-cw-foot" />
    </div>
  );
}

/* ==========================================================================
   2 — Handmade Ivory
   ========================================================================== */

function HandmadeIvory({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  return (
    <div className="wx wx--handmade">
      <div className="wx-hi-wrap" aria-hidden="true">
        <div className="wx-hi-sheet" />
      </div>
      <span className="wx-hi-mark wx-hi-mark--left">Handmade · Cotton rag</span>
      <span className="wx-hi-mark wx-hi-mark--right">{content.dateISO ? content.dateISO.slice(0, 4) : 'MMXXVI'}</span>
      <figure className="wx-hi-photo" aria-hidden="true">
        <span className="wx-tape" />
        <span className="wx-tape wx-tape--second" />
        <Photo invitation={invitation} slot="cover" className="wx-photo" />
      </figure>
      <span className="wx-hi-underline" aria-hidden="true" />
      <WaxSeal className="wx-hi-seal" monogram={sealMonogram(invitation)} />
      <span className="wx-hi-seal-note" aria-hidden="true">
        Sealed by hand
      </span>
      <div className="wx-hi-copy">
        <span className="wx-kicker" data-field="eventTitle">
          {content.eventTitle}
        </span>
        <WaxNames invitation={invitation} className="wx-hi-names" nameClass="wx-hi-name" ampClass="wx-hi-amp" />
        <span className="wx-hi-rule" aria-hidden="true" />
        <p className="wx-message wx-hi-message" data-field="message">
          {message}
        </p>
        <WaxMeta invitation={invitation} className="wx-hi-meta" />
        <span className="wx-hi-closing">Sizni kutamiz</span>
      </div>
      <WaxFoot invitation={invitation} className="wx-hi-foot" />
    </div>
  );
}

/* ==========================================================================
   3 — Vintage Envelope
   ========================================================================== */

function VintageEnvelope({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  return (
    <div className="wx wx--vintage">
      <div className="wx-frame wx-frame--vintage" aria-hidden="true" />
      <div className="wx-ve-letter" aria-hidden="true" />
      <span className="wx-kicker wx-ve-kicker" data-field="eventTitle">
        {content.eventTitle}
      </span>
      <WaxNames invitation={invitation} className="wx-ve-names" nameClass="wx-ve-name" ampClass="wx-ve-amp" />
      <span className="wx-rule wx-ve-rule" aria-hidden="true" />
      <p className="wx-message wx-ve-message" data-field="message">
        {message}
      </p>
      <WaxMeta invitation={invitation} className="wx-ve-meta" />
      <span className="wx-ve-closing">Sizni kutamiz</span>
      <WaxFoot invitation={invitation} className="wx-ve-foot" />
      <EnvelopeOpen className="wx-ve-env" />
      <WaxSeal className="wx-ve-seal" monogram={sealMonogram(invitation)} />
      <span className="wx-ve-pocket-line">Undated · Sealed in wax</span>
      <span className="wx-ve-pocket-date">
        {formatDateDots(content.dateISO)} · {formatWeekday(content.dateISO)}
      </span>
    </div>
  );
}

/* ==========================================================================
   4 — Deckle Edge Paper
   ========================================================================== */

function DeckleEdgePaper({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  return (
    <div className="wx wx--deckle">
      <div className="wx-de-back" aria-hidden="true" />
      <div className="wx-de-front" aria-hidden="true" />
      <span className="wx-kicker wx-de-kicker" data-field="eventTitle">
        {content.eventTitle}
      </span>
      <WaxNames invitation={invitation} className="wx-de-names" nameClass="wx-de-name" ampClass="wx-de-amp" />
      <span className="wx-de-rule" aria-hidden="true" />
      <p className="wx-message wx-de-message" data-field="message">
        {message}
      </p>
      <WaxMeta invitation={invitation} className="wx-de-meta" />
      <span className="wx-de-closing">Sizni kutamiz</span>
      <RibbonTails className="wx-de-tails" />
      <WaxSeal className="wx-de-seal" monogram={sealMonogram(invitation)} />
      <WaxFoot invitation={invitation} className="wx-de-foot" />
    </div>
  );
}

/* ==========================================================================
   5 — Burgundy Seal
   ========================================================================== */

function BurgundySeal({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  const year = content.dateISO ? content.dateISO.slice(0, 4) : 'MMXXVI';
  return (
    <div className="wx wx--burgundy">
      <div className="wx-frame wx-frame--burgundy" aria-hidden="true" />
      <CornerFlourish className="wx-bg-corner wx-bg-corner--tl" />
      <CornerFlourish className="wx-bg-corner wx-bg-corner--tr" />
      <CornerFlourish className="wx-bg-corner wx-bg-corner--bl" />
      <CornerFlourish className="wx-bg-corner wx-bg-corner--br" />
      <span className="wx-kicker wx-bg-kicker" data-field="eventTitle">
        {content.eventTitle}
      </span>
      <WaxNames invitation={invitation} className="wx-bg-names" nameClass="wx-bg-name" ampClass="wx-bg-amp" />
      <span className="wx-bg-rule" aria-hidden="true" />
      <div className="wx-bg-panel" aria-hidden="true" />
      <WaxSeal className="wx-bg-seal" monogram={sealMonogram(invitation)} />
      <p className="wx-message wx-bg-message" data-field="message">
        {message}
      </p>
      <WaxMeta invitation={invitation} className="wx-bg-meta" />
      <span className="wx-bg-closing">Sizni kutamiz</span>
      <span className="wx-bg-orn" aria-hidden="true">
        <i />
        <b />
        <i />
      </span>
      <span className="wx-bg-year" aria-hidden="true">
        {year}
      </span>
      <WaxFoot invitation={invitation} className="wx-bg-foot" />
    </div>
  );
}

/* ==========================================================================
   6 — Floral Wax
   ========================================================================== */

function FloralWax({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  return (
    <div className="wx wx--floral">
      <div className="wx-frame wx-frame--floral" aria-hidden="true" />
      <FloralSpray className="wx-fw-spray wx-fw-spray--left" />
      <FloralSpray className="wx-fw-spray wx-fw-spray--right" />
      <WaxSeal className="wx-fw-seal" monogram={sealMonogram(invitation)} />
      <span className="wx-kicker wx-fw-kicker" data-field="eventTitle">
        {content.eventTitle}
      </span>
      <WaxNames invitation={invitation} className="wx-fw-names" nameClass="wx-fw-name" ampClass="wx-fw-amp" />
      <span className="wx-floral-rule wx-fw-rule" aria-hidden="true">
        <i />
        <FlowerGlyph />
        <i />
      </span>
      <p className="wx-message wx-fw-message" data-field="message">
        {message}
      </p>
      <figure className="wx-fw-photo" aria-hidden="true">
        <span className="wx-fw-photo-mat">
          <Photo invitation={invitation} slot="cover" className="wx-photo" />
        </span>
      </figure>
      <WaxMeta invitation={invitation} className="wx-fw-meta" />
      <WaxFoot invitation={invitation} className="wx-fw-foot" />
    </div>
  );
}

/* ==========================================================================
   7 — Ribbon Envelope
   ========================================================================== */

function RibbonEnvelope({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  return (
    <div className="wx wx--ribbon">
      <div className="wx-frame wx-frame--ribbon" aria-hidden="true" />
      <div className="wx-re-card" aria-hidden="true" />
      <span className="wx-kicker wx-re-kicker" data-field="eventTitle">
        {content.eventTitle}
      </span>
      <WaxNames invitation={invitation} className="wx-re-names" nameClass="wx-re-name" ampClass="wx-re-amp" />
      <span className="wx-rule wx-re-rule" aria-hidden="true" />
      <p className="wx-message wx-re-message" data-field="message">
        {message}
      </p>
      <WaxMeta invitation={invitation} className="wx-re-meta" />
      <span className="wx-re-closing">Sizni kutamiz</span>
      <WaxFoot invitation={invitation} className="wx-re-foot" />
      <EnvelopeOpen className="wx-re-env" />
      <span className="wx-re-band" aria-hidden="true" />
      <RibbonBow className="wx-re-bow" />
      <WaxSeal className="wx-re-seal" monogram={sealMonogram(invitation)} />
      <span className="wx-re-env-line">Tied with satin</span>
      <span className="wx-re-env-date">{content.dateISO ? content.dateISO.slice(0, 4) : 'MMXXVI'}</span>
    </div>
  );
}

/* ==========================================================================
   8 — Heritage Letter
   ========================================================================== */

function HeritageLetter({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  const monogram = sealMonogram(invitation);
  return (
    <div className="wx wx--heritage">
      <div className="wx-frame wx-frame--heritage" aria-hidden="true" />
      <LetterLines className="wx-hl-lines" />
      <figure className="wx-hl-stamp" aria-hidden="true">
        <span className="wx-hl-stamp-inner">
          <Photo invitation={invitation} slot="cover" className="wx-photo" />
        </span>
        <span className="wx-hl-stamp-value">
          {content.dateISO ? content.dateISO.slice(0, 4) : 'POST'}
        </span>
      </figure>
      <Postmark className="wx-hl-post" monogram={monogram} />
      <span className="wx-hl-date" data-field="dateISO">
        {formatLongDate(content.dateISO)}
      </span>
      <span className="wx-kicker wx-hl-kicker" data-field="eventTitle">
        {content.eventTitle}
      </span>
      <WaxNames invitation={invitation} className="wx-hl-names" nameClass="wx-hl-name" ampClass="wx-hl-amp" />
      <span className="wx-hl-rule" aria-hidden="true" />
      <p className="wx-message wx-hl-message" data-field="message">
        {message}
      </p>
      <WaxMeta invitation={invitation} className="wx-hl-meta" />
      <span className="wx-hl-sign">Sizni kutamiz</span>
      <WaxSeal className="wx-hl-seal" monogram={monogram} />
      <WaxFoot invitation={invitation} className="wx-hl-foot" />
    </div>
  );
}

/* ========================================================================== */

const COMPOSITIONS: Record<WaxSealKey, (props: LayoutProps) => JSX.Element> = {
  classic: ClassicWaxSeal,
  handmade: HandmadeIvory,
  vintage: VintageEnvelope,
  deckle: DeckleEdgePaper,
  burgundy: BurgundySeal,
  floral: FloralWax,
  ribbon: RibbonEnvelope,
  heritage: HeritageLetter,
};

/** Renders the Wax Seal & Handmade composition of a template, when it has one. */
export function WaxSealComposition({ invitation, ...rest }: LayoutProps) {
  const key = waxSealKeyOf(invitation.templateId);
  if (!key) return null;
  const Component = COMPOSITIONS[key];
  return (
    <div className="wx-shell" data-wx={key} data-wx-name={WAX_SEAL_COMPOSITIONS[key].name}>
      <Component invitation={invitation} {...rest} />
    </div>
  );
}

export function waxSealCompositionName(invitation: Invitation): string | undefined {
  const key = waxSealKeyOf(invitation.templateId);
  return key ? WAX_SEAL_COMPOSITIONS[key].label : undefined;
}
