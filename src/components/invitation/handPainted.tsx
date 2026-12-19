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
  HAND_PAINTED_COMPOSITIONS,
  handPaintedKeyOf,
  type HandPaintedKey,
} from '../../lib/templates/handPainted';
import '../../styles/hand-painted.css';

/* ==========================================================================
   Shared painted artwork
   --------------------------------------------------------------------------
   Original vector illustrations with ink line work and soft colour washes.
   The watercolour edge is made with an SVG displacement filter, so painted
   shapes keep irregular, hand-made edges without images or clipart.
   ========================================================================== */

function Wash({
  className = '',
  d,
  fill = 'var(--hp-wash-1)',
  opacity = 0.55,
}: {
  className?: string;
  d: string;
  fill?: string;
  opacity?: number;
}) {
  return (
    <svg className={`hp-art hp-wash ${className}`} viewBox="0 0 300 300" aria-hidden="true">
      <path d={d} fill={fill} opacity={opacity} filter="url(#hp-wash-soft)" />
    </svg>
  );
}

/** Blossom shapes in a 220×220 coordinate space, usable inside any SVG. */
function BloomShapes({ variant = 'a' }: { variant?: 'a' | 'b' | 'c' }) {
  const petals = variant === 'b' ? [0, 51, 102, 153, 204, 255, 306] : variant === 'c' ? [0, 60, 120, 180, 240, 300] : [0, 72, 144, 216, 288];
  return (
    <>
      <g filter="url(#hp-wash)">
        {petals.map((angle) => (
          <path
            key={angle}
            className="hp-bloom__petal"
            d="M110 110 C86 88 78 50 98 22 C122 14 150 34 152 64 C154 88 134 104 110 110Z"
            transform={`rotate(${angle} 110 110)`}
          />
        ))}
        {petals.map((angle) => (
          <path
            key={`in-${angle}`}
            className="hp-bloom__petal hp-bloom__petal--deep"
            d="M110 110 C96 96 92 72 104 54 C120 50 136 62 138 80 C140 94 126 106 110 110Z"
            transform={`rotate(${angle + 30} 110 110)`}
          />
        ))}
      </g>
      <g className="hp-bloom__heart">
        {petals.map((angle) => (
          <circle
            key={angle}
            cx="110"
            cy="102"
            r="2.4"
            className="hp-bloom__seed"
            transform={`rotate(${angle} 110 108)`}
          />
        ))}
        <circle cx="110" cy="108" r="5" className="hp-bloom__centre" />
      </g>
    </>
  );
}

/** Loose watercolour blossom: overlapping translucent petal washes and a stained heart. */
function Bloom({ className = '', variant = 'a' }: { className?: string; variant?: 'a' | 'b' | 'c' }) {
  return (
    <svg className={`hp-art hp-bloom hp-bloom--${variant} ${className}`} viewBox="0 0 220 220" aria-hidden="true">
      <BloomShapes variant={variant} />
    </svg>
  );
}

/** Painted sprig: a curved stem with two-tone leaves and small berries. */
function PaintedSprig({ className = '' }: { className?: string }) {
  return (
    <svg className={`hp-art hp-sprig ${className}`} viewBox="0 0 220 320" aria-hidden="true">
      <path className="hp-line hp-line--stem" d="M84 316 C78 244 96 160 150 36" />
      {Array.from({ length: 8 }, (_, index) => {
        const t = index / 7;
        const y = 280 - t * 224;
        const x = 82 + t * 54;
        const size = 1 - t * 0.48;
        return (
          <g key={index} transform={`translate(${x} ${y}) scale(${size})`}>
            <path className="hp-leaf" d="M0 0 C-44 -6 -72 -30 -82 -60 C-46 -66 -16 -44 0 0Z" />
            <path className="hp-leaf hp-leaf--light" d="M0 0 C44 -12 70 -38 78 -68 C44 -70 16 -40 0 0Z" />
            <path className="hp-line hp-line--thin" d="M-4 -4 C-28 -18 -50 -36 -72 -54 M4 -4 C28 -20 48 -40 70 -62" />
          </g>
        );
      })}
      {[
        [140, 128], [162, 84], [176, 52],
      ].map(([cx, cy], index) => (
        <circle key={index} cx={cx} cy={cy} r="5.5" className="hp-berry" />
      ))}
    </svg>
  );
}

/** Line-drawn blossom for the pencil sketch: graphite petals, hatching, faint wash. */
function SketchBloom({ className = '', tint = false }: { className?: string; tint?: boolean }) {
  const petals = [0, 72, 144, 216, 288];
  return (
    <svg className={`hp-art hp-sketch-bloom ${className}`} viewBox="0 0 260 260" aria-hidden="true">
      {tint ? (
        <circle cx="130" cy="130" r="104" className="hp-sketch-bloom__wash" filter="url(#hp-wash-soft)" />
      ) : null}
      {petals.map((angle) => (
        <path
          key={angle}
          className="hp-sketch-line"
          d="M130 130 C104 112 86 72 100 40 C122 20 160 28 174 60 C186 90 164 118 130 130Z"
          transform={`rotate(${angle} 130 130)`}
        />
      ))}
      {petals.map((angle) => (
        <path
          key={`p-${angle}`}
          className="hp-sketch-line hp-sketch-line--thin"
          d="M120 116 C112 92 112 66 120 46 M132 116 C134 92 138 68 142 52 M126 118 C120 96 104 82 92 74"
          transform={`rotate(${angle} 130 130)`}
        />
      ))}
      <path className="hp-sketch-line" d="M116 130 C118 110 138 102 152 114 C166 126 162 146 148 152 C134 158 120 148 122 138 C124 130 132 128 138 132" />
      {petals.map((angle) => (
        <circle
          key={`d-${angle}`}
          cx="130"
          cy="116"
          r="2"
          className="hp-sketch-dot"
          transform={`rotate(${angle + 18} 130 130)`}
        />
      ))}
      {Array.from({ length: 8 }, (_, index) => (
        <path
          key={`h-${index}`}
          className="hp-sketch-line hp-sketch-line--hatch"
          d={`M${170 + index * 4} ${58 + index * 7} l${16 - index} ${-9 + index * 0.5}`}
        />
      ))}
    </svg>
  );
}

/** Hand-drawn venue: villa, cypress trees, hills and a garden marquee. */
function VenueDrawing({ className = '' }: { className?: string }) {
  return (
    <svg className={`hp-art hp-venue ${className}`} viewBox="0 0 700 380" aria-hidden="true">
      <g filter="url(#hp-wash-soft)">
        <path className="hp-venue__sky" d="M24 150 C120 64 260 40 392 62 C510 82 616 112 676 166 L676 214 L24 214Z" />
        <path className="hp-venue__hill hp-venue__hill--far" d="M10 232 C120 178 232 170 344 198 C476 170 584 178 692 222 L692 262 L10 262Z" />
        <path className="hp-venue__hill hp-venue__hill--near" d="M10 268 C150 240 300 246 420 266 C520 282 610 280 692 262 L692 320 L10 320Z" />
      </g>
      <g className="hp-venue__cypress">
        {[[74, 238, 1.05], [116, 248, 0.86], [620, 236, 1], [660, 246, 0.78]].map(([x, y, s], i) => (
          <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
            <path className="hp-venue__tree" d="M0 0 C-20 -44 -16 -116 0 -170 C18 -116 22 -44 0 0Z" />
            <path className="hp-line hp-line--thin" d="M0 -8 C-8 -56 -4 -112 0 -158" />
          </g>
        ))}
      </g>
      <g className="hp-venue__villa">
        <path className="hp-venue__roof" d="M258 150 L372 96 L486 150Z" />
        <path className="hp-line" d="M258 150 L372 96 L486 150 M270 150 H476" />
        <rect className="hp-venue__wall" x="282" y="150" width="180" height="120" />
        <path className="hp-line" d="M282 150 V270 M462 150 V270 M282 270 H462 M282 220 H462" />
        {[304, 340, 376, 412].map((x) => (
          <g key={x}>
            <rect className="hp-line hp-line--fill" x={x} y="164" width="16" height="114" />
            <path className="hp-line hp-line--thin" d={`M${x + 4} 164 V278 M${x + 12} 164 V278`} />
          </g>
        ))}
        <path className="hp-line" d="M250 284 H496 M238 294 H508 M226 304 H520" />
        <path className="hp-venue__door" d="M356 270 V224 C356 204 388 204 388 224 V270Z" />
        <circle cx="372" cy="128" r="7" className="hp-line hp-line--fill-warm" />
      </g>
      <g className="hp-venue__marquee">
        <path className="hp-venue__canopy" d="M512 266 L566 214 L634 214 L684 266Z" />
        <path className="hp-line" d="M512 266 L566 214 H634 L684 266 M540 266 L580 214 M564 266 V226 M604 266 V222 M640 266 L624 214" />
        <path className="hp-line" d="M520 268 V316 M676 268 V316 M520 292 H676" />
        {[530, 552, 574, 596, 618, 640, 662].map((x) => (
          <path key={x} className="hp-line hp-line--thin" d={`M${x} 274 ${x + 12} 292 ${x} 310`} />
        ))}
      </g>
      <g className="hp-venue__garden">
        {[170, 204, 238, 480, 508].map((x, i) => (
          <g key={x} transform={`translate(${x} ${266 + (i % 2) * 6})`}>
            <path className="hp-venue__bush" d="M-20 14 C-28 -8 -12 -26 4 -22 C14 -34 36 -28 38 -10 C48 0 42 16 26 18Z" />
            <path className="hp-line hp-line--thin" d="M-12 6 C-4 -6 10 -10 20 -2 M2 -14 C10 -18 20 -18 28 -10" />
          </g>
        ))}
      </g>
      <path className="hp-venue__path" d="M356 312 C366 334 368 358 362 380 H404 C396 358 394 334 398 312Z" />
    </svg>
  );
}

/** Hand-drawn couple: a bride with veil and a groom, ink lines and light wash. */
function CoupleDrawing({ className = '' }: { className?: string }) {
  return (
    <svg className={`hp-art hp-couple ${className}`} viewBox="0 0 340 460" aria-hidden="true">
      <g filter="url(#hp-wash-soft)">
        <ellipse cx="170" cy="438" rx="140" ry="20" className="hp-couple__ground" />
        <path className="hp-couple__veil" d="M118 86 C82 112 64 182 74 262 C98 240 110 196 118 150Z" />
        <path className="hp-couple__dress" d="M128 188 C114 240 104 320 92 418 C130 438 176 438 210 418 C204 330 196 250 182 188Z" />
        <path className="hp-couple__suit" d="M216 166 C244 160 264 176 268 200 C280 264 278 340 270 412 L224 412 C226 344 224 288 210 232Z" />
      </g>
      <g className="hp-couple__ink">
        <path className="hp-couple-line" d="M148 44 C166 36 188 38 202 50 C214 60 216 78 210 96 C204 114 188 128 170 128 C152 128 138 116 132 98 C126 78 132 54 148 44Z" />
        <path className="hp-couple-line hp-couple-line--thin" d="M132 76 C122 92 124 124 140 140 M150 52 C160 42 182 42 194 54" />
        <path className="hp-couple-line" d="M140 132 C146 148 156 154 170 154 C184 154 196 146 204 132" />
        <path className="hp-couple-line" d="M130 168 C154 196 176 206 196 196" />
        <path className="hp-couple-line hp-couple-line--thin" d="M186 188 C176 240 178 320 190 416 M108 300 C132 316 164 322 194 312 M100 356 C132 372 164 376 200 366" />
        <path className="hp-couple-line" d="M232 64 C248 54 266 60 272 76 C278 92 270 112 254 120 C238 126 222 118 216 102 C212 86 218 72 232 64Z" />
        <path className="hp-couple-line hp-couple-line--thin" d="M224 78 C238 70 258 72 266 84 M222 98 C226 104 234 110 244 112" />
        <path className="hp-couple-line" d="M212 150 C230 138 250 140 264 154 L272 176 C250 190 230 188 212 178Z" />
        <path className="hp-couple-line hp-couple-line--thin" d="M234 162 L224 206 L240 226 L254 204 L244 162 M236 204 L244 234 L252 202" />
        <path className="hp-couple-line" d="M240 232 C228 274 216 296 202 310" />
        <path className="hp-couple-line hp-couple-line--thin" d="M262 226 C262 292 258 356 252 410 M250 300 C258 306 266 308 272 304" />
        <path className="hp-couple-line hp-couple-line--thin" d="M222 408 L220 446 M270 406 L272 446 M188 434 C204 442 230 442 256 434" />
        <path className="hp-couple-line" d="M144 110 C150 106 158 106 164 110 M180 110 C186 106 194 106 200 110" />
        <path className="hp-couple-line hp-couple-line--thin" d="M162 122 C168 128 178 128 184 122" />
        <path className="hp-couple-line" d="M232 90 C238 86 246 86 252 90 M258 94 C262 96 266 96 270 94" />
        <path className="hp-couple-line hp-couple-line--thin" d="M240 106 C246 110 254 110 260 106" />
      </g>
      <g className="hp-couple__hearts">
        <path d="M64 56 C56 44 40 48 42 62 C44 74 64 86 64 86 C64 86 82 72 82 60 C82 48 68 44 64 56Z" />
        <path d="M286 142 C280 134 268 136 270 146 C271 154 286 162 286 162 C286 162 299 152 299 144 C299 136 289 134 286 142Z" />
        <path d="M46 210 C42 204 34 206 36 213 C37 218 46 224 46 224 C46 224 54 218 54 212 C54 206 48 204 46 210Z" />
      </g>
    </svg>
  );
}

/** Lemon branch: painted lemons, leaves and white blossom. */
function LemonBranch({ className = '' }: { className?: string }) {
  return (
    <svg className={`hp-art hp-lemon ${className}`} viewBox="0 0 320 200" aria-hidden="true">
      <path className="hp-line hp-line--stem" d="M8 168 C74 154 146 118 210 84 C250 62 282 46 312 32" />
      {Array.from({ length: 7 }, (_, index) => {
        const x = 36 + index * 38;
        const y = 156 - index * 18;
        return (
          <g key={index} transform={`translate(${x} ${y}) rotate(${-24 - index * 3})`}>
            <path className="hp-med-leaf" d="M0 0 C8 -30 34 -48 68 -46 C58 -20 34 -2 0 0Z" />
            <path className="hp-line hp-line--thin" d="M6 -4 C24 -18 44 -32 62 -42" />
            <path className="hp-med-leaf hp-med-leaf--dark" d="M0 0 C-10 22 -36 34 -64 28 C-48 8 -24 0 0 0Z" />
          </g>
        );
      })}
      <g className="hp-lemon__fruit">
        <path className="hp-lemon-fruit" d="M118 132 C112 108 132 90 158 94 C184 98 196 120 184 140 C170 160 136 158 118 132Z" />
        <path className="hp-line hp-line--thin" d="M126 126 C136 112 156 106 172 110 M130 138 C144 146 162 144 174 132" />
        <path className="hp-lemon-fruit hp-lemon-fruit--shade" d="M214 80 C210 62 226 48 246 52 C266 56 274 72 264 88 C252 104 226 102 214 80Z" />
        <path className="hp-line hp-line--thin" d="M222 76 C232 66 246 62 256 66" />
      </g>
      <g className="hp-lemon__bloom" transform="translate(250 38)">
        <path className="hp-lemon-petal" d="M0 0 C-18 -10 -20 -28 -4 -36 C10 -28 12 -10 0 0Z M0 0 C18 -10 20 -28 4 -36 C-10 -28 -12 -10 0 0Z M0 0 C-4 -22 2 -36 14 -38 C20 -24 14 -8 0 0Z" />
        <circle cx="2" cy="-18" r="4" className="hp-lemon-centre" />
      </g>
    </svg>
  );
}

/** Olive branch with slender grey-green leaves and olives. */
function OliveBranch({ className = '' }: { className?: string }) {
  return (
    <svg className={`hp-art hp-olive ${className}`} viewBox="0 0 280 220" aria-hidden="true">
      <path className="hp-line hp-line--stem" d="M10 200 C74 178 150 138 268 48" />
      {Array.from({ length: 10 }, (_, index) => {
        const t = index / 9;
        const x = 30 + t * 216;
        const y = 186 - t * 132;
        return (
          <g key={index} transform={`translate(${x} ${y}) rotate(${-58 + (index % 2 ? 56 : -16)})`}>
            <path className="hp-olive-leaf" d="M0 0 C10 -18 34 -24 58 -16 C46 4 22 8 0 0Z" />
            <path className="hp-line hp-line--thin" d="M4 -2 C20 -8 38 -12 54 -14" />
          </g>
        );
      })}
      {[
        [92, 172], [150, 132], [204, 92], [116, 150], [176, 110],
      ].map(([cx, cy], index) => (
        <ellipse key={index} cx={cx} cy={cy} rx="9" ry="12" className={index % 2 ? 'hp-olive-fruit' : 'hp-olive-fruit hp-olive-fruit--dark'} />
      ))}
    </svg>
  );
}

/** Tall botanical study: two blossoms on a curving stem with detailed leaves. */
function BotanicalStem({ className = '' }: { className?: string }) {
  return (
    <svg className={`hp-art hp-botanical-stem ${className}`} viewBox="0 0 300 900" aria-hidden="true">
      <g filter="url(#hp-wash-soft)">
        <path className="hp-stem-wash" d="M180 860 C150 690 140 500 160 300 C166 240 180 190 206 150" fill="none" />
      </g>
      <path className="hp-line hp-line--stem" d="M182 868 C152 690 144 500 162 300 C168 240 180 192 204 150" />
      {Array.from({ length: 10 }, (_, index) => {
        const t = index / 9;
        const y = 760 - t * 560;
        const x = 168 - Math.sin(t * Math.PI) * 22 + t * 26;
        const size = 1 - t * 0.4;
        return (
          <g key={index} transform={`translate(${x} ${y}) scale(${size})`}>
            <path className={index % 2 ? 'hp-bot-leaf' : 'hp-bot-leaf hp-bot-leaf--dark'} d="M0 0 C-56 -14 -92 -52 -102 -92 C-58 -90 -18 -54 0 0Z" />
            <path className="hp-line hp-line--thin" d="M-6 -6 C-36 -28 -66 -56 -94 -86 M-34 -34 C-40 -52 -44 -66 -50 -78 M-62 -60 C-66 -72 -70 -82 -76 -88" />
            <path className="hp-bot-leaf hp-bot-leaf--light" d="M0 0 C50 -22 84 -58 96 -100 C54 -92 16 -54 0 0Z" />
            <path className="hp-line hp-line--thin" d="M4 -6 C34 -30 62 -60 88 -92 M34 -38 C40 -54 44 -68 52 -80" />
          </g>
        );
      })}
      <g transform="translate(210 112) scale(0.72) translate(-110 -110)">
        <BloomShapes variant="b" />
      </g>
      <g transform="translate(62 356) rotate(-22) scale(0.56) translate(-110 -110)">
        <BloomShapes variant="a" />
      </g>
      <g transform="translate(96 606) rotate(18)">
        <g className="hp-bot-bud">
          <path d="M0 0 C-16 -10 -20 -36 -4 -50 C14 -40 18 -16 0 0Z" />
          <path className="hp-line hp-line--thin" d="M-2 -6 C-6 -20 -6 -34 0 -44" />
        </g>
      </g>
    </svg>
  );
}

/** Oil-painted landscape & still life inside a gilded frame. */
function PaintedFrameScene({ className = '' }: { className?: string }) {
  return (
    <svg className={`hp-art hp-oil ${className}`} viewBox="0 0 640 560" aria-hidden="true">
      <g filter="url(#hp-wash-soft)">
        <rect className="hp-oil__sky" x="18" y="18" width="604" height="300" />
        <path className="hp-oil__sun" d="M430 110 C466 96 502 118 500 150 C498 182 462 198 432 184 C402 170 402 126 430 110Z" />
        <path className="hp-oil__cloud" d="M74 108 C100 84 146 82 176 100 C204 88 244 96 256 118 C224 136 168 136 132 126 C106 134 76 126 74 108Z" />
        <path className="hp-oil__hill hp-oil__hill--far" d="M18 246 C112 190 216 184 310 214 C420 178 540 190 622 232 V318 H18Z" />
        <path className="hp-oil__hill hp-oil__hill--near" d="M18 294 C128 256 242 266 336 288 C432 260 540 264 622 288 V318 H18Z" />
        <rect className="hp-oil__water" x="18" y="318" width="604" height="224" />
        {[338, 376, 418, 462, 500].map((y, index) => (
          <path key={y} className="hp-oil__stroke" d={`M${80 + index * 42} ${y} h${140 + index * 46}`} />
        ))}
        <g className="hp-oil__cypress">
          <path d="M118 318 C96 262 100 196 122 148 C144 198 148 262 128 318Z" />
          <path d="M162 318 C146 282 148 236 164 206 C180 238 182 282 170 318Z" />
          <path d="M556 318 C534 268 538 204 560 162 C582 206 584 268 566 318Z" />
        </g>
        <g className="hp-oil__flowers" transform="translate(74 452)">
          {[0, 1, 2, 3, 4].map((i) => (
            <g key={i} transform={`translate(${i * 34} ${i % 2 ? -12 : 6})`}>
              <path className="hp-oil__stem" d="M16 76 C14 46 18 26 20 8" fill="none" />
              <circle cx="20" cy="4" r="15" />
              <circle cx="20" cy="4" r="6" className="hp-oil__flower-heart" />
            </g>
          ))}
        </g>
      </g>
    </svg>
  );
}

/** Architectural façade study: pediment, columns, arched door, washes and notes. */
function FacadeDrawing({ className = '' }: { className?: string }) {
  return (
    <svg className={`hp-art hp-facade ${className}`} viewBox="0 0 560 520" aria-hidden="true">
      <g filter="url(#hp-wash-soft)">
        <path className="hp-arch-wash hp-arch-wash--a" d="M98 96 L280 34 L462 96Z" />
        <rect className="hp-arch-wash hp-arch-wash--b" x="122" y="98" width="316" height="240" />
        <path className="hp-arch-wash hp-arch-wash--c" d="M98 344 H462 V414 H98Z" />
        <path className="hp-arch-wash hp-arch-wash--sky" d="M36 60 C120 18 212 26 286 54 C380 24 468 34 530 78 L530 150 C420 110 140 112 36 150Z" />
      </g>
      <g className="hp-facade__ink">
        <path className="hp-arch-line" d="M98 96 L280 34 L462 96 M98 96 H462 M122 78 L280 28 L438 78 M144 96 L280 52 L416 96" />
        <circle cx="280" cy="76" r="13" className="hp-arch-line" />
        <path className="hp-arch-line hp-arch-line--thin" d="M280 64 V88 M268 76 H292" />
        <path className="hp-arch-line" d="M122 96 V340 M158 96 V340 M402 96 V340 M438 96 V340 M158 116 H402 V340" />
        <path className="hp-arch-line hp-arch-line--thin" d="M130 102 V338 M150 102 V338 M410 102 V338 M430 102 V338" />
        <path className="hp-arch-line" d="M100 98 H460 M96 112 H464 M98 340 H462 M136 340 H426" />
        <path className="hp-arch-line" d="M220 340 V260 C220 220 280 220 280 260 V340 M280 340 V260 C280 220 340 220 340 260 V340" />
        <path className="hp-arch-line hp-arch-line--thin" d="M232 340 V262 C232 234 272 232 276 254 M288 336 V262 C290 234 328 234 328 262" />
        <path className="hp-arch-line" d="M164 128 H206 V210 H164Z M354 128 H396 V210 H354Z M254 128 H306 V176 H254Z" />
        <path className="hp-arch-line hp-arch-line--thin" d="M185 128 V210 M164 169 H206 M375 128 V210 M354 169 H396 M280 128 V176 M254 152 H306" />
        <path className="hp-arch-line" d="M74 414 H486 M58 426 H502 M42 438 H518" />
        <path className="hp-arch-line hp-arch-line--thin" d="M96 344 V410 M464 344 V410" />
        <path className="hp-arch-line hp-arch-line--thin hp-arch-line--dash" d="M122 62 V30 M438 62 V30 M36 96 H86 M474 96 H524 M36 340 H86 M474 340 H524" />
        <path className="hp-arch-line hp-arch-line--thin" d="M30 22 V7 M23 15 H37 M506 476 H536 M514 468 V484" />
        <path className="hp-arch-line hp-arch-line--thin" d="M156 468 H440 M156 462 V474 M440 462 V474 M178 464 L188 472 L178 480 L168 472Z" />
      </g>
    </svg>
  );
}

/* ==========================================================================
   1 — Watercolor Garden
   ========================================================================== */

function WatercolorGarden({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  return (
    <div className="hp hp--watercolor-garden">
      <Wash className="hpg-wash hpg-wash--top" d="M20 130 C40 30 150 6 236 36 C300 58 300 130 238 160 C168 194 70 188 34 158Z" />
      <Wash className="hpg-wash hpg-wash--corner" d="M0 0 H230 C204 40 150 66 84 68 C40 68 10 46 0 0Z" fill="var(--hp-wash-2)" opacity={0.5} />
      <Wash className="hpg-wash hpg-wash--bottom" d="M60 220 C110 150 220 144 276 186 C314 216 292 278 228 292 C158 306 76 280 60 220Z" fill="var(--hp-wash-2)" opacity={0.5} />
      <Bloom className="hpg-bloom hpg-bloom--a" variant="a" />
      <Bloom className="hpg-bloom hpg-bloom--b" variant="c" />
      <Bloom className="hpg-bloom hpg-bloom--c" variant="b" />
      <Bloom className="hpg-bloom hpg-bloom--d" variant="a" />
      <PaintedSprig className="hpg-sprig hpg-sprig--left" />
      <PaintedSprig className="hpg-sprig hpg-sprig--right" />
      <span className="hp-eyebrow hpg-eyebrow" data-field="eventTitle">{content.eventTitle}</span>
      <div className="hpg-names">
        <p className="hpg-name" data-field="firstName">{content.firstName}</p>
        {content.secondName ? (
          <>
            <span className="hpg-amp">&amp;</span>
            <p className="hpg-name" data-field="secondName">{content.secondName}</p>
          </>
        ) : null}
      </div>
      <figure className="hpg-photo" aria-hidden="true">
        <Photo invitation={invitation} slot="cover" className="hp-photo" />
      </figure>
      <p className="hp-message hpg-message" data-field="message">{message}</p>
      <dl className="hp-meta hpg-meta">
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
            {content.address ? <span className="hp-sub" data-field="address">{content.address}</span> : null}
          </dd>
        </div>
      </dl>
      <div className="hp-foot hpg-foot">
        <Parents invitation={invitation} />
        <span>{formatDateDots(content.dateISO)}</span>
      </div>
    </div>
  );
}

/* ==========================================================================
   2 — Illustrated Wedding Venue
   ========================================================================== */

function IllustratedVenue({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  return (
    <div className="hp hp--illustrated-venue">
      <Wash className="hpv-wash hpv-wash--sky" d="M6 110 C50 20 180 6 280 38 C330 54 330 130 280 152 C200 184 40 180 10 140Z" fill="var(--hp-wash-1)" opacity={0.6} />
      <span className="hp-script hpv-script">Save the date</span>
      <VenueDrawing className="hpv-scene" />
      <figure className="hpv-postcard" aria-hidden="true">
        <span className="hpv-tape hpv-tape--tl" />
        <span className="hpv-tape hpv-tape--tr" />
        <Photo invitation={invitation} slot="cover" className="hp-photo" />
      </figure>
      <div className="hpv-head">
        <span className="hp-eyebrow" data-field="eventTitle">{content.eventTitle}</span>
        <p className="hpv-name" data-field="firstName">{content.firstName}</p>
        {content.secondName ? (
          <>
            <span className="hpv-amp">&amp;</span>
            <p className="hpv-name hpv-name--second" data-field="secondName">{content.secondName}</p>
          </>
        ) : null}
      </div>
      <p className="hp-message hpv-message" data-field="message">{message}</p>
      <dl className="hp-meta hpv-meta">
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
            {content.address ? <span className="hp-sub" data-field="address">{content.address}</span> : null}
          </dd>
        </div>
      </dl>
      <div className="hp-foot hpv-foot">
        <Parents invitation={invitation} />
        <span>{formatDateDots(content.dateISO)} · {formatWeekday(content.dateISO)}</span>
      </div>
    </div>
  );
}

/* ==========================================================================
   3 — Botanical Art
   ========================================================================== */

function BotanicalArt({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  return (
    <div className="hp hp--botanical-art">
      <div className="hpb-frame" aria-hidden="true" />
      <span className="hpb-plate">Tab. VII</span>
      <span className="hpb-caption">Herbarium · {content.dateISO.slice(0, 4)}</span>
      <BotanicalStem className="hpb-stem" />
      <figure className="hpb-portrait" aria-hidden="true">
        <Photo invitation={invitation} slot="cover" className="hp-photo" />
        <span className="hpb-portrait-line" />
      </figure>
      <div className="hpb-body">
        <span className="hp-eyebrow" data-field="eventTitle">{content.eventTitle}</span>
        <div className="hpb-names">
          <p className="hpb-name" data-field="firstName">{content.firstName}</p>
          {content.secondName ? (
            <>
              <span className="hpb-amp">&amp;</span>
              <p className="hpb-name" data-field="secondName">{content.secondName}</p>
            </>
          ) : null}
        </div>
        <p className="hp-message hpb-message" data-field="message">{message}</p>
        <dl className="hp-meta hpb-meta">
          <div>
            <dt>Sana</dt>
            <dd data-field="dateISO">{formatLongDate(content.dateISO)}</dd>
          </div>
          <div>
            <dt>Vaqt</dt>
            <dd data-field="timeText">{content.timeText || '—'}</dd>
          </div>
          <div>
            <dt>Locus</dt>
            <dd>
              <span data-field="venue">{content.venue}</span>
              {content.address ? <span className="hp-sub" data-field="address">{content.address}</span> : null}
            </dd>
          </div>
        </dl>
        <div className="hp-foot hpb-foot">
          <Parents invitation={invitation} />
          <span>{formatDateDots(content.dateISO)}</span>
        </div>
      </div>
      <Bloom className="hpb-corner-bloom" variant="a" />
    </div>
  );
}

/* ==========================================================================
   4 — Hand-drawn Couple Story
   ========================================================================== */

function CoupleStory({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  return (
    <div className="hp hp--couple-story">
      <Wash className="hpc-wash" d="M30 120 C80 40 200 30 270 70 C320 104 300 170 240 190 C160 214 40 190 30 120Z" fill="var(--hp-wash-1)" opacity={0.5} />
      <span className="hp-script hpc-kicker" data-field="eventTitle">{content.eventTitle}</span>
      <div className="hpc-head">
        <p className="hpc-name" data-field="firstName">{content.firstName}</p>
        {content.secondName ? (
          <>
            <span className="hp-script hpc-amp">&amp;</span>
            <p className="hpc-name" data-field="secondName">{content.secondName}</p>
          </>
        ) : null}
      </div>
      <CoupleDrawing className="hpc-couple" />
      <figure className="hpc-snap hpc-snap--a" aria-hidden="true">
        <span className="hpc-tape" />
        <Photo invitation={invitation} slot="cover" className="hp-photo" />
        <figcaption className="hp-script">bizning kun</figcaption>
      </figure>
      <figure className="hpc-snap hpc-snap--b" aria-hidden="true">
        <span className="hpc-tape hpc-tape--left" />
        <Photo invitation={invitation} slot="secondary" className="hp-photo" />
        <figcaption className="hp-script">bog‘da</figcaption>
      </figure>
      <p className="hp-message hpc-message" data-field="message">{message}</p>
      <dl className="hp-meta hpc-meta">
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
            {content.address ? <span className="hp-sub" data-field="address">{content.address}</span> : null}
          </dd>
        </div>
      </dl>
      <div className="hp-foot hpc-foot">
        <Parents invitation={invitation} />
        <span className="hp-script">{formatDateDots(content.dateISO)}</span>
      </div>
    </div>
  );
}

/* ==========================================================================
   5 — Mediterranean Wedding
   ========================================================================== */

function MediterraneanWedding({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  return (
    <div className="hp hp--mediterranean">
      <div className="hpm-tile hpm-tile--top" aria-hidden="true" />
      <div className="hpm-tile hpm-tile--bottom" aria-hidden="true" />
      <Wash className="hpm-sun" d="M10 60 C40 20 110 14 150 44 C186 70 170 124 128 138 C80 154 24 132 14 96Z" fill="var(--hp-wash-1)" opacity={0.75} />
      <LemonBranch className="hpm-lemon hpm-lemon--top" />
      <OliveBranch className="hpm-olive" />
      <figure className="hpm-arch" aria-hidden="true">
        <Photo invitation={invitation} slot="cover" className="hp-photo" />
        <span className="hpm-arch-line" />
        <span className="hpm-arch-key" />
      </figure>
      <Bloom className="hpm-bloom hpm-bloom--left" variant="c" />
      <Bloom className="hpm-bloom hpm-bloom--right" variant="b" />
      <span className="hp-eyebrow hpm-eyebrow" data-field="eventTitle">{content.eventTitle}</span>
      <div className="hpm-names">
        <p className="hpm-name" data-field="firstName">{content.firstName}</p>
        {content.secondName ? (
          <>
            <span className="hpm-amp">&amp;</span>
            <p className="hpm-name" data-field="secondName">{content.secondName}</p>
          </>
        ) : null}
      </div>
      <p className="hp-message hpm-message" data-field="message">{message}</p>
      <dl className="hp-meta hpm-meta">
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
            {content.address ? <span className="hp-sub" data-field="address">{content.address}</span> : null}
          </dd>
        </div>
      </dl>
      <div className="hp-foot hpm-foot">
        <Parents invitation={invitation} />
        <span>{formatDateDots(content.dateISO)}</span>
      </div>
    </div>
  );
}

/* ==========================================================================
   6 — Floral Sketch
   ========================================================================== */

function FloralSketch({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  return (
    <div className="hp hp--floral-sketch">
      <SketchBloom className="hpf-bloom hpf-bloom--tl" tint />
      <SketchBloom className="hpf-bloom hpf-bloom--br" tint />
      <svg className="hp-art hpf-vine" viewBox="0 0 820 1180" aria-hidden="true">
        <path className="hp-sketch-line hp-sketch-line--thin" d="M18 250 C110 300 176 392 204 520 M790 940 C704 900 640 810 612 700" />
        {Array.from({ length: 7 }, (_, i) => (
          <path
            key={i}
            className="hp-sketch-line hp-sketch-line--thin"
            d={`M${44 + i * 22} ${278 + i * 34} c-26 -6 -42 6 -50 26 c24 6 42 -4 50 -26Z`}
          />
        ))}
        {Array.from({ length: 6 }, (_, i) => (
          <path
            key={i}
            className="hp-sketch-line hp-sketch-line--thin"
            d={`M${758 - i * 24} ${892 - i * 30} c26 -8 42 4 52 24 c-24 8 -44 0 -52 -24Z`}
          />
        ))}
      </svg>
      <span className="hp-eyebrow hpf-eyebrow" data-field="eventTitle">{content.eventTitle}</span>
      <div className="hpf-names">
        <p className="hpf-name" data-field="firstName">{content.firstName}</p>
        {content.secondName ? (
          <>
            <span className="hpf-amp">&amp;</span>
            <p className="hpf-name hpf-name--second" data-field="secondName">{content.secondName}</p>
          </>
        ) : null}
      </div>
      <figure className="hpf-photo" aria-hidden="true">
        <Photo invitation={invitation} slot="cover" className="hp-photo" />
        <span className="hpf-photo-sketch" />
      </figure>
      <p className="hp-message hpf-message" data-field="message">{message}</p>
      <dl className="hp-meta hpf-meta">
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
            {content.address ? <span className="hp-sub" data-field="address">{content.address}</span> : null}
          </dd>
        </div>
      </dl>
      <div className="hp-foot hpf-foot">
        <Parents invitation={invitation} />
        <span>{formatDateDots(content.dateISO)}</span>
      </div>
    </div>
  );
}

/* ==========================================================================
   7 — Vintage Painting
   ========================================================================== */

function VintagePainting({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  return (
    <div className="hp hp--vintage-painting">
      <div className="hpv-gold-frame" aria-hidden="true">
        <span className="hpv-gold-frame__inner" />
        <span className="hpv-gold-frame__corner hpv-gold-frame__corner--a" />
        <span className="hpv-gold-frame__corner hpv-gold-frame__corner--b" />
        <span className="hpv-gold-frame__corner hpv-gold-frame__corner--c" />
        <span className="hpv-gold-frame__corner hpv-gold-frame__corner--d" />
      </div>
      <PaintedFrameScene className="hpv-oil" />
      <figure className="hpv-portrait" aria-hidden="true">
        <Photo invitation={invitation} slot="cover" className="hp-photo hp-photo--painterly" />
        <span className="hpv-portrait-rim" />
      </figure>
      <Bloom className="hpv-still hpv-still--a" variant="b" />
      <Bloom className="hpv-still hpv-still--b" variant="a" />
      <PaintedSprig className="hpv-sprig" />
      <div className="hpv-plaque">
        <p className="hpv-name" data-field="firstName">{content.firstName}</p>
        {content.secondName ? (
          <>
            <span className="hp-script hpv-plaque-amp">&amp;</span>
            <p className="hpv-name hpv-name--second" data-field="secondName">{content.secondName}</p>
          </>
        ) : null}
        <span className="hp-eyebrow hpv-kicker" data-field="eventTitle">{content.eventTitle}</span>
      </div>
      <p className="hp-message hpv-message" data-field="message">{message}</p>
      <dl className="hp-meta hpv-meta">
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
            {content.address ? <span className="hp-sub" data-field="address">{content.address}</span> : null}
          </dd>
        </div>
      </dl>
      <div className="hp-foot hpv-foot">
        <Parents invitation={invitation} />
        <span>{formatDateDots(content.dateISO)}</span>
      </div>
    </div>
  );
}

/* ==========================================================================
   8 — Architectural Illustration
   ========================================================================== */

function ArchitecturalIllustration({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  return (
    <div className="hp hp--architectural">
      <div className="hpa-grid" aria-hidden="true" />
      <span className="hpa-dwg">DWG 01 · {content.dateISO.slice(0, 4)}</span>
      <span className="hpa-scale">1 : 100</span>
      <FacadeDrawing className="hpa-facade" />
      <figure className="hpa-photo" aria-hidden="true">
        <Photo invitation={invitation} slot="cover" className="hp-photo" />
        <span className="hpa-photo-wash" />
        <span className="hpa-photo-mark" />
      </figure>
      <Wash className="hpa-wash" d="M10 100 C50 20 170 10 240 50 C290 80 280 150 220 174 C150 198 40 170 10 130Z" fill="var(--hp-wash-1)" opacity={0.45} />
      <div className="hpa-head">
        <span className="hp-eyebrow" data-field="eventTitle">{content.eventTitle}</span>
        <p className="hpa-name" data-field="firstName">{content.firstName}</p>
        {content.secondName ? (
          <>
            <span className="hpa-amp">&amp;</span>
            <p className="hpa-name hpa-name--second" data-field="secondName">{content.secondName}</p>
          </>
        ) : null}
      </div>
      <p className="hp-message hpa-message" data-field="message">{message}</p>
      <dl className="hp-meta hpa-meta">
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
            {content.address ? <span className="hp-sub" data-field="address">{content.address}</span> : null}
          </dd>
        </div>
      </dl>
      <div className="hp-foot hpa-foot">
        <Parents invitation={invitation} />
        <span>{formatDateDots(content.dateISO)}</span>
      </div>
    </div>
  );
}

const COMPOSITIONS: Record<HandPaintedKey, (props: LayoutProps) => JSX.Element> = {
  'watercolor-garden': WatercolorGarden,
  'illustrated-venue': IllustratedVenue,
  'botanical-art': BotanicalArt,
  'couple-story': CoupleStory,
  mediterranean: MediterraneanWedding,
  'floral-sketch': FloralSketch,
  'vintage-painting': VintagePainting,
  architectural: ArchitecturalIllustration,
};

/** Filters shared by every painted illustration on the page. */
function PaintedDefs() {
  return (
    <svg className="hp-defs" width="0" height="0" aria-hidden="true" focusable="false">
      <defs>
        <filter id="hp-wash" x="-25%" y="-25%" width="150%" height="150%">
          <feTurbulence type="fractalNoise" baseFrequency="0.014 0.02" numOctaves="2" seed="9" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="13" xChannelSelector="R" yChannelSelector="G" result="rough" />
          <feGaussianBlur in="rough" stdDeviation="0.35" />
        </filter>
        <filter id="hp-wash-soft" x="-30%" y="-30%" width="160%" height="160%">
          <feTurbulence type="fractalNoise" baseFrequency="0.01 0.016" numOctaves="2" seed="5" result="noise2" />
          <feDisplacementMap in="SourceGraphic" in2="noise2" scale="26" xChannelSelector="R" yChannelSelector="G" result="rough2" />
          <feGaussianBlur in="rough2" stdDeviation="1.1" />
        </filter>
      </defs>
    </svg>
  );
}

/** Renders the Hand-painted composition of a template, when it has one. */
export function HandPaintedComposition({ invitation, ...rest }: LayoutProps) {
  const key = handPaintedKeyOf(invitation.templateId);
  if (!key) return null;
  const Component = COMPOSITIONS[key];
  return (
    <div className="hp-shell" data-hp={key} data-hp-name={HAND_PAINTED_COMPOSITIONS[key].name}>
      <PaintedDefs />
      <Component invitation={invitation} {...rest} />
    </div>
  );
}

export function handPaintedCompositionName(invitation: Invitation): string | undefined {
  const key = handPaintedKeyOf(invitation.templateId);
  return key ? HAND_PAINTED_COMPOSITIONS[key].label : undefined;
}
