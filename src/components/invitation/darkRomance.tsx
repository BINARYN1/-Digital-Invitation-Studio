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
  DARK_ROMANCE_COMPOSITIONS,
  darkRomanceKeyOf,
  type DarkRomanceKey,
} from '../../lib/templates/darkRomance';
import '../../styles/dark-romance.css';

/* ==========================================================================
   Botanical and ornamental artwork
   --------------------------------------------------------------------------
   Every drawing is flat vector art with layered solid fills and fine line
   work — no gradients. Colours come from the design's own `--dr-*` variables
   so each composition keeps a distinct floral palette (burgundy roses,
   moonlit white blossoms, white orchid, forest ferns, plum peonies, emerald
   laurel, charcoal thorns, gold constellations).
   ========================================================================== */

/** Layered garden rose: guard petals, cupped middle petals, tight spiral heart. */
function Rose({ className = '' }: { className?: string }) {
  const petal = 'M110 110 C72 98 46 64 58 30 C82 8 132 8 156 30 C170 62 148 98 110 110Z';
  const half = (count: number, offset: number, cls: string, scale: number) =>
    Array.from({ length: count }, (_, index) => (
      <path
        key={`${cls}-${index}`}
        className={cls}
        d={petal}
        transform={`rotate(${offset + (360 / count) * index} 110 110) translate(110 110) scale(${scale}) translate(-110 -110)`}
      />
    ));
  return (
    <svg className={`dr-art dr-rose ${className}`} viewBox="0 0 220 220" aria-hidden="true">
      <g>
        <path className="dr-stem" d="M112 170 C128 190 150 202 186 208" />
        <path className="dr-leaf-1" d="M136 182 C150 158 178 152 200 160 C190 182 166 192 136 182Z" />
        <path className="dr-leaf-line" d="M141 180 C158 172 178 165 196 161" />
        <path className="dr-leaf-2" d="M122 192 C104 202 82 200 66 188 C84 174 106 177 122 192Z" />
        <path className="dr-leaf-line" d="M118 190 C102 184 84 182 70 187" />
      </g>
      {half(5, 0, 'dr-petal-1', 1)}
      <g className="dr-rose__lines">
        {Array.from({ length: 5 }, (_, index) => (
          <path
            key={index}
            className="dr-petal-line"
            d="M110 110 C100 82 100 52 112 24"
            transform={`rotate(${index * 72} 110 110)`}
          />
        ))}
      </g>
      {half(5, 36, 'dr-petal-2', 0.72)}
      {half(4, 14, 'dr-petal-3', 0.46)}
      <path className="dr-petal-line" d="M96 104 C98 90 110 82 122 88 C134 94 138 108 130 120 C122 132 104 132 94 122 C86 112 88 98 100 90 C112 82 128 88 130 100 C132 112 120 120 110 118" />
      <circle cx="110" cy="108" r="5" className="dr-petal-1" />
      {[0, 60, 120, 180, 240, 300].map((angle) => (
        <circle
          key={angle}
          cx="110"
          cy="94"
          r="2"
          className="dr-gold-fill"
          opacity="0.75"
          transform={`rotate(${angle} 110 108)`}
        />
      ))}
    </svg>
  );
}

/** Ruffled peony: three rings of broad petals around a seeded heart. */
function Peony({ className = '' }: { className?: string }) {
  const rings: { count: number; offset: number; cls: string; d: string; scale: number }[] = [
    {
      count: 10,
      offset: 0,
      cls: 'dr-petal-1',
      scale: 1,
      d: 'M110 110 C74 102 50 66 68 32 C98 14 140 26 150 58 C156 82 138 102 110 110Z',
    },
    {
      count: 8,
      offset: 22,
      cls: 'dr-petal-2',
      scale: 0.76,
      d: 'M110 110 C82 102 64 74 78 46 C100 32 132 42 140 66 C144 86 130 102 110 110Z',
    },
    {
      count: 5,
      offset: 12,
      cls: 'dr-petal-3',
      scale: 0.52,
      d: 'M110 110 C92 104 80 82 90 62 C106 52 128 60 132 78 C134 92 124 104 110 110Z',
    },
  ];
  return (
    <svg className={`dr-art dr-peony ${className}`} viewBox="0 0 220 220" aria-hidden="true">
      <g transform="translate(0 114) scale(1 -1) translate(0 -114)">
        <path className="dr-leaf-1" d="M100 190 C78 170 50 172 34 188 C54 204 82 204 100 190Z" />
        <path className="dr-leaf-2" d="M122 190 C144 168 174 170 190 186 C170 204 140 204 122 190Z" />
      </g>
      {rings.flatMap((ring, ringIndex) =>
        Array.from({ length: ring.count }, (_, petalIndex) => {
          const angle = ring.offset + (360 / ring.count) * petalIndex;
          return (
            <path
              key={`${ringIndex}-${petalIndex}`}
              className={ring.cls}
              d={ring.d}
              transform={`rotate(${angle} 110 110) translate(110 110) scale(${ring.scale}) translate(-110 -110)`}
            />
          );
        }),
      )}
      <path className="dr-petal-line" d="M96 108 C100 96 112 92 122 98 M92 116 C100 126 114 128 124 120 M104 110 C108 104 116 104 118 110" />
      {[
        [100, 104],
        [112, 100],
        [118, 110],
        [108, 116],
        [98, 112],
        [110, 108],
      ].map(([cx, cy], index) => (
        <circle key={index} cx={cx} cy={cy} r="2.6" className="dr-gold-fill" />
      ))}
    </svg>
  );
}

/** White orchid corsage: five long petals, a ruffled lip and freckles. */
function Orchid({ className = '' }: { className?: string }) {
  return (
    <svg className={`dr-art dr-orchid ${className}`} viewBox="0 0 200 200" aria-hidden="true">
      <g>
        <path className="dr-stem" d="M100 142 C104 164 112 180 128 192" />
        <path className="dr-leaf-2" d="M108 168 C132 154 158 156 174 170 C154 184 126 184 108 168Z" />
        <path className="dr-leaf-line" d="M114 168 C132 164 150 162 168 168" />
      </g>
      <g transform="translate(100 92)">
        {[
          { r: 0, d: 'M0 4 C-20 -22 -16 -58 0 -74 C16 -58 20 -22 0 4Z' },
          { r: 58, d: 'M0 4 C-14 -18 -12 -46 0 -58 C12 -46 14 -18 0 4Z' },
          { r: -58, d: 'M0 4 C-14 -18 -12 -46 0 -58 C12 -46 14 -18 0 4Z' },
          { r: 118, d: 'M0 4 C-12 -14 -10 -40 0 -50 C10 -40 12 -14 0 4Z' },
          { r: -118, d: 'M0 4 C-12 -14 -10 -40 0 -50 C10 -40 12 -14 0 4Z' },
        ].map((petal, index) => (
          <path key={index} className="dr-orchid__petal" d={petal.d} transform={`rotate(${petal.r})`} />
        ))}
        <path className="dr-orchid__lip" d="M0 8 C-16 10 -22 26 -12 38 C-4 46 6 46 14 38 C22 26 14 10 0 8Z" />
        <path className="dr-orchid__lip-line" d="M-8 18 C-12 26 -6 34 2 34 C10 34 14 26 10 18" />
        {[
          [-6, 24],
          [4, 22],
          [-2, 30],
          [7, 29],
          [-8, 31],
        ].map(([cx, cy], index) => (
          <circle key={index} cx={cx} cy={cy} r="1.7" className="dr-orchid__freckle" />
        ))}
        <circle r="4.2" className="dr-gold-fill" />
      </g>
    </svg>
  );
}

/** Engraved fern frond with paired leaflets along a curved stem. */
function Fern({ className = '', mirrored = false }: { className?: string; mirrored?: boolean }) {
  const leaflets = [];
  for (let index = 0; index < 15; index += 1) {
    const y = 332 - index * 21;
    const width = 58 * (1 - index / 19);
    const rise = 12 + index * 0.5;
    leaflets.push(
      <path
        key={`l-${index}`}
        className={index % 2 === 0 ? 'dr-leaf-2' : 'dr-leaf-1'}
        d={`M68 ${y} C${68 - width * 0.5} ${y - rise} ${68 - width} ${y - rise * 0.2} ${68 - width + 6} ${y + 4} C${68 - width * 0.5} ${y + 9} 72 ${y + 5} 68 ${y}Z`}
      />,
      <path
        key={`r-${index}`}
        className={index % 2 === 0 ? 'dr-leaf-1' : 'dr-leaf-2'}
        d={`M74 ${y} C${74 + width * 0.5} ${y - rise} ${74 + width} ${y - rise * 0.2} ${74 + width - 6} ${y + 4} C${74 + width * 0.5} ${y + 9} 70 ${y + 5} 74 ${y}Z`}
      />,
    );
  }
  return (
    <svg
      className={`dr-art dr-fern ${className}`}
      viewBox="0 0 140 360"
      aria-hidden="true"
      style={mirrored ? { transform: 'scaleX(-1)' } : undefined}
    >
      <path className="dr-stem" d="M70 354 C64 286 68 184 84 26" />
      {leaflets}
      <path className="dr-leaf-line" d="M70 354 C66 286 70 184 84 28" />
    </svg>
  );
}

/** Leafy branch with paired leaves and small berries. */
function Branch({ className = '' }: { className?: string }) {
  return (
    <svg className={`dr-art dr-branch ${className}`} viewBox="0 0 300 160" aria-hidden="true">
      <path className="dr-stem" d="M10 140 C70 122 150 88 286 22" />
      {Array.from({ length: 8 }, (_, index) => {
        const x = 34 + index * 30;
        const y = 138 - index * 13.5;
        const size = 1 - index * 0.055;
        return (
          <g key={index} transform={`translate(${x} ${y}) scale(${size})`}>
            <path className="dr-leaf-2" d="M0 0 C4 -24 26 -40 54 -40 C46 -16 26 0 0 0Z" />
            <path className="dr-leaf-line" d="M4 -4 C18 -16 34 -28 50 -38" />
            <path className={index % 2 ? 'dr-leaf-1' : 'dr-leaf-2'} d="M0 0 C10 16 32 24 58 18 C46 4 24 -2 0 0Z" />
            <path className="dr-leaf-line" d="M4 2 C20 8 38 14 52 18" />
          </g>
        );
      })}
      {[
        [82, 118],
        [150, 80],
        [214, 48],
        [262, 30],
      ].map(([cx, cy], index) => (
        <circle key={index} cx={cx} cy={cy} r="4.2" className="dr-berry" />
      ))}
    </svg>
  );
}

/** Laurel wreath: two laurel branches meeting under a star. */
function Laurel({ className = '' }: { className?: string }) {
  return (
    <svg className={`dr-art dr-laurel ${className}`} viewBox="0 0 260 200" aria-hidden="true">
      {[0, 1].map((side) => (
        <g key={side} transform={side ? 'translate(260 0) scale(-1 1)' : undefined}>
          <path className="dr-stem" d="M130 186 C64 176 28 130 26 62 C60 82 96 128 128 180" />
          {Array.from({ length: 9 }, (_, index) => {
            const t = index / 8;
            const x = 32 + t * 92;
            const y = 168 - t * 112;
            return (
              <g key={index} transform={`translate(${x} ${y}) rotate(${-64 + t * 26})`}>
                <path className={index % 2 ? 'dr-leaf-1' : 'dr-leaf-2'} d="M0 0 C-6 -18 2 -34 18 -42 C24 -24 16 -8 0 0Z" />
                <path className="dr-leaf-line" d="M4 -4 C8 -14 12 -24 16 -36" />
              </g>
            );
          })}
        </g>
      ))}
      <path className="dr-gold-fill" d="M130 8 L136 22 L151 23 L139 32 L143 47 L130 39 L117 47 L121 32 L109 23 L124 22Z" />
    </svg>
  );
}

/** Thorn vine: a curling stem with sharp thorns and two dried rosebuds. */
function ThornVine({ className = '' }: { className?: string }) {
  return (
    <svg className={`dr-art dr-thorn ${className}`} viewBox="0 0 360 220" aria-hidden="true">
      <path className="dr-thorn__stem" d="M8 40 C70 110 150 170 250 170 C300 170 332 152 352 120" />
      <path className="dr-thorn__stem dr-thorn__stem--thin" d="M120 138 C150 100 196 82 244 92" />
      {[
        'M44 82 L30 62 L58 74Z',
        'M92 122 L74 112 L90 140Z',
        'M148 152 L132 140 L146 168Z',
        'M208 168 L196 148 L222 168Z',
        'M282 164 L292 146 L294 172Z',
        'M176 104 L162 92 L182 86Z',
        'M232 92 L244 76 L246 98Z',
      ].map((d, index) => (
        <path key={index} className="dr-thorn__spike" d={d} />
      ))}
      <g transform="translate(250 112)">
        <path className="dr-petal-1" d="M0 0 C-18 -14 -16 -40 0 -52 C16 -40 18 -14 0 0Z" />
        <path className="dr-petal-2" d="M0 0 C-10 -10 -8 -28 0 -36 C8 -28 10 -10 0 0Z" />
        <path className="dr-petal-line" d="M0 -8 C-4 -16 -2 -24 0 -30" />
      </g>
      <path className="dr-leaf-1" d="M64 110 C48 100 32 104 24 118 C42 126 58 124 64 110Z" />
      <path className="dr-leaf-2" d="M300 162 C314 148 334 146 348 154 C334 168 314 172 300 162Z" />
    </svg>
  );
}

/** Five-point crown drawn in open gold lines. */
function Crown({ className = '' }: { className?: string }) {
  return (
    <svg className={`dr-art dr-crown ${className}`} viewBox="0 0 180 120" aria-hidden="true">
      <path className="dr-gold-line" d="M20 96 L10 34 L50 66 L90 16 L130 66 L170 34 L160 96Z" />
      <path className="dr-gold-line" d="M20 96 H160 M30 108 H150" />
      <path className="dr-gold-line" d="M58 96 L64 78 M122 96 L116 78 M90 96 V74" />
      {[
        [10, 30],
        [90, 12],
        [170, 30],
        [64, 74],
        [116, 74],
        [90, 70],
      ].map(([cx, cy], index) => (
        <circle key={index} cx={cx} cy={cy} r="4.4" className="dr-gold-fill" />
      ))}
    </svg>
  );
}

/** Velvet swag drapery: three layered flat arcs with tassels. */
function Swag({ className = '' }: { className?: string }) {
  return (
    <svg className={`dr-art dr-swag ${className}`} viewBox="0 0 820 240" aria-hidden="true">
      <path className="dr-swag__velvet" d="M0 0 H820 V74 C740 150 620 186 520 150 C460 128 430 80 410 60 C390 80 360 128 300 150 C200 186 80 150 0 74Z" />
      <path className="dr-swag__fold" d="M0 40 C90 120 210 168 320 156 C360 150 392 118 410 88 C428 118 460 150 500 156 C610 168 730 120 820 40" />
      <path className="dr-swag__fold" d="M0 18 C100 84 220 120 330 108 C370 102 396 84 410 66 C424 84 450 102 490 108 C600 120 720 84 820 18" />
      <path className="dr-swag__trim" d="M0 74 C80 150 200 186 300 150 C360 128 390 80 410 60 C430 80 460 128 520 150 C620 186 740 150 820 74" />
      {[
        [24, 92],
        [796, 92],
      ].map(([x, y], index) => (
        <g key={index} transform={`translate(${x} ${y})`}>
          <path className="dr-gold-line" d="M0 0 C-10 22 10 32 0 54" />
          <circle r="8" className="dr-gold-fill" />
          <path className="dr-swag__tassel" d="M-6 10 L6 10 L12 46 C6 52 -6 52 -12 46Z" />
          <path className="dr-swag__fold" d="M-4 14 L-6 42 M0 14 V46 M4 14 L6 42" />
        </g>
      ))}
    </svg>
  );
}

/** Starfield with constellations, drawn once behind the celestial page. */
function Starfield({ className = '' }: { className?: string }) {
  const stars = [
    [94, 120, 2.2], [188, 64, 1.6], [286, 178, 2], [420, 56, 2.4], [540, 92, 1.5],
    [636, 150, 2], [724, 88, 2.2], [760, 258, 1.6], [66, 306, 1.8], [170, 338, 1.4],
    [388, 222, 1.4], [470, 260, 1.8], [580, 300, 1.4], [702, 376, 2], [746, 520, 1.5],
    [62, 560, 2], [130, 690, 1.4], [40, 820, 1.8], [782, 680, 1.8], [748, 900, 1.4],
    [700, 1040, 2], [96, 980, 1.5], [168, 1080, 1.8], [642, 1120, 1.5], [510, 1088, 1.3],
    [322, 1118, 1.6], [246, 880, 1.2], [612, 780, 1.2], [690, 860, 1.3], [82, 420, 1.3],
  ];
  const constellations = [
    'M188 64 L286 178 L420 56',
    'M636 150 L724 88 L760 258',
    'M62 560 L82 420 L170 338',
    'M700 1040 L642 1120 L510 1088',
    'M96 980 L168 1080 L246 880',
  ];
  return (
    <svg className={`dr-art dr-starfield ${className}`} viewBox="0 0 820 1180" aria-hidden="true">
      {constellations.map((d) => (
        <path key={d} d={d} className="dr-starfield__link" />
      ))}
      {stars.map(([cx, cy, r], index) => (
        <circle key={index} cx={cx} cy={cy} r={r} className="dr-starfield__star" />
      ))}
      {[
        [150, 200, 9],
        [664, 214, 10],
        [724, 744, 8],
        [128, 1010, 9],
        [560, 1000, 7],
      ].map(([cx, cy, size], index) => (
        <path
          key={index}
          className="dr-starfield__spark"
          d={`M${cx} ${cy - size} L${cx + size * 0.28} ${cy - size * 0.28} L${cx + size} ${cy} L${cx + size * 0.28} ${cy + size * 0.28} L${cx} ${cy + size} L${cx - size * 0.28} ${cy + size * 0.28} L${cx - size} ${cy} L${cx - size * 0.28} ${cy - size * 0.28}Z`}
        />
      ))}
    </svg>
  );
}

/* ==========================================================================
   1 — Burgundy Romance
   ========================================================================== */

function BurgundyRomance({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  return (
    <div className="dr dr--burgundy">
      <span className="dr-burg__rule" aria-hidden="true" />
      <header className="dr-burg__head">
        <span className="dr-eyebrow" data-field="eventTitle">
          {content.eventTitle}
        </span>
        <p className="dr-burg__name" data-field="firstName">
          {content.firstName}
        </p>
        {content.secondName ? (
          <>
            <span className="dr-burg__amp">&amp;</span>
            <p className="dr-burg__name dr-burg__name--second" data-field="secondName">
              {content.secondName}
            </p>
          </>
        ) : null}
      </header>
      <Rose className="dr-burg__rose dr-burg__rose--top" />
      <Rose className="dr-burg__rose dr-burg__rose--small" />
      <Branch className="dr-burg__branch" />
      <figure className="dr-burg__photo" aria-hidden="true">
        <Photo invitation={invitation} slot="cover" className="dr-photo" />
      </figure>
      <figure className="dr-burg__medallion" aria-hidden="true">
        <Photo invitation={invitation} slot="secondary" className="dr-photo" />
      </figure>
      <div className="dr-burg__body">
        <p className="dr-burg__msg" data-field="message">
          {message}
        </p>
        <dl className="dr-burg__meta">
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
                <span className="dr-sub" data-field="address">
                  {content.address}
                </span>
              ) : null}
            </dd>
          </div>
        </dl>
        <Parents invitation={invitation} />
      </div>
      <footer className="dr-burg__foot">
        <span className="dr-mono">{formatDateDots(content.dateISO).slice(0, 2)}</span>
        <span>{formatWeekday(content.dateISO)}</span>
        {content.dressCode ? <span>Dress code · {content.dressCode}</span> : null}
      </footer>
    </div>
  );
}

/* ==========================================================================
   2 — Midnight Garden
   ========================================================================== */

function MidnightGarden({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  return (
    <div className="dr dr--midnight-garden">
      <div className="dr-mg__trellis" aria-hidden="true" />
      <span className="dr-mg__moon" aria-hidden="true" />
      <span className="dr-eyebrow dr-mg__eyebrow" data-field="eventTitle">
        {content.eventTitle}
      </span>
      <figure className="dr-mg__arch" aria-hidden="true">
        <Photo invitation={invitation} slot="cover" className="dr-photo" />
        <span className="dr-mg__arch-line" />
      </figure>
      <Fern className="dr-mg__fern dr-mg__fern--left" />
      <Fern className="dr-mg__fern dr-mg__fern--right" mirrored />
      <Branch className="dr-mg__branch dr-mg__branch--left" />
      <Branch className="dr-mg__branch dr-mg__branch--right" />
      <Orchid className="dr-mg__bloom dr-mg__bloom--a" />
      <Peony className="dr-mg__bloom dr-mg__bloom--b" />
      <Peony className="dr-mg__bloom dr-mg__bloom--c" />
      <div className="dr-mg__names">
        <p className="dr-mg__name" data-field="firstName">
          {content.firstName}
        </p>
        {content.secondName ? (
          <>
            <span className="dr-mg__amp">&amp;</span>
            <p className="dr-mg__name" data-field="secondName">
              {content.secondName}
            </p>
          </>
        ) : null}
      </div>
      <p className="dr-mg__msg" data-field="message">
        {message}
      </p>
      <dl className="dr-mg__meta">
        <div>
          <dt>Sana</dt>
          <dd data-field="dateISO">{formatLongDate(content.dateISO)}</dd>
        </div>
        <div>
          <dt>Vaqt</dt>
          <dd data-field="timeText">{content.timeText || '—'}</dd>
        </div>
        <div>
          <dt>Manzil</dt>
          <dd>
            <span data-field="venue">{content.venue}</span>
            {content.address ? (
              <span className="dr-sub" data-field="address">
                {content.address}
              </span>
            ) : null}
          </dd>
        </div>
      </dl>
      <div className="dr-mg__foot">
        <Parents invitation={invitation} />
        <span className="dr-mg__foot-date">{formatDateDots(content.dateISO)}</span>
      </div>
    </div>
  );
}

/* ==========================================================================
   3 — Black Tie Wedding
   ========================================================================== */

function BlackTieWedding({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  return (
    <div className="dr dr--black-tie">
      <div className="dr-bt__hair dr-bt__hair--top" aria-hidden="true" />
      <span className="dr-eyebrow dr-bt__kicker" data-field="eventTitle">
        {content.eventTitle} · Black Tie
      </span>
      <div className="dr-bt__names">
        <p className="dr-bt__name" data-field="firstName">
          {content.firstName}
        </p>
        {content.secondName ? (
          <>
            <span className="dr-bt__amp">&amp;</span>
            <p className="dr-bt__name" data-field="secondName">
              {content.secondName}
            </p>
          </>
        ) : null}
      </div>
      <figure className="dr-bt__band" aria-hidden="true">
        <Photo invitation={invitation} slot="cover" className="dr-photo dr-photo--mono" />
        <span className="dr-bt__band-line" />
      </figure>
      <figure className="dr-bt__cameo" aria-hidden="true">
        <Photo invitation={invitation} slot="portrait" className="dr-photo dr-photo--mono" />
      </figure>
      <Orchid className="dr-bt__orchid" />
      <div className="dr-bt__bow" aria-hidden="true">
        <svg viewBox="0 0 120 46" className="dr-art">
          <path className="dr-gold-line" d="M60 23 C42 6 16 4 8 12 C2 20 4 34 12 38 C26 42 46 36 60 23Z" />
          <path className="dr-gold-line" d="M60 23 C78 6 104 4 112 12 C118 20 116 34 108 38 C94 42 74 36 60 23Z" />
          <path className="dr-gold-line" d="M56 20 L62 26 M64 20 L58 26" />
        </svg>
      </div>
      <div className="dr-bt__cols">
        <p className="dr-bt__msg" data-field="message">
          {message}
        </p>
        <dl className="dr-bt__meta">
          <div>
            <dt>Sana</dt>
            <dd data-field="dateISO">{formatLongDate(content.dateISO)}</dd>
          </div>
          <div>
            <dt>Vaqt</dt>
            <dd data-field="timeText">{content.timeText || '—'}</dd>
          </div>
          <div>
            <dt>Manzil</dt>
            <dd>
              <span data-field="venue">{content.venue}</span>
              {content.address ? (
                <span className="dr-sub" data-field="address">
                  {content.address}
                </span>
              ) : null}
            </dd>
          </div>
          {content.dressCode ? (
            <div>
              <dt>Dress code</dt>
              <dd>{content.dressCode}</dd>
            </div>
          ) : null}
        </dl>
      </div>
      <div className="dr-bt__foot">
        <span className="dr-bt__mono" aria-hidden="true">
          {`${content.firstName.charAt(0)}${content.secondName.charAt(0)}`}
        </span>
        <Parents invitation={invitation} />
        <span className="dr-bt__date">{formatDateDots(content.dateISO)}</span>
      </div>
      <div className="dr-bt__hair dr-bt__hair--bottom" aria-hidden="true" />
    </div>
  );
}

/* ==========================================================================
   4 — Dark Botanical
   ========================================================================== */

function DarkBotanical({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  return (
    <div className="dr dr--dark-botanical">
      <div className="dr-db__frame" aria-hidden="true" />
      <span className="dr-db__plate">Herbarium · {content.dateISO.slice(0, 4)}</span>
      <span className="dr-eyebrow dr-db__eyebrow" data-field="eventTitle">
        {content.eventTitle}
      </span>
      <figure className="dr-db__round" aria-hidden="true">
        <Photo invitation={invitation} slot="cover" className="dr-photo" />
        <span className="dr-db__round-ring" />
      </figure>
      <figure className="dr-db__inset" aria-hidden="true">
        <Photo invitation={invitation} slot="secondary" className="dr-photo" />
      </figure>
      <Fern className="dr-db__fern dr-db__fern--left" />
      <Fern className="dr-db__fern dr-db__fern--right" mirrored />
      <Branch className="dr-db__branch dr-db__branch--top" />
      <Rose className="dr-db__rose" />
      <div className="dr-db__names">
        <p className="dr-db__name" data-field="firstName">
          {content.firstName}
        </p>
        {content.secondName ? (
          <>
            <span className="dr-db__amp">&amp;</span>
            <p className="dr-db__name" data-field="secondName">
              {content.secondName}
            </p>
          </>
        ) : null}
      </div>
      <div className="dr-db__leafrule" aria-hidden="true">
        <span />
        <svg viewBox="0 0 60 24" className="dr-art">
          <path className="dr-leaf-2" d="M2 12 C14 2 34 2 56 12 C36 22 16 22 2 12Z" />
          <path className="dr-leaf-line" d="M8 12 H50" />
        </svg>
        <span />
      </div>
      <p className="dr-db__msg" data-field="message">
        {message}
      </p>
      <dl className="dr-db__meta">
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
              <span className="dr-sub" data-field="address">
                {content.address}
              </span>
            ) : null}
          </dd>
        </div>
      </dl>
      <div className="dr-db__foot">
        <Parents invitation={invitation} />
        <span className="dr-db__date">{formatDateDots(content.dateISO)}</span>
      </div>
    </div>
  );
}

/* ==========================================================================
   5 — Velvet Romance
   ========================================================================== */

function VelvetRomance({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  return (
    <div className="dr dr--velvet-romance">
      <Swag className="dr-vel__swag" />
      <figure className="dr-vel__oval dr-vel__oval--left" aria-hidden="true">
        <Photo invitation={invitation} slot="cover" className="dr-photo" />
      </figure>
      <figure className="dr-vel__oval dr-vel__oval--right" aria-hidden="true">
        <Photo invitation={invitation} slot="secondary" className="dr-photo" />
      </figure>
      <Peony className="dr-vel__peony dr-vel__peony--left" />
      <Peony className="dr-vel__peony dr-vel__peony--right" />
      <Branch className="dr-vel__branch" />
      <span className="dr-eyebrow dr-vel__eyebrow" data-field="eventTitle">
        {content.eventTitle}
      </span>
      <div className="dr-vel__names">
        <p className="dr-vel__name" data-field="firstName">
          {content.firstName}
        </p>
        {content.secondName ? (
          <>
            <span className="dr-vel__amp">va</span>
            <p className="dr-vel__name" data-field="secondName">
              {content.secondName}
            </p>
          </>
        ) : null}
      </div>
      <p className="dr-vel__msg" data-field="message">
        {message}
      </p>
      <div className="dr-vel__rule" aria-hidden="true">
        <span />
        <i />
        <span />
      </div>
      <dl className="dr-vel__meta">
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
              <span className="dr-sub" data-field="address">
                {content.address}
              </span>
            ) : null}
          </dd>
        </div>
      </dl>
      <div className="dr-vel__foot">
        <Parents invitation={invitation} />
        <span>{formatDateDots(content.dateISO)}</span>
      </div>
    </div>
  );
}

/* ==========================================================================
   6 — Royal Emerald
   ========================================================================== */

function RoyalEmerald({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  return (
    <div className="dr dr--royal-emerald">
      <aside className="dr-em__spine">
        <Crown className="dr-em__crown" />
        <div className="dr-em__vertical" aria-hidden="true">
          <span data-field="firstName">{content.firstName}</span>
          {content.secondName ? (
            <>
              <i>&amp;</i>
              <span data-field="secondName">{content.secondName}</span>
            </>
          ) : null}
        </div>
        <span className="dr-em__spine-date">{formatDateDots(content.dateISO)}</span>
        <span className="dr-em__mono">{`${content.firstName.charAt(0)}${content.secondName.charAt(0)}`}</span>
      </aside>
      <figure className="dr-em__photo" aria-hidden="true">
        <Photo invitation={invitation} slot="cover" className="dr-photo" />
        <span className="dr-em__photo-line" />
        <span className="dr-em__corner dr-em__corner--a" />
        <span className="dr-em__corner dr-em__corner--b" />
      </figure>
      <Branch className="dr-em__branch dr-em__branch--top" />
      <Laurel className="dr-em__laurel" />
      <div className="dr-em__content">
        <span className="dr-eyebrow" data-field="eventTitle">
          {content.eventTitle}
        </span>
        <p className="dr-em__msg" data-field="message">
          {message}
        </p>
        <dl className="dr-em__meta">
          <div>
            <dt>Sana</dt>
            <dd data-field="dateISO">
              {formatLongDate(content.dateISO)}
              <span className="dr-sub">{formatWeekday(content.dateISO)}</span>
            </dd>
          </div>
          <div>
            <dt>Vaqt</dt>
            <dd data-field="timeText">{content.timeText || '—'}</dd>
          </div>
          <div>
            <dt>Manzil</dt>
            <dd>
              <span data-field="venue">{content.venue}</span>
              {content.address ? (
                <span className="dr-sub" data-field="address">
                  {content.address}
                </span>
              ) : null}
            </dd>
          </div>
          {content.dressCode ? (
            <div>
              <dt>Dress code</dt>
              <dd>{content.dressCode}</dd>
            </div>
          ) : null}
        </dl>
        <div className="dr-em__foot">
          <Parents invitation={invitation} />
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   7 — Gothic Editorial
   ========================================================================== */

function GothicEditorial({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  const day = content.dateISO ? content.dateISO.slice(8, 10) : '';
  const month = content.dateISO ? formatLongDate(content.dateISO).replace(/^\d+\s*/, '') : '';
  return (
    <div className="dr dr--gothic-editorial">
      <div className="dr-got__masthead" aria-hidden="true">
        <span data-field="firstName">{content.firstName}</span>
        {content.secondName ? (
          <>
            <i>&amp;</i>
            <span data-field="secondName">{content.secondName}</span>
          </>
        ) : null}
      </div>
      <figure className="dr-got__photo" aria-hidden="true">
        <Photo invitation={invitation} slot="cover" className="dr-photo dr-photo--gothic" />
        <span className="dr-got__photo-offset" />
      </figure>
      <figure className="dr-got__strip" aria-hidden="true">
        <Photo invitation={invitation} slot="secondary" className="dr-photo dr-photo--gothic" />
      </figure>
      <ThornVine className="dr-got__thorns dr-got__thorns--top" />
      <Rose className="dr-got__rose" />
      <div className="dr-got__date">
        <span className="dr-got__day">{day || '01'}</span>
        <span className="dr-got__month">
          {month}
          <em>{content.timeText || '18:00'}</em>
        </span>
      </div>
      <span className="dr-eyebrow dr-got__kicker" data-field="eventTitle">
        {content.eventTitle} — {content.dateISO.slice(0, 4)}
      </span>
      <div className="dr-got__cols">
        <p className="dr-got__msg" data-field="message">
          {message}
        </p>
        <dl className="dr-got__meta">
          <div>
            <dt>Sana</dt>
            <dd data-field="dateISO">{formatLongDate(content.dateISO)}</dd>
          </div>
          <div>
            <dt>Vaqt</dt>
            <dd data-field="timeText">{content.timeText || '—'}</dd>
          </div>
          <div>
            <dt>Manzil</dt>
            <dd>
              <span data-field="venue">{content.venue}</span>
              {content.address ? (
                <span className="dr-sub" data-field="address">
                  {content.address}
                </span>
              ) : null}
            </dd>
          </div>
        </dl>
      </div>
      <footer className="dr-got__foot">
        <Parents invitation={invitation} />
        <span>{formatDateDots(content.dateISO)}</span>
      </footer>
    </div>
  );
}

/* ==========================================================================
   8 — Midnight Celestial
   ========================================================================== */

function MidnightCelestial({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  return (
    <div className="dr dr--midnight-celestial">
      <Starfield className="dr-cel__sky" />
      <span className="dr-cel__moon" aria-hidden="true" />
      <span className="dr-eyebrow dr-cel__eyebrow" data-field="eventTitle">
        {content.eventTitle}
      </span>
      <div className="dr-cel__orbits" aria-hidden="true">
        <span className="dr-cel__orbit dr-cel__orbit--a" />
        <span className="dr-cel__orbit dr-cel__orbit--b" />
        <span className="dr-cel__orbit-dot dr-cel__orbit-dot--a" />
        <span className="dr-cel__orbit-dot dr-cel__orbit-dot--b" />
        <figure className="dr-cel__photo">
          <Photo invitation={invitation} slot="cover" className="dr-photo" />
        </figure>
      </div>
      <div className="dr-cel__names">
        <p className="dr-cel__name" data-field="firstName">
          {content.firstName}
        </p>
        {content.secondName ? (
          <>
            <span className="dr-cel__amp">✦</span>
            <p className="dr-cel__name" data-field="secondName">
              {content.secondName}
            </p>
          </>
        ) : null}
      </div>
      <p className="dr-cel__msg" data-field="message">
        {message}
      </p>
      <div className="dr-cel__rule" aria-hidden="true">
        <span />
        <i>✦</i>
        <span />
      </div>
      <dl className="dr-cel__meta">
        <div>
          <dt>Sana</dt>
          <dd data-field="dateISO">{formatLongDate(content.dateISO)}</dd>
        </div>
        <div>
          <dt>Vaqt</dt>
          <dd data-field="timeText">{content.timeText || '—'}</dd>
        </div>
        <div>
          <dt>Manzil</dt>
          <dd>
            <span data-field="venue">{content.venue}</span>
            {content.address ? (
              <span className="dr-sub" data-field="address">
                {content.address}
              </span>
            ) : null}
          </dd>
        </div>
      </dl>
      <div className="dr-cel__foot">
        <Parents invitation={invitation} />
        <span>{formatDateDots(content.dateISO)} · {formatWeekday(content.dateISO)}</span>
      </div>
    </div>
  );
}

const COMPOSITIONS: Record<DarkRomanceKey, (props: LayoutProps) => JSX.Element> = {
  burgundy: BurgundyRomance,
  'midnight-garden': MidnightGarden,
  'black-tie': BlackTieWedding,
  'dark-botanical': DarkBotanical,
  velvet: VelvetRomance,
  'royal-emerald': RoyalEmerald,
  gothic: GothicEditorial,
  celestial: MidnightCelestial,
};

/** Renders the Dark Romance composition of a template, when it has one. */
export function DarkRomanceComposition({ invitation, ...rest }: LayoutProps) {
  const key = darkRomanceKeyOf(invitation.templateId);
  if (!key) return null;
  const Component = COMPOSITIONS[key];
  return (
    <div className="dr-shell" data-dr={key} data-dr-name={DARK_ROMANCE_COMPOSITIONS[key].name}>
      <Component invitation={invitation} {...rest} />
    </div>
  );
}

export function darkRomanceCompositionName(invitation: Invitation): string | undefined {
  const key = darkRomanceKeyOf(invitation.templateId);
  return key ? DARK_ROMANCE_COMPOSITIONS[key].label : undefined;
}
