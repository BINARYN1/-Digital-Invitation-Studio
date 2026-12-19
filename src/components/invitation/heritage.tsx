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
  HERITAGE_COMPOSITIONS,
  heritageKeyOf,
  type HeritageKey,
} from '../../lib/templates/heritage';
import '../../styles/heritage.css';

/* ==========================================================================
   Ornament kit — original Uzbek and Central Asian inspired vector patterns
   --------------------------------------------------------------------------
   Suzani rosette and vine bands, islimi scroll corners, girih eight-point
   stars, a Samarkand peshtoq portal, gul and pomegranate branches, cross-stitch
   embroidery bands, a book medallion and silk-road ribbons. All drawn in SVG.
   ========================================================================== */

/** Eight-point girih star built from two overlaid squares and an inner star. */
function GirihStar({ className = '' }: { className?: string }) {
  return (
    <svg className={`hz-art hz-girih ${className}`} viewBox="0 0 120 120" aria-hidden="true">
      <rect x="20" y="20" width="80" height="80" className="hz-girih__line" />
      <rect x="20" y="20" width="80" height="80" className="hz-girih__line" transform="rotate(45 60 60)" />
      <rect x="38" y="38" width="44" height="44" className="hz-girih__line hz-girih__line--thin" />
      <rect x="38" y="38" width="44" height="44" className="hz-girih__line hz-girih__line--thin" transform="rotate(45 60 60)" />
      <circle cx="60" cy="60" r="4" className="hz-girih__dot" />
    </svg>
  );
}

/** Thin horizontal band of linked girih stars. */
function GirihBand({ className = '' }: { className?: string }) {
  const stars = Array.from({ length: 11 }, (_, index) => 34 + index * 69.2);
  return (
    <svg className={`hz-art hz-girihband ${className}`} viewBox="0 0 760 42" aria-hidden="true">
      <path className="hz-girih__line hz-girih__line--thin" d="M4 21 H756" />
      {stars.map((x, index) => (
        <g key={x} transform={`translate(${x} 21)`}>
          <rect className="hz-girih__fill" x="-8" y="-8" width="16" height="16" transform="rotate(45)" />
          <rect className="hz-girih__line" x="-8" y="-8" width="16" height="16" />
          <rect className="hz-girih__line" x="-8" y="-8" width="16" height="16" transform="rotate(45)" />
          {index % 2 === 0 ? <circle cx="0" cy="0" r="2" className="hz-girih__dot" /> : null}
        </g>
      ))}
    </svg>
  );
}

/** Symmetric islimi divider: central eight-point star with scrolling leaves. */
function IslimiDivider({ className = '' }: { className?: string }) {
  return (
    <svg className={`hz-art hz-islimi-div ${className}`} viewBox="0 0 360 44" aria-hidden="true">
      <g className="hz-islimi-div__leaf">
        <path d="M152 22 C134 8 112 8 98 18 C112 24 132 28 152 22Z" />
        <path d="M152 22 C134 36 112 36 98 26 C112 20 132 16 152 22Z" />
        <path d="M118 14 C104 4 86 4 76 12 C88 18 104 18 118 14Z" />
        <path d="M118 30 C104 40 86 40 76 32 C88 26 104 26 118 30Z" />
        <path d="M208 22 C226 8 248 8 262 18 C248 24 228 28 208 22Z" />
        <path d="M208 22 C226 36 248 36 262 26 C248 20 228 16 208 22Z" />
        <path d="M242 14 C256 4 274 4 284 12 C272 18 256 18 242 14Z" />
        <path d="M242 30 C256 40 274 40 284 32 C272 26 256 26 242 30Z" />
      </g>
      <g className="hz-islimi-div__vine">
        <path d="M178 22 H182 M142 22 H104 C86 22 76 14 74 22 C72 30 86 34 92 26" />
        <path d="M182 22 H218 M218 22 H256 C274 22 284 14 286 22 C288 30 274 34 268 26" />
        <path d="M300 22 H332 M62 22 H28" />
      </g>
      <g transform="translate(180 22)">
        <rect className="hz-islimi-div__star" x="-10" y="-10" width="20" height="20" />
        <rect className="hz-islimi-div__star" x="-10" y="-10" width="20" height="20" transform="rotate(45)" />
        <circle cx="0" cy="0" r="3" className="hz-islimi-div__dot" />
      </g>
    </svg>
  );
}

/** Bukhara gold islimi corner scroll: one quadrant, mirrored by CSS. */
function IslimiCorner({ className = '' }: { className?: string }) {
  return (
    <svg className={`hz-art hz-islimi-corner ${className}`} viewBox="0 0 160 160" aria-hidden="true">
      <g className="hz-islimi-corner__vine">
        <path d="M8 10 C40 20 82 30 126 62 C148 78 152 100 132 108 C112 116 94 100 98 82 C102 68 120 64 130 76" />
        <path d="M10 8 C20 40 30 82 62 126 C78 148 100 152 108 132 C116 112 100 94 82 98 C68 102 64 120 76 130" />
        <path d="M44 34 C24 44 18 66 28 84 C40 74 46 56 44 34Z" />
        <path d="M134 92 C126 112 112 124 96 126 C100 112 114 98 134 92Z" />
      </g>
      <g className="hz-islimi-corner__leaf">
        <path d="M58 72 C42 62 28 64 20 74 C34 82 48 82 58 72Z" />
        <path d="M72 58 C62 42 64 28 74 20 C82 34 82 48 72 58Z" />
        <path d="M96 112 C110 110 126 116 136 128 C118 130 104 124 96 112Z" />
        <path d="M118 70 C130 58 144 56 154 62 C144 72 130 76 118 70Z" />
        <path d="M70 118 C58 130 56 144 62 154 C72 144 76 130 70 118Z" />
      </g>
      <g className="hz-islimi-corner__bud">
        <circle cx="60" cy="60" r="7" />
        <path d="M60 47 C66 53 70 57 74 60 C68 63 62 65 60 67 C58 65 52 63 46 60 C50 57 54 53 60 47Z" />
        <circle cx="138" cy="18" r="3.5" />
        <circle cx="18" cy="138" r="3.5" />
      </g>
    </svg>
  );
}

/** Book medallion: layered ring, star and petal frame with an open centre. */
function BookMedallion({ className = '' }: { className?: string }) {
  const petals = Array.from({ length: 12 }, (_, index) => index * 30);
  return (
    <svg className={`hz-art hz-book-med ${className}`} viewBox="0 0 180 180" aria-hidden="true">
      <circle cx="90" cy="90" r="84" className="hz-book-med__ring" />
      <circle cx="90" cy="90" r="75" className="hz-book-med__ring hz-book-med__ring--thin" />
      {petals.map((angle) => (
        <path
          key={angle}
          className="hz-book-med__petal"
          d="M90 22 C97 32 97 42 90 50 C83 42 83 32 90 22Z"
          transform={`rotate(${angle} 90 90)`}
        />
      ))}
      <g transform="translate(90 90)">
        <rect className="hz-book-med__star" x="-34" y="-34" width="68" height="68" />
        <rect className="hz-book-med__star" x="-34" y="-34" width="68" height="68" transform="rotate(45)" />
        <circle cx="0" cy="0" r="30" className="hz-book-med__core" />
      </g>
    </svg>
  );
}

/** Suzani rosette medallion: scalloped edge, almond petals, inner ring. */
function SuzaniRosette({ className = '' }: { className?: string }) {
  const petals = Array.from({ length: 8 }, (_, index) => index * 45);
  const smallPetals = Array.from({ length: 16 }, (_, index) => index * 22.5);
  return (
    <svg className={`hz-art hz-suz-med ${className}`} viewBox="0 0 440 440" aria-hidden="true">
      <circle cx="220" cy="220" r="208" className="hz-suz-med__ring hz-suz-med__ring--thin" />
      {smallPetals.map((angle) => (
        <path
          key={`s-${angle}`}
          className="hz-suz-med__bead"
          d="M220 20 C227 32 227 42 220 52 C213 42 213 32 220 20Z"
          transform={`rotate(${angle} 220 220)`}
        />
      ))}
      {petals.map((angle) => (
        <g key={angle} transform={`rotate(${angle} 220 220)`}>
          <path className="hz-suz-med__petal hz-suz-med__petal--a" d="M220 120 C196 90 194 54 220 24 C246 54 244 90 220 120Z" />
          <path className="hz-suz-med__petal hz-suz-med__petal--b" d="M220 116 C204 96 199 68 220 42 C241 68 236 96 220 116Z" />
          <path className="hz-suz-med__vein" d="M220 38 C216 70 216 94 220 112" />
        </g>
      ))}
      {petals.map((angle) => (
        <g key={`l-${angle}`} transform={`rotate(${angle + 22.5} 220 220)`}>
          <path className="hz-suz-med__leaf" d="M220 110 C202 100 188 82 186 58 C208 62 220 84 220 110Z" />
          <path className="hz-suz-med__leaf" d="M220 110 C238 100 252 82 254 58 C232 62 220 84 220 110Z" />
        </g>
      ))}
      <circle cx="220" cy="220" r="114" className="hz-suz-med__ring" />
      <circle cx="220" cy="220" r="106" className="hz-suz-med__dash" />
    </svg>
  );
}

/** Embroidered suzani band: vines, small flowers and paired leaves. */
function SuzaniBand({ className = '' }: { className?: string }) {
  const flowers = Array.from({ length: 9 }, (_, index) => 52 + index * 82);
  return (
    <svg className={`hz-art hz-suz-band ${className}`} viewBox="0 0 760 58" aria-hidden="true">
      <path className="hz-suz-band__rule" d="M4 8 H756 M4 50 H756" />
      <path className="hz-suz-band__rule hz-suz-band__rule--thin" d="M4 13 H756 M4 45 H756" />
      <path className="hz-suz-band__vine" d="M0 29 C20 18 40 18 52 29 C66 42 78 42 93 29 C108 16 124 16 139 29 C153 42 167 42 181 29 C195 16 211 16 226 29 C240 42 254 42 268 29 C282 16 298 16 313 29 C327 42 341 42 355 29 C369 16 385 16 400 29 C414 42 428 42 442 29 C456 16 472 16 487 29 C501 42 515 42 529 29 C543 16 559 16 574 29 C588 42 602 42 616 29 C630 16 646 16 661 29 C675 42 689 42 703 29 C716 18 736 18 760 29" />
      {flowers.map((x, index) => (
        <g key={x} transform={`translate(${x} 29)`}>
          <circle r="8.5" className={index % 2 ? 'hz-suz-band__flower hz-suz-band__flower--b' : 'hz-suz-band__flower'} />
          {Array.from({ length: 6 }, (_, petal) => (
            <ellipse key={petal} rx="7" ry="3.4" cx="11" cy="0" transform={`rotate(${petal * 60})`} className="hz-suz-band__petal" />
          ))}
          <circle r="3" className="hz-suz-band__heart" />
        </g>
      ))}
      {Array.from({ length: 8 }, (_, index) => (
        <g key={`v-${index}`} transform={`translate(${93 + index * 82} 29)`}>
          <path className="hz-suz-band__leaf" d="M0 -14 C13 -20 22 -12 20 0 C10 -2 2 -6 0 -14Z" />
          <path className="hz-suz-band__leaf" d="M0 14 C-13 20 -22 12 -20 0 C-10 2 -2 6 0 14Z" />
        </g>
      ))}
    </svg>
  );
}

/** Cross-stitch embroidery band: diamonds, X stitches and dotted rules. */
function EmbroideryBand({ className = '' }: { className?: string }) {
  const diamonds = Array.from({ length: 9 }, (_, index) => 62 + index * 80);
  const crosses = Array.from({ length: 8 }, (_, index) => 102 + index * 80);
  return (
    <svg className={`hz-art hz-em-band ${className}`} viewBox="0 0 760 62" aria-hidden="true">
      <path className="hz-em-band__edge" d="M4 7 H756 M4 55 H756" />
      <path className="hz-em-band__stitch" d="M4 14 H756 M4 48 H756" />
      {diamonds.map((x) => (
        <g key={x} transform={`translate(${x} 31)`}>
          <path className="hz-em-band__diamond" d="M0 -19 L19 0 L0 19 L-19 0Z" />
          <path className="hz-em-band__diamond hz-em-band__diamond--inner" d="M0 -11 L11 0 L0 11 L-11 0Z" />
          <path className="hz-em-band__x" d="M-4 -4 L4 4 M4 -4 L-4 4" />
        </g>
      ))}
      {crosses.map((x) => (
        <g key={x} transform={`translate(${x} 31)`}>
          <path className="hz-em-band__x hz-em-band__x--black" d="M-6 -6 L6 6 M6 -6 L-6 6" />
          <circle cx="0" cy="-15" r="2" className="hz-em-band__bead" />
          <circle cx="0" cy="15" r="2" className="hz-em-band__bead hz-em-band__bead--dark" />
        </g>
      ))}
    </svg>
  );
}

/** Samarkand peshtoq portal: tiled frame, pointed arch, columns, frieze. */
function PortalDrawing({ className = '' }: { className?: string }) {
  const stars = Array.from({ length: 9 }, (_, index) => 112 + index * 47);
  const muq = Array.from({ length: 5 }, (_, index) => index);
  return (
    <svg className={`hz-art hz-sm-portal ${className}`} viewBox="0 0 600 600" aria-hidden="true">
      {/* Outer frame and plinth */}
      <rect x="72" y="56" width="456" height="490" className="hz-sm-portal__wall" />
      <rect x="72" y="56" width="456" height="490" className="hz-sm-portal__frame" />
      <rect x="86" y="70" width="428" height="462" className="hz-sm-portal__frame hz-sm-portal__frame--thin" />
      {/* Frieze band */}
      <rect x="72" y="56" width="456" height="44" className="hz-sm-portal__frieze" />
      <path className="hz-sm-portal__line" d="M86 100 H514" />
      {stars.map((x) => (
        <g key={x} transform={`translate(${x} 78)`}>
          <rect x="-7" y="-7" width="14" height="14" className="hz-sm-portal__star" />
          <rect x="-7" y="-7" width="14" height="14" className="hz-sm-portal__star" transform="rotate(45)" />
        </g>
      ))}
      {/* Columns */}
      <rect x="92" y="108" width="30" height="438" className="hz-sm-portal__col" />
      <rect x="478" y="108" width="30" height="438" className="hz-sm-portal__col" />
      <path className="hz-sm-portal__line hz-sm-portal__line--thin" d="M99 108 V546 M106 108 V546 M115 108 V546 M485 108 V546 M494 108 V546 M501 108 V546" />
      {Array.from({ length: 12 }, (_, index) => (
        <path key={index} className="hz-sm-portal__band" d={`M92 ${132 + index * 34} H122 M478 ${132 + index * 34} H508`} />
      ))}
      {/* Spandrels with rosettes */}
      <path className="hz-sm-portal__spandrel" d="M136 108 H464 V300 C420 220 370 150 300 116 C230 150 180 220 136 300Z" />
      {[176, 424].map((cx) => (
        <g key={cx} transform={`translate(${cx} 168)`}>
          {Array.from({ length: 8 }, (_, index) => (
            <ellipse key={index} cx="13" cy="0" rx="10" ry="5" className="hz-sm-portal__rosette" transform={`rotate(${index * 45})`} />
          ))}
          <circle r="5" className="hz-sm-portal__rosette-heart" />
        </g>
      ))}
      <path className="hz-sm-portal__line hz-sm-portal__line--thin" d="M136 128 C200 140 250 150 300 150 C350 150 400 140 464 128" />
      {/* Pointed arch opening */}
      <path className="hz-sm-portal__opening" d="M170 550 V300 C170 230 220 160 300 118 C380 160 430 230 430 300 V550Z" />
      <path className="hz-sm-portal__arch" d="M170 550 V300 C170 230 220 160 300 118 C380 160 430 230 430 300 V550" />
      <path className="hz-sm-portal__arch hz-sm-portal__arch--inner" d="M186 550 V302 C186 240 230 176 300 136 C370 176 414 240 414 302 V550" />
      {/* Muqarnas cell hints at the arch head */}
      {muq.map((index) => (
        <path
          key={index}
          className="hz-sm-portal__arch hz-sm-portal__arch--muq"
          d={`M${216 + index * 24} 262 C${226 + index * 24} 232 ${268 + index * 8} 206 300 186 C${332 - index * 8} 206 ${374 - index * 24} 232 ${384 - index * 24} 262`}
          transform={`translate(${(2 - index) * 6} 12)`}
        />
      ))}
      {/* Base steps */}
      <path className="hz-sm-portal__line" d="M62 550 H538 M54 562 H546 M46 574 H554" />
    </svg>
  );
}

/** Floral crest: eight-petal gul with leaves and curling stems. */
function GulCrest({ className = '' }: { className?: string }) {
  return (
    <svg className={`hz-art hz-fl-crest ${className}`} viewBox="0 0 360 140" aria-hidden="true">
      <g className="hz-fl-flower" transform="translate(180 68)">
        {Array.from({ length: 8 }, (_, index) => (
          <path
            key={index}
            className={index % 2 ? 'hz-fl-flower__petal hz-fl-flower__petal--soft' : 'hz-fl-flower__petal'}
            d="M0 -12 C13 -28 12 -48 0 -62 C-12 -48 -13 -28 0 -12Z"
            transform={`rotate(${index * 45})`}
          />
        ))}
        {Array.from({ length: 8 }, (_, index) => (
          <path key={`v-${index}`} className="hz-fl-flower__vein" d="M0 -20 V-48" transform={`rotate(${index * 45})`} />
        ))}
        <circle r="12" className="hz-fl-flower__heart" />
        <circle r="4.5" className="hz-fl-flower__seed" transform="translate(0 -20)" />
        <circle r="3.5" className="hz-fl-flower__seed" transform="translate(18 6)" />
        <circle r="3.5" className="hz-fl-flower__seed" transform="translate(-18 6)" />
      </g>
      <g className="hz-fl-crest__stem">
        <path d="M120 70 C92 70 74 84 54 62 C42 50 26 46 12 52" />
        <path d="M240 70 C268 70 286 84 306 62 C318 50 334 46 348 52" />
      </g>
      <g className="hz-fl-crest__leaf">
        <path d="M62 62 C46 44 48 24 62 14 C72 30 72 48 62 62Z" />
        <path d="M84 78 C72 94 76 114 92 124 C100 106 96 88 84 78Z" />
        <path d="M298 62 C314 44 312 24 298 14 C288 30 288 48 298 62Z" />
        <path d="M276 78 C288 94 284 114 268 124 C260 106 264 88 276 78Z" />
      </g>
      <g className="hz-fl-crest__bud">
        <circle cx="34" cy="46" r="7" />
        <circle cx="326" cy="46" r="7" />
        <path d="M34 36 C38 26 34 18 26 16 C26 26 28 32 34 36Z" />
        <path d="M326 36 C322 26 326 18 334 16 C334 26 332 32 326 36Z" />
      </g>
    </svg>
  );
}

/** Pomegranate branch: leaves, blossoms and fruits on a curving stem. */
function PomegranateBranch({ className = '' }: { className?: string }) {
  return (
    <svg className={`hz-art hz-fl-branch ${className}`} viewBox="0 0 240 470" aria-hidden="true">
      <path className="hz-fl-branch__stem" d="M208 462 C176 396 170 330 138 268 C118 230 92 206 60 196" />
      <path className="hz-fl-branch__stem hz-fl-branch__stem--thin" d="M160 336 C126 328 96 306 78 274" />
      <path className="hz-fl-branch__stem hz-fl-branch__stem--thin" d="M146 286 C170 252 196 238 222 236" />
      {[
        [186, 420, -28], [164, 366, 22], [118, 250, -44], [86, 212, 12],
        [132, 318, -18], [96, 292, 34], [184, 252, -36], [206, 240, 8],
      ].map(([x, y, r], index) => (
        <g key={index} transform={`translate(${x} ${y}) rotate(${r})`}>
          <path className={index % 2 ? 'hz-fl-branch__leaf hz-fl-branch__leaf--dark' : 'hz-fl-branch__leaf'} d="M0 0 C14 -16 38 -22 60 -14 C46 6 22 12 0 0Z" />
          <path className="hz-fl-branch__vein" d="M4 -2 C20 -8 38 -13 54 -13" />
        </g>
      ))}
      {/* Pomegranates */}
      <g transform="translate(118 372)">
        <circle r="26" className="hz-fl-branch__fruit" />
        <path className="hz-fl-branch__crown" d="M-13 -24 L-15 -39 L-5 -31 L0 -42 L5 -31 L15 -39 L13 -24Z" />
        <path className="hz-fl-branch__vein" d="M-16 2 C-8 10 8 10 16 2 M-20 -8 C-10 -4 -4 -4 0 -8 M20 -8 C10 -4 4 -4 0 -8" />
      </g>
      <g transform="translate(190 300)">
        <circle r="18" className="hz-fl-branch__fruit hz-fl-branch__fruit--soft" />
        <path className="hz-fl-branch__crown" d="M-9 -16 L-10 -27 L-3 -21 L0 -29 L3 -21 L10 -27 L9 -16Z" />
        <path className="hz-fl-branch__vein" d="M-10 0 C-4 6 4 6 10 0" />
      </g>
      {/* Blossoms */}
      {[[54, 178], [154, 208]].map(([x, y], index) => (
        <g key={index} transform={`translate(${x} ${y})`}>
          {Array.from({ length: 5 }, (_, p) => (
            <ellipse key={p} cx="10" cy="0" rx="9" ry="5" className="hz-fl-branch__bloom" transform={`rotate(${p * 72})`} />
          ))}
          <circle r="4" className="hz-fl-branch__seed" />
        </g>
      ))}
    </svg>
  );
}

/** Silk-road ribbons for the contemporary template. */
function SilkRoadRibbons({ className = '' }: { className?: string }) {
  return (
    <svg className={`hz-art hz-sr-bg ${className}`} viewBox="0 0 820 1180" preserveAspectRatio="none" aria-hidden="true">
      {/* Ribbon behind the arch */}
      <path className="hz-sr-bg__lapis" d="M820 60 C712 96 656 174 640 288 C624 402 590 504 498 574 C444 614 382 634 314 640 L284 688 L314 716 C406 710 480 684 546 636 C644 564 682 464 698 346 C714 232 756 152 820 118Z" />
      <path className="hz-sr-bg__goldline" d="M820 60 C712 96 656 174 640 288 C624 402 590 504 498 574 C444 614 382 634 314 640" />
      {/* Terracotta ribbon */}
      <path className="hz-sr-bg__clay" d="M820 676 C708 720 650 792 590 868 C540 930 500 978 442 1002 C436 1030 430 1060 426 1096 C510 1066 566 1014 624 944 C686 870 742 802 820 768Z" />
      {/* Bottom silk bands */}
      <path className="hz-sr-bg__clay" d="M0 1004 C150 956 318 1026 480 996 C620 970 720 1006 820 976 L820 1180 L0 1180Z" />
      <path className="hz-sr-bg__lapis" d="M0 1084 C180 1040 340 1102 520 1070 C660 1044 750 1078 820 1058 L820 1180 L0 1180Z" />
      <path className="hz-sr-bg__goldline" d="M0 1004 C150 956 318 1026 480 996 C620 970 720 1006 820 976" />
      <path className="hz-sr-bg__goldline hz-sr-bg__goldline--thin" d="M0 1096 C180 1052 340 1114 520 1082 C660 1056 750 1090 820 1070" />
    </svg>
  );
}

function SilkRoadRoute({ className = '' }: { className?: string }) {
  return (
    <svg className={`hz-art hz-sr-route ${className}`} viewBox="0 0 820 110" aria-hidden="true">
      <path className="hz-sr-route__path" d="M78 70 C220 28 356 84 486 56 C600 32 690 70 766 40" />
      {[
        [78, 70], [228, 43], [376, 71], [520, 49], [660, 56], [766, 40],
      ].map(([cx, cy], index) => (
        <g key={index} transform={`translate(${cx} ${cy})`}>
          <rect x="-6" y="-6" width="12" height="12" className="hz-sr-route__node" transform="rotate(45)" />
          <circle r="2.4" className="hz-sr-route__dot" />
        </g>
      ))}
    </svg>
  );
}

/* ==========================================================================
   1 — Modern Suzani
   ========================================================================== */

function ModernSuzani({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  return (
    <div className="hz hz--suzani">
      <SuzaniBand className="hz-sz-band hz-sz-band--top" />
      <SuzaniBand className="hz-sz-band hz-sz-band--bottom" />
      <span className="hz-eyebrow hz-sz-eyebrow" data-field="eventTitle">{content.eventTitle}</span>
      <SuzaniRosette className="hz-sz-med" />
      <figure className="hz-sz-photo" aria-hidden="true">
        <Photo invitation={invitation} slot="cover" className="hz-photo" />
      </figure>
      <div className="hz-sz-names">
        <p className="hz-sz-name" data-field="firstName">{content.firstName}</p>
        {content.secondName ? (
          <>
            <span className="hz-sz-amp">&amp;</span>
            <p className="hz-sz-name hz-sz-name--second" data-field="secondName">{content.secondName}</p>
          </>
        ) : null}
      </div>
      <p className="hz-message hz-sz-message" data-field="message">{message}</p>
      <dl className="hz-meta hz-sz-meta">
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
            {content.address ? <span className="hz-sub" data-field="address">{content.address}</span> : null}
          </dd>
        </div>
      </dl>
      <GirihStar className="hz-sz-star" />
      <div className="hz-foot hz-sz-foot">
        <Parents invitation={invitation} />
        <span className="hz-sz-date">{formatDateDots(content.dateISO)}</span>
      </div>
    </div>
  );
}

/* ==========================================================================
   2 — Royal Bukhara
   ========================================================================== */

function RoyalBukhara({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  return (
    <div className="hz hz--bukhara">
      <div className="hz-by-frame" aria-hidden="true" />
      <IslimiCorner className="hz-by-corner hz-by-corner--tl" />
      <IslimiCorner className="hz-by-corner hz-by-corner--tr" />
      <IslimiCorner className="hz-by-corner hz-by-corner--bl" />
      <IslimiCorner className="hz-by-corner hz-by-corner--br" />
      <IslimiDivider className="hz-by-top" />
      <span className="hz-eyebrow hz-by-eyebrow" data-field="eventTitle">{content.eventTitle}</span>
      <div className="hz-by-names">
        <p className="hz-by-name" data-field="firstName">{content.firstName}</p>
        {content.secondName ? (
          <>
            <span className="hz-by-amp">&amp;</span>
            <p className="hz-by-name hz-by-name--second" data-field="secondName">{content.secondName}</p>
          </>
        ) : null}
      </div>
      <IslimiDivider className="hz-by-div" />
      <figure className="hz-by-photo" aria-hidden="true">
        <Photo invitation={invitation} slot="cover" className="hz-photo" />
      </figure>
      <p className="hz-message hz-by-message" data-field="message">{message}</p>
      <dl className="hz-meta hz-by-meta">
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
            {content.address ? <span className="hz-sub" data-field="address">{content.address}</span> : null}
          </dd>
        </div>
      </dl>
      <div className="hz-foot hz-by-foot">
        <Parents invitation={invitation} />
        <span>{formatDateDots(content.dateISO)} · {formatWeekday(content.dateISO)}</span>
      </div>
    </div>
  );
}

/* ==========================================================================
   3 — Samarkand Architecture
   ========================================================================== */

function SamarkandArchitecture({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  return (
    <div className="hz hz--samarkand">
      <svg className="hz-sm-defs" width="0" height="0" aria-hidden="true" focusable="false">
        <defs>
          <clipPath id="hz-sm-clip" clipPathUnits="objectBoundingBox">
            <path d="M0 1 L0 0.33 C0 0.22 0.14 0.09 0.5 0 C0.86 0.09 1 0.22 1 0.33 L1 1 Z" />
          </clipPath>
        </defs>
      </svg>
      <PortalDrawing className="hz-sm-portal" />
      <figure className="hz-sm-photo" aria-hidden="true">
        <Photo invitation={invitation} slot="cover" className="hz-photo" />
      </figure>
      <svg className="hz-art hz-sm-rim" viewBox="0 0 600 600" aria-hidden="true">
        <path d="M170 550 V300 C170 230 220 160 300 118 C380 160 430 230 430 300 V550" />
      </svg>
      <span className="hz-eyebrow hz-sm-eyebrow" data-field="eventTitle">{content.eventTitle}</span>
      <div className="hz-sm-names">
        <p className="hz-sm-name" data-field="firstName">{content.firstName}</p>
        {content.secondName ? (
          <>
            <span className="hz-sm-amp">&amp;</span>
            <p className="hz-sm-name hz-sm-name--second" data-field="secondName">{content.secondName}</p>
          </>
        ) : null}
      </div>
      <div className="hz-sm-rule" aria-hidden="true"><span>✦</span></div>
      <p className="hz-message hz-sm-message" data-field="message">{message}</p>
      <dl className="hz-meta hz-sm-meta">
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
            {content.address ? <span className="hz-sub" data-field="address">{content.address}</span> : null}
          </dd>
        </div>
      </dl>
      <div className="hz-foot hz-sm-foot">
        <Parents invitation={invitation} />
        <span>{formatDateDots(content.dateISO)}</span>
      </div>
    </div>
  );
}

/* ==========================================================================
   4 — Oriental Floral
   ========================================================================== */

function OrientalFloral({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  return (
    <div className="hz hz--floral">
      <GulCrest className="hz-fl-crest" />
      <span className="hz-eyebrow hz-fl-eyebrow" data-field="eventTitle">{content.eventTitle}</span>
      <PomegranateBranch className="hz-fl-branch hz-fl-branch--left" />
      <PomegranateBranch className="hz-fl-branch hz-fl-branch--right" />
      <figure className="hz-fl-photo" aria-hidden="true">
        <Photo invitation={invitation} slot="cover" className="hz-photo" />
        <span className="hz-fl-photo-rim" />
      </figure>
      <div className="hz-fl-names">
        <p className="hz-fl-name" data-field="firstName">{content.firstName}</p>
        {content.secondName ? (
          <>
            <span className="hz-fl-amp">&amp;</span>
            <p className="hz-fl-name hz-fl-name--second" data-field="secondName">{content.secondName}</p>
          </>
        ) : null}
      </div>
      <p className="hz-message hz-fl-message" data-field="message">{message}</p>
      <dl className="hz-meta hz-fl-meta">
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
            {content.address ? <span className="hz-sub" data-field="address">{content.address}</span> : null}
          </dd>
        </div>
      </dl>
      <div className="hz-foot hz-fl-foot">
        <Parents invitation={invitation} />
        <span>{formatDateDots(content.dateISO)}</span>
      </div>
    </div>
  );
}

/* ==========================================================================
   5 — Traditional Embroidery
   ========================================================================== */

function TraditionalEmbroidery({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  return (
    <div className="hz hz--embroidery">
      <EmbroideryBand className="hz-em-band hz-em-band--top" />
      <EmbroideryBand className="hz-em-band hz-em-band--bottom" />
      <span className="hz-eyebrow hz-em-eyebrow" data-field="eventTitle">{content.eventTitle}</span>
      <div className="hz-em-names">
        <p className="hz-em-name" data-field="firstName">{content.firstName}</p>
        {content.secondName ? (
          <>
            <span className="hz-em-amp">&amp;</span>
            <p className="hz-em-name hz-em-name--second" data-field="secondName">{content.secondName}</p>
          </>
        ) : null}
      </div>
      <div className="hz-em-rule" aria-hidden="true"><span /></div>
      <figure className="hz-em-photo" aria-hidden="true">
        <Photo invitation={invitation} slot="cover" className="hz-photo" />
        <span className="hz-em-stitch" />
      </figure>
      <p className="hz-message hz-em-message" data-field="message">{message}</p>
      <dl className="hz-meta hz-em-meta">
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
            {content.address ? <span className="hz-sub" data-field="address">{content.address}</span> : null}
          </dd>
        </div>
      </dl>
      <div className="hz-em-marks" aria-hidden="true">
        <span /><span /><span /><span /><span />
      </div>
      <div className="hz-foot hz-em-foot">
        <Parents invitation={invitation} />
        <span>{formatDateDots(content.dateISO)}</span>
      </div>
    </div>
  );
}

/* ==========================================================================
   6 — Minimal National Ornament
   ========================================================================== */

function MinimalNationalOrnament({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  return (
    <div className="hz hz--minimal">
      <GirihBand className="hz-mn-band hz-mn-band--top" />
      <GirihBand className="hz-mn-band hz-mn-band--bottom" />
      <span className="hz-mn-rail" aria-hidden="true" />
      <span className="hz-eyebrow hz-mn-eyebrow" data-field="eventTitle">{content.eventTitle}</span>
      <div className="hz-mn-names">
        <p className="hz-mn-name" data-field="firstName">{content.firstName}</p>
        {content.secondName ? (
          <>
            <span className="hz-mn-amp">&amp;</span>
            <p className="hz-mn-name hz-mn-name--second" data-field="secondName">{content.secondName}</p>
          </>
        ) : null}
      </div>
      <span className="hz-mn-photo-back" aria-hidden="true" />
      <figure className="hz-mn-photo" aria-hidden="true">
        <Photo invitation={invitation} slot="cover" className="hz-photo" />
      </figure>
      <p className="hz-message hz-mn-message" data-field="message">{message}</p>
      <span className="hz-mn-rule" aria-hidden="true" />
      <dl className="hz-meta hz-mn-meta">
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
            {content.address ? <span className="hz-sub" data-field="address">{content.address}</span> : null}
          </dd>
        </div>
      </dl>
      <GirihStar className="hz-mn-star" />
      <div className="hz-foot hz-mn-foot">
        <Parents invitation={invitation} />
        <span className="hz-mn-date">{formatDateDots(content.dateISO)}</span>
      </div>
    </div>
  );
}

/* ==========================================================================
   7 — Heritage Wedding Book
   ========================================================================== */

function HeritageWeddingBook({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  const initials = `${content.firstName.trim().charAt(0)}${content.secondName.trim().charAt(0)}`.toUpperCase();
  return (
    <div className="hz hz--book">
      <div className="hz-bk-cover">
        <span className="hz-bk-ribbon" aria-hidden="true" />
        <div className="hz-bk-pages">
          <div className="hz-bk-page hz-bk-page--left">
            <BookMedallion className="hz-bk-med" />
            <span className="hz-bk-initials" aria-hidden="true">{initials || 'A'}</span>
            <figure className="hz-bk-photo" aria-hidden="true">
              <Photo invitation={invitation} slot="cover" className="hz-photo" />
            </figure>
            <p className="hz-bk-date" data-field="dateISO">{formatDateDots(content.dateISO)}</p>
            <span className="hz-bk-week">{formatWeekday(content.dateISO)}</span>
            <IslimiDivider className="hz-bk-div" />
            <span className="hz-bk-script">Sizni kutamiz</span>
            <IslimiCorner className="hz-bk-corner hz-bk-corner--left" />
          </div>
          <span className="hz-bk-gutter" aria-hidden="true" />
          <div className="hz-bk-page hz-bk-page--right">
            <span className="hz-eyebrow hz-bk-eyebrow" data-field="eventTitle">{content.eventTitle}</span>
            <div className="hz-bk-names">
              <p className="hz-bk-name" data-field="firstName">{content.firstName}</p>
              {content.secondName ? (
                <>
                  <span className="hz-bk-amp">&amp;</span>
                  <p className="hz-bk-name hz-bk-name--second" data-field="secondName">{content.secondName}</p>
                </>
              ) : null}
            </div>
            <IslimiDivider className="hz-bk-div hz-bk-div--right" />
            <p className="hz-message hz-bk-message" data-field="message">{message}</p>
            <dl className="hz-meta hz-bk-meta">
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
                  {content.address ? <span className="hz-sub" data-field="address">{content.address}</span> : null}
                </dd>
              </div>
            </dl>
            <div className="hz-foot hz-bk-foot">
              <Parents invitation={invitation} />
              <span>{formatDateDots(content.dateISO)}</span>
            </div>
            <IslimiCorner className="hz-bk-corner hz-bk-corner--right" />
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   8 — Contemporary Silk Road
   ========================================================================== */

function ContemporarySilkRoad({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  return (
    <div className="hz hz--silkroad">
      <svg className="hz-sr-defs" width="0" height="0" aria-hidden="true" focusable="false">
        <defs>
          <clipPath id="hz-sr-clip" clipPathUnits="objectBoundingBox">
            <path d="M0 1 L0 0.36 C0 0.22 0.12 0.09 0.5 0 C0.88 0.09 1 0.22 1 0.36 L1 1 Z" />
          </clipPath>
        </defs>
      </svg>
      <SilkRoadRibbons className="hz-sr-bg" />
      <span className="hz-sr-arch-glow" aria-hidden="true" />
      <span className="hz-sr-arch" aria-hidden="true" />
      <figure className="hz-sr-photo" aria-hidden="true">
        <Photo invitation={invitation} slot="cover" className="hz-photo" />
      </figure>
      <span className="hz-eyebrow hz-sr-eyebrow" data-field="eventTitle">{content.eventTitle}</span>
      <div className="hz-sr-head">
        <p className="hz-sr-name" data-field="firstName">{content.firstName}</p>
        {content.secondName ? (
          <>
            <span className="hz-sr-amp">&amp;</span>
            <p className="hz-sr-name hz-sr-name--second" data-field="secondName">{content.secondName}</p>
          </>
        ) : null}
      </div>
      <span className="hz-sr-rule" aria-hidden="true" />
      <p className="hz-sr-when">
        <span data-field="dateISO">{formatLongDate(content.dateISO)}</span>
        <span className="hz-sr-when__dot" aria-hidden="true">·</span>
        <span data-field="timeText">{content.timeText || '—'}</span>
      </p>
      <p className="hz-sr-venue" data-field="venue">{content.venue}</p>
      {content.address ? <p className="hz-sr-address" data-field="address">{content.address}</p> : null}
      <p className="hz-message hz-sr-message" data-field="message">{message}</p>
      <div className="hz-foot hz-sr-foot">
        <Parents invitation={invitation} />
        <span>{formatDateDots(content.dateISO)}</span>
      </div>
      <dl className="hz-meta hz-sr-meta">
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
            {content.address ? <span className="hz-sub" data-field="address">{content.address}</span> : null}
          </dd>
        </div>
      </dl>
      <SilkRoadRoute className="hz-sr-route" />
    </div>
  );
}

const COMPOSITIONS: Record<HeritageKey, (props: LayoutProps) => JSX.Element> = {
  suzani: ModernSuzani,
  bukhara: RoyalBukhara,
  samarkand: SamarkandArchitecture,
  floral: OrientalFloral,
  embroidery: TraditionalEmbroidery,
  minimal: MinimalNationalOrnament,
  book: HeritageWeddingBook,
  silkroad: ContemporarySilkRoad,
};

/** Renders the Uzbek Heritage composition of a template, when it has one. */
export function HeritageComposition({ invitation, ...rest }: LayoutProps) {
  const key = heritageKeyOf(invitation.templateId);
  if (!key) return null;
  const Component = COMPOSITIONS[key];
  return (
    <div className="hz-shell" data-hz={key} data-hz-name={HERITAGE_COMPOSITIONS[key].name}>
      <Component invitation={invitation} {...rest} />
    </div>
  );
}

export function heritageCompositionName(invitation: Invitation): string | undefined {
  const key = heritageKeyOf(invitation.templateId);
  return key ? HERITAGE_COMPOSITIONS[key].label : undefined;
}
