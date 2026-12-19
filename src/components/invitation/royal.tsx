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
  ROYAL_COMPOSITIONS,
  royalKeyOf,
  type RoyalKey,
} from '../../lib/templates/royal';
import '../../styles/royal-palace.css';

/* ==========================================================================
   Ornament kit — original royal European palace vector ornaments
   --------------------------------------------------------------------------
   A crown crest, laurel wreath, acanthus corner scrolls, guilloche bands,
   a classical divider, a rococo cartouche, ribbon bow and banner, rosette
   corner blocks, a garden pergola garland, peony garlands, a classical
   palace elevation and an eight-point palace star. All drawn in SVG with
   solid fills and fine lines; CSS adds the embossed paper grain.
   ========================================================================== */

function CrownCrest({ className = '' }: { className?: string }) {
  return (
    <svg className={`ry-art ry-crown ${className}`} viewBox="0 0 200 140" aria-hidden="true">
      <g className="ry-crown__gold">
        <path className="ry-crown__fill" d="M44 94 C44 78 52 64 66 48 L82 72 C86 60 92 46 100 26 C108 46 114 60 118 72 L134 48 C148 64 156 78 156 94 Z" />
        <path className="ry-crown__line" d="M66 48 C72 32 86 24 100 22 C114 24 128 32 134 48" />
        <path className="ry-crown__line ry-crown__line--thin" d="M82 70 C86 54 92 42 100 36 C108 42 114 54 118 70" />
        <rect className="ry-crown__band" x="42" y="94" width="116" height="18" rx="3" />
        <path className="ry-crown__line ry-crown__line--thin" d="M46 100 H154 M46 106 H154" />
        <circle cx="58" cy="103" r="2.6" />
        <circle cx="79" cy="103" r="2.6" />
        <circle cx="100" cy="103" r="3.2" />
        <circle cx="121" cy="103" r="2.6" />
        <circle cx="142" cy="103" r="2.6" />
        <circle cx="66" cy="43" r="4.4" />
        <circle cx="134" cy="43" r="4.4" />
        <circle cx="100" cy="22" r="5" />
        <path className="ry-crown__line" d="M100 3 V 21 M92 8 H108" />
        <path className="ry-crown__line ry-crown__line--thin" d="M46 88 C36 86 30 78 34 70 M154 88 C164 86 170 78 166 70" />
        <circle cx="34" cy="69" r="3" />
        <circle cx="166" cy="69" r="3" />
      </g>
    </svg>
  );
}

/**
 * Laurel wreath around an oval portrait. Leaves follow the ellipse in two
 * mirrored branches that stay open at the top and tie at the bottom.
 */
function LaurelWreath({ className = '' }: { className?: string }) {
  const branches: JSX.Element[] = [];
  const count = 15;
  for (const side of [0, 1]) {
    const items: JSX.Element[] = [];
    for (let i = 0; i < count; i += 1) {
      const t = 0.28 + (i / (count - 1)) * 2.62;
      const x = 220 - 196 * Math.sin(t);
      const y = 250 + 232 * Math.cos(t);
      const dx = -196 * Math.cos(t);
      const dy = -232 * Math.sin(t);
      const deg = (Math.atan2(dy, dx) * 180) / Math.PI;
      const flip = side === 1 ? -1 : 1;
      const leafClass = i % 2 === 0 ? 'ry-wreath__leaf' : 'ry-wreath__leaf ry-wreath__leaf--light';
      items.push(
        <g key={i} transform={`translate(${side === 0 ? x : 440 - x} ${y}) scale(${flip} 1) rotate(${deg})`}>
          <path className={leafClass} d="M0 0 C10 -10 28 -11 40 -1 C28 9 10 9 0 0Z" />
          <path className={leafClass} d="M2 0 C12 9 26 15 38 12 C28 2 14 -3 2 0Z" transform="rotate(38) scale(0.82)" />
          {i % 3 === 1 ? <circle className="ry-wreath__berry" cx="8" cy="5" r="3" /> : null}
        </g>,
      );
    }
    branches.push(<g key={side}>{items}</g>);
  }
  return (
    <svg className={`ry-art ry-wreath ${className}`} viewBox="0 0 440 500" aria-hidden="true">
      {branches}
      <circle className="ry-wreath__knot" cx="220" cy="487" r="7" />
      <path className="ry-wreath__ribbon" d="M220 494 C210 500 202 500 196 504 M220 494 C230 500 238 500 244 504" />
    </svg>
  );
}

/** Acanthus and scroll corner for the top-left corner; mirror by CSS. */
function AcanthusCorner({ className = '' }: { className?: string }) {
  return (
    <svg className={`ry-art ry-acanthus ${className}`} viewBox="0 0 120 120" aria-hidden="true">
      <path className="ry-acanthus__line" d="M3 116 V3 H116" />
      <path className="ry-acanthus__line ry-acanthus__line--thin" d="M11 106 V11 H106" />
      <path className="ry-acanthus__line" d="M10 10 C46 8 78 16 96 38 C110 54 108 76 92 80 C78 84 66 70 74 58 C80 50 92 50 96 60" />
      <path className="ry-acanthus__line" d="M10 10 C12 46 22 78 44 96 C60 110 80 106 84 90 C88 78 74 66 62 74" />
      <path className="ry-acanthus__leaf" d="M16 16 C42 22 58 40 62 64 C46 54 28 42 16 16Z" />
      <path className="ry-acanthus__leaf ry-acanthus__leaf--soft" d="M16 16 C22 42 40 58 64 62 C54 46 42 28 16 16Z" />
      <path className="ry-acanthus__leaf" d="M66 26 C86 26 102 36 110 52 C94 48 78 40 66 26Z" />
      <path className="ry-acanthus__leaf" d="M26 66 C26 86 36 102 52 110 C48 94 40 78 26 66Z" />
      <path className="ry-acanthus__leaf ry-acanthus__leaf--soft" d="M42 42 C50 48 54 58 52 68 C44 62 40 52 42 42Z" />
      <circle className="ry-acanthus__dot" cx="97" cy="61" r="2.6" />
      <circle className="ry-acanthus__dot" cx="65" cy="75" r="2.6" />
    </svg>
  );
}

/** Interlocking oval guilloche chain for certificate borders. */
function GuillocheBand({ className = '' }: { className?: string }) {
  const cells = Array.from({ length: 26 }, (_, index) => 14 + index * 27.7);
  return (
    <svg className={`ry-art ry-guilloche ${className}`} viewBox="0 0 720 22" aria-hidden="true">
      <path className="ry-guilloche__line" d="M0 2.5 H720 M0 19.5 H720" />
      {cells.map((x) => (
        <g key={x}>
          <ellipse className="ry-guilloche__line ry-guilloche__line--thin" cx={x} cy="11" rx="13" ry="7.6" />
          <ellipse className="ry-guilloche__line" cx={x} cy="11" rx="6.4" ry="3.6" />
          <circle className="ry-guilloche__dot" cx={x} cy="11" r="1.5" />
        </g>
      ))}
    </svg>
  );
}

/** Symmetric classical divider: two acanthus leaves and a centre lozenge. */
function ClassicalDivider({ className = '' }: { className?: string }) {
  return (
    <svg className={`ry-art ry-classic-div ${className}`} viewBox="0 0 280 34" aria-hidden="true">
      <path className="ry-classic-div__line" d="M4 17 H92 M188 17 H276" />
      <g className="ry-classic-div__leaf">
        <path d="M116 17 C106 6 90 6 80 14 C92 20 106 22 116 17Z" />
        <path d="M116 17 C106 28 90 28 80 20 C92 14 106 12 116 17Z" />
        <path d="M94 13 C86 5 74 5 66 11 C76 16 86 16 94 13Z" />
        <path d="M94 21 C86 29 74 29 66 23 C76 18 86 18 94 21Z" />
        <path d="M164 17 C174 6 190 6 200 14 C188 20 174 22 164 17Z" />
        <path d="M164 17 C174 28 190 28 200 20 C188 14 174 12 164 17Z" />
        <path d="M186 13 C194 5 206 5 214 11 C204 16 194 16 186 13Z" />
        <path d="M186 21 C194 29 206 29 214 23 C204 18 194 18 186 21Z" />
      </g>
      <g transform="translate(140 17)">
        <rect className="ry-classic-div__star" x="-9" y="-9" width="18" height="18" />
        <rect className="ry-classic-div__star ry-classic-div__star--inner" x="-4.2" y="-4.2" width="8.4" height="8.4" transform="rotate(45)" />
        <rect className="ry-classic-div__star ry-classic-div__star--inner" x="-8" y="-8" width="16" height="16" transform="rotate(45)" />
      </g>
    </svg>
  );
}

/** Rococo cartouche: scallop shell, C-scrolls and an open centre oval. */
function RococoCartouche({ className = '' }: { className?: string }) {
  const side = (
    <g>
      <path className="ry-rocoque__line" d="M84 62 C60 34 30 38 22 62 C14 84 38 100 56 88 C68 80 64 62 50 62 C42 62 38 70 44 76" />
      <path className="ry-rocoque__line ry-rocoque__line--thin" d="M84 94 C62 114 34 112 20 94 C34 102 50 102 64 94" />
      <path className="ry-rocoque__leaf" d="M86 50 C70 44 54 46 42 54 C58 52 74 54 86 50Z" />
      <path className="ry-rocoque__leaf" d="M86 104 C70 110 54 108 42 100 C58 102 74 100 86 104Z" />
      <path className="ry-rocoque__leaf ry-rocoque__leaf--soft" d="M24 70 C16 60 18 50 28 44 C26 54 26 62 24 70Z" />
      <circle className="ry-rocoque__dot" cx="112" cy="26" r="3.4" />
      <path className="ry-rocoque__line ry-rocoque__line--thin" d="M88 48 C98 38 102 30 100 20" />
    </g>
  );
  return (
    <svg className={`ry-art ry-rocoque ${className}`} viewBox="0 0 240 140" aria-hidden="true">
      {side}
      <g transform="translate(240 0) scale(-1 1)">{side}</g>
      <ellipse className="ry-rocoque__ring" cx="120" cy="80" rx="50" ry="34" />
      <ellipse className="ry-rocoque__ring ry-rocoque__ring--thin" cx="120" cy="80" rx="43" ry="27" />
      <path className="ry-rocoque__line" d="M98 48 C104 30 111 22 120 18 C129 22 136 30 142 48" />
      <path className="ry-rocoque__line ry-rocoque__line--thin" d="M106 48 C110 36 115 30 120 27 C125 30 130 36 134 48" />
      <path className="ry-rocoque__line ry-rocoque__line--thin" d="M120 18 C114 28 114 38 120 48 C126 38 126 28 120 18Z" />
      <path className="ry-rocoque__line ry-rocoque__line--thin" d="M42 98 C34 106 22 108 12 102" />
      <path className="ry-rocoque__line ry-rocoque__line--thin" d="M198 98 C206 106 218 108 228 102" />
    </svg>
  );
}

/** Ribbon bow tied at the top of an oval portrait. */
function RibbonBow({ className = '' }: { className?: string }) {
  return (
    <svg className={`ry-art ry-bow ${className}`} viewBox="0 0 140 92" aria-hidden="true">
      <path className="ry-bow__tail" d="M65 40 C56 58 42 72 24 84 L42 86 C54 74 63 60 69 46Z" />
      <path className="ry-bow__tail" d="M75 40 C84 58 98 72 116 84 L98 86 C86 74 77 60 71 46Z" />
      <path className="ry-bow__loop" d="M70 33 C48 6 14 8 10 30 C6 51 42 55 70 41Z" />
      <path className="ry-bow__loop" d="M70 33 C92 6 126 8 130 30 C134 51 98 55 70 41Z" />
      <path className="ry-bow__fold" d="M26 33 C38 25 54 25 64 32 M114 33 C102 25 86 25 76 32" />
      <rect className="ry-bow__knot" x="60" y="23" width="20" height="22" rx="7" />
      <path className="ry-bow__fold" d="M66 28 C68 33 68 37 66 42 M74 28 C72 33 72 37 74 42" />
    </svg>
  );
}

/** Eight-petal rosette block for certificate corners. */
function CornerRosette({ className = '' }: { className?: string }) {
  const petals = Array.from({ length: 8 }, (_, index) => index * 45);
  return (
    <svg className={`ry-art ry-rosette ${className}`} viewBox="0 0 64 64" aria-hidden="true">
      <rect className="ry-rosette__box" x="2.5" y="2.5" width="59" height="59" />
      <rect className="ry-rosette__box ry-rosette__box--inner" x="8" y="8" width="48" height="48" />
      {petals.map((deg) => (
        <path
          key={deg}
          className="ry-rosette__petal"
          d="M32 32 C26 22 27 10 32 8 C37 10 38 22 32 32Z"
          transform={`rotate(${deg} 32 32)`}
        />
      ))}
      <circle className="ry-rosette__heart" cx="32" cy="32" r="4.6" />
    </svg>
  );
}

/** Ribbon banner behind the event title; the title sits over it in HTML. */
function RibbonBanner({ className = '' }: { className?: string }) {
  return (
    <svg className={`ry-art ry-banner ${className}`} viewBox="0 0 460 100" aria-hidden="true">
      <path className="ry-banner__tail" d="M78 30 L20 24 L36 52 L16 82 L82 74Z" />
      <path className="ry-banner__tail" d="M382 30 L440 24 L424 52 L444 82 L378 74Z" />
      <path className="ry-banner__tail ry-banner__tail--fold" d="M64 70 L82 74 L78 44Z" />
      <path className="ry-banner__tail ry-banner__tail--fold" d="M396 70 L378 74 L382 44Z" />
      <path className="ry-banner__band" d="M64 16 C160 30 300 30 396 16 L396 70 C300 56 160 56 64 70Z" />
      <path className="ry-banner__stitch" d="M76 25 C166 38 294 38 384 25 M76 61 C166 48 294 48 384 61" />
    </svg>
  );
}

/** Gold pergola pillar with climbing leaves, an urn finial and a base. */
function VinePillar({ className = '' }: { className?: string }) {
  const leaves: JSX.Element[] = [];
  for (let i = 0; i < 11; i += 1) {
    const y = 120 + i * 66;
    const side = i % 2 === 0 ? -1 : 1;
    leaves.push(
      <g key={i} transform={`translate(${30 + side * 4} ${y}) scale(${side} 1)`}>
        <path className="ry-pergola__leaf" d="M0 0 C14 -12 32 -12 42 -2 C28 10 12 10 0 0Z" />
        <path className="ry-pergola__leaf ry-pergola__leaf--soft" d="M2 2 C12 14 24 20 36 18 C26 6 14 0 2 2Z" transform="rotate(20) scale(0.8)" />
        {i % 2 === 0 ? <circle className="ry-pergola__berry" cx="30" cy="-8" r="3" /> : null}
      </g>,
    );
  }
  return (
    <svg className={`ry-art ry-pergola ${className}`} viewBox="0 0 60 900" aria-hidden="true">
      <path className="ry-pergola__line" d="M18 46 V 862 M42 46 V 862" />
      <path className="ry-pergola__line ry-pergola__line--thin" d="M30 60 V 852" />
      {Array.from({ length: 22 }, (_, i) => 70 + i * 36).map((y) => (
        <g key={y}>
          <path className="ry-pergola__line ry-pergola__line--thin" d={`M18 ${y} H42`} />
          <path className="ry-pergola__diamond" d={`M30 ${y + 10} l5 8 l-5 8 l-5 -8Z`} />
        </g>
      ))}
      {leaves}
      <path className="ry-pergola__urn" d="M30 0 C33 8 38 12 40 20 C34 26 26 26 20 20 C22 12 27 8 30 0Z M16 30 H44 V38 H16Z M22 38 H38 L40 48 H20Z" />
      <path className="ry-pergola__urn" d="M12 864 H48 V876 H12Z M18 876 H42 L46 894 H14Z" />
    </svg>
  );
}

/** A rose head drawn from layered petals; used in the garden and swag art. */
function Rose({ x, y, r = 12, rose = false }: { x: number; y: number; r?: number; rose?: boolean }) {
  const petals = Array.from({ length: 5 }, (_, i) => i * 72);
  const inner = Array.from({ length: 4 }, (_, i) => i * 90 + 36);
  return (
    <g transform={`translate(${x} ${y})`}>
      {petals.map((deg) => (
        <ellipse
          key={deg}
          className={rose ? 'ry-garland__bloom ry-garland__bloom--rose' : 'ry-garland__bloom'}
          cx="0"
          cy={-r * 0.58}
          rx={r * 0.52}
          ry={r * 0.66}
          transform={`rotate(${deg})`}
        />
      ))}
      {inner.map((deg) => (
        <ellipse
          key={deg}
          className="ry-garland__bloom ry-garland__bloom--inner"
          cx="0"
          cy={-r * 0.3}
          rx={r * 0.34}
          ry={r * 0.42}
          transform={`rotate(${deg})`}
        />
      ))}
      <circle className="ry-garland__heart" cx="0" cy="0" r={r * 0.24} />
    </g>
  );
}

/** Garden garland swag that hangs between the emerald pergola pillars. */
function GardenGarland({ className = '' }: { className?: string }) {
  const leaves: JSX.Element[] = [];
  const pts: [number, number, number][] = [
    [48, 78, 24], [86, 102, 30], [126, 118, 14], [168, 120, 34], [212, 112, 20],
    [258, 102, 30], [300, 96, 16], [340, 96, 30], [382, 102, 22], [428, 112, 34],
    [472, 120, 14], [514, 118, 30], [554, 102, 24], [592, 78, 20],
  ];
  pts.forEach(([x, y, deg], i) => {
    leaves.push(
      <g key={i} transform={`translate(${x} ${y}) rotate(${deg})`}>
        <path className="ry-garland__leaf" d="M0 0 C14 -12 34 -14 46 -3 C32 10 12 11 0 0Z" />
        <path className="ry-garland__leaf ry-garland__leaf--soft" d="M2 2 C14 14 28 20 40 17 C28 5 14 0 2 2Z" transform="scale(0.86) rotate(24)" />
      </g>,
    );
  });
  return (
    <svg className={`ry-art ry-garden-garland ${className}`} viewBox="0 0 640 160" aria-hidden="true">
      <path className="ry-garland__vine" d="M8 46 C96 142 206 142 320 92 C434 142 544 142 632 46" />
      <path className="ry-garland__vine ry-garland__vine--thin" d="M8 54 C98 150 208 148 320 100 C432 148 542 150 632 54" />
      {leaves}
      <Rose x={120} y={92} r={19} />
      <Rose x={230} y={116} r={14} rose />
      <Rose x={320} y={92} r={22} />
      <Rose x={410} y={116} r={14} rose />
      <Rose x={520} y={92} r={19} />
      {[66, 176, 276, 364, 464, 574].map((x, i) => (
        <circle key={x} className="ry-garland__bud" cx={x} cy={i % 2 === 0 ? 88 : 116} r="4" />
      ))}
    </svg>
  );
}

/** Small bow-and-swags ornament for the Versailles panel footer. */
function VersaillesSwag({ className = '' }: { className?: string }) {
  const sprays = [0, 1].map((side) => (
    <g key={side} transform={side === 0 ? undefined : 'translate(500 0) scale(-1 1)'}>
      <path className="ry-garland__vine" d="M226 44 C188 38 150 42 116 56 C84 68 54 68 26 52" />
      <path className="ry-garland__vine ry-garland__vine--thin" d="M228 52 C192 48 156 52 124 66 C92 78 60 80 32 68" />
      <path className="ry-garland__leaf" d="M168 42 C154 26 130 22 112 30 C126 44 150 50 168 42Z" />
      <path className="ry-garland__leaf ry-garland__leaf--soft" d="M120 54 C106 40 82 38 64 48 C78 60 102 64 120 54Z" />
      <path className="ry-garland__leaf" d="M84 66 C72 80 50 84 32 76 C44 62 66 58 84 66Z" />
      <Rose x={150} y={56} r={15} rose />
      <Rose x={70} y={68} r={11} />
      <Rose x={206} y={44} r={10} />
    </g>
  ));
  return (
    <svg className={`ry-art ry-vr-swag ${className}`} viewBox="0 0 500 96" aria-hidden="true">
      {sprays}
      <g transform="translate(180 0) scale(0.98)">
        <RibbonBowSvg />
      </g>
    </svg>
  );
}

/** Inner SVG bow (positions inside the swag viewBox). */
function RibbonBowSvg() {
  return (
    <g className="ry-swag-bow">
      <path className="ry-bow__tail" d="M65 40 C56 58 42 72 24 84 L42 86 C54 74 63 60 69 46Z" />
      <path className="ry-bow__tail" d="M75 40 C84 58 98 72 116 84 L98 86 C86 74 77 60 71 46Z" />
      <path className="ry-bow__loop" d="M70 33 C48 10 18 12 14 32 C10 50 42 54 70 41Z" />
      <path className="ry-bow__loop" d="M70 33 C92 10 122 12 126 32 C130 50 98 54 70 41Z" />
      <path className="ry-bow__fold" d="M30 33 C40 27 54 27 64 33 M110 33 C100 27 86 27 76 33" />
      <rect className="ry-bow__knot" x="60" y="24" width="20" height="20" rx="7" />
    </g>
  );
}

/** One peony head: layered outer and inner petals with a gold heart. */
function Peony({
  x,
  y,
  s = 1,
  rot = 0,
  rose = false,
}: {
  x: number;
  y: number;
  s?: number;
  rot?: number;
  rose?: boolean;
}) {
  const outer = Array.from({ length: 8 }, (_, i) => i * 45);
  const inner = Array.from({ length: 6 }, (_, i) => i * 60 + 24);
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      {outer.map((deg) => (
        <path
          key={deg}
          className={rose ? 'ry-peony__petal ry-peony__petal--rose' : 'ry-peony__petal'}
          d="M0 -6 C-20 -16 -28 -42 -8 -62 C-2 -67 2 -67 8 -62 C28 -42 20 -16 0 -6Z"
          transform={`rotate(${deg})`}
        />
      ))}
      {inner.map((deg) => (
        <path
          key={deg}
          className="ry-peony__petal ry-peony__petal--inner"
          d="M0 -4 C-14 -12 -20 -32 -6 -46 C-2 -50 2 -50 6 -46 C20 -32 14 -12 0 -4Z"
          transform={`rotate(${deg}) scale(0.72)`}
        />
      ))}
      <circle className="ry-peony__heart" cx="0" cy="0" r="11" />
      {Array.from({ length: 7 }, (_, i) => {
        const a = (i / 7) * Math.PI * 2;
        return <circle key={i} className="ry-peony__dot" cx={Math.cos(a) * 6.4} cy={Math.sin(a) * 6.4} r="1.8" />;
      })}
      <circle className="ry-peony__dot" cx="0" cy="0" r="2.4" />
    </g>
  );
}

/** Sweeping peony garland across the top of the imperial composition. */
function ImperialGarland({ className = '' }: { className?: string }) {
  const leaves: JSX.Element[] = [];
  const pts: [number, number, number, number][] = [
    [42, 96, -24, 1.1], [88, 70, -56, 1], [170, 132, 18, 1.15], [232, 150, 44, 1],
    [292, 136, -16, 1.1], [352, 158, 22, 1], [410, 148, -10, 1.1], [470, 152, 28, 1],
    [530, 140, 12, 1.1], [592, 148, -24, 1], [654, 132, 24, 1.15], [736, 74, 56, 1],
    [782, 96, 24, 1.1], [128, 144, 48, 0.9], [700, 144, -48, 0.9],
  ];
  pts.forEach(([x, y, deg, sc], i) => {
    leaves.push(
      <g key={i} transform={`translate(${x} ${y}) rotate(${deg}) scale(${sc})`}>
        <path className="ry-garland__leaf" d="M0 0 C16 -14 40 -16 54 -4 C38 12 14 12 0 0Z" />
        <path className="ry-garland__leaf ry-garland__leaf--soft" d="M2 2 C16 16 34 24 48 20 C34 6 16 0 2 2Z" transform="rotate(24) scale(0.86)" />
      </g>,
    );
  });
  return (
    <svg className={`ry-art ry-im-garland ${className}`} viewBox="0 0 820 240" aria-hidden="true">
      <path className="ry-garland__vine" d="M24 110 C120 42 236 144 330 152 C420 160 470 124 552 138 C650 154 720 100 800 94" />
      <path className="ry-garland__vine ry-garland__vine--thin" d="M30 124 C132 56 238 158 330 164 C420 172 472 136 552 150 C648 164 720 112 794 106" />
      {leaves}
      <Peony x={116} y={118} s={1.28} />
      <Peony x={192} y={150} s={0.78} rot={22} rose />
      <Peony x={58} y={160} s={0.52} rot={-18} />
      <Peony x={704} y={118} s={1.28} rot={-14} />
      <Peony x={628} y={150} s={0.78} rot={-22} rose />
      <Peony x={762} y={160} s={0.52} rot={16} />
      <path className="ry-garland__vine ry-garland__vine--thin" d="M238 168 C244 194 256 210 272 222 M582 168 C576 194 564 210 548 222" />
      <Rose x={272} y={226} r={10} />
      <Rose x={548} y={226} r={10} rose />
      <circle className="ry-garland__bud" cx="302" cy="196" r="4" />
      <circle className="ry-garland__bud" cx="518" cy="196" r="4" />
      <circle className="ry-garland__bud" cx="404" cy="178" r="3.5" />
    </svg>
  );
}

/** Lower peony swag for the imperial composition. */
function ImperialSwag({ className = '' }: { className?: string }) {
  const leaves: JSX.Element[] = [];
  const pts: [number, number, number][] = [
    [56, 74, -44], [112, 104, -22], [176, 120, 10], [238, 124, -32], [302, 116, 18],
    [368, 122, 28], [430, 120, -10], [496, 106, 24], [560, 78, 46], [82, 96, 40], [532, 112, -34],
  ];
  pts.forEach(([x, y, deg], i) => {
    leaves.push(
      <g key={i} transform={`translate(${x} ${y}) rotate(${deg})`}>
        <path className="ry-garland__leaf" d="M0 0 C16 -14 38 -16 52 -4 C36 12 14 12 0 0Z" />
        <path className="ry-garland__leaf ry-garland__leaf--soft" d="M2 2 C16 16 32 22 46 18 C32 6 16 0 2 2Z" transform="rotate(24) scale(0.82)" />
      </g>,
    );
  });
  return (
    <svg className={`ry-art ry-im-swag ${className}`} viewBox="0 0 620 180" aria-hidden="true">
      <path className="ry-garland__vine" d="M10 54 C110 142 208 128 310 112 C412 128 510 142 610 54" />
      <path className="ry-garland__vine ry-garland__vine--thin" d="M18 66 C116 154 210 138 310 122 C410 138 504 154 602 66" />
      {leaves}
      <Peony x={310} y={108} s={0.92} />
      <Peony x={196} y={110} s={0.62} rot={18} rose />
      <Peony x={424} y={110} s={0.62} rot={-18} rose />
      <Rose x={118} y={88} r={14} rose />
      <Rose x={502} y={88} r={14} />
      <Rose x={60} y={64} r={10} />
      <Rose x={560} y={64} r={10} rose />
      <circle className="ry-garland__bud" cx="256" cy="130" r="4" />
      <circle className="ry-garland__bud" cx="364" cy="130" r="4" />
    </svg>
  );
}

/** Architectural elevation of a classical palace wing, portico and arch. */
function PalaceFacade({ className = '' }: { className?: string }) {
  const wingWindows = [74, 106, 138];
  const columnFlutes = [202, 210, 218, 226, 234];
  const archDots = Array.from({ length: 9 }, (_, i) => {
    const a = Math.PI + (i / 8) * Math.PI;
    return { x: 350 + Math.cos(a) * 106, y: 322 + Math.sin(a) * 106 };
  });
  return (
    <svg className={`ry-art ry-facade ${className}`} viewBox="0 0 700 560" aria-hidden="true">
      {/* construction axes */}
      <path className="ry-facade__dash" d="M350 18 V 552 M24 322 H 678 M40 170 H 660" />
      {/* pediment */}
      <path className="ry-facade__line" d="M186 142 L350 44 L514 142 Z" />
      <path className="ry-facade__line ry-facade__line--thin" d="M224 132 L350 64 L476 132" />
      <path className="ry-facade__line" d="M186 142 H 514 V 158 H 186 Z" />
      <path className="ry-facade__line ry-facade__line--thin" d="M196 134 H 504" />
      <circle className="ry-facade__dot" cx="350" cy="104" r="11" />
      <circle className="ry-facade__dot ry-facade__dot--soft" cx="350" cy="104" r="4.5" />
      {Array.from({ length: 7 }, (_, i) => {
        const a = (i / 7) * Math.PI * 2;
        return (
          <path
            key={i}
            className="ry-facade__line ry-facade__line--thin"
            d={`M${350 + Math.cos(a) * 15} ${104 + Math.sin(a) * 15} L${350 + Math.cos(a) * 21} ${104 + Math.sin(a) * 21}`}
          />
        );
      })}
      <circle className="ry-facade__dot" cx="350" cy="38" r="5" />
      <circle className="ry-facade__dot" cx="180" cy="146" r="4.5" />
      <circle className="ry-facade__dot" cx="520" cy="146" r="4.5" />
      {/* dentils */}
      {Array.from({ length: 26 }, (_, i) => 198 + i * 12).map((x) => (
        <path key={x} className="ry-facade__line ry-facade__line--thin" d={`M${x} 158 V 165`} />
      ))}
      {/* wing balustrades */}
      {[60, 520].map((x0) => (
        <g key={x0}>
          <path className="ry-facade__line" d={`M${x0} 170 H${x0 + 120} M${x0} 188 H${x0 + 120}`} />
          {Array.from({ length: 7 }, (_, i) => x0 + 10 + i * 17).map((x) => (
            <path key={x} className="ry-facade__line ry-facade__line--thin" d={`M${x} 170 V 188`} />
          ))}
          <path className="ry-facade__line ry-facade__line--thin" d={`M${x0 - 6} 190 H${x0 + 126} M${x0 - 6} 204 H${x0 + 126}`} />
        </g>
      ))}
      {/* wings */}
      <path className="ry-facade__line" d="M58 206 V 520 M186 206 V 520 M514 206 V 520 M642 206 V 520 M58 520 H 642 M58 206 H 186 M514 206 H 642" />
      <path className="ry-facade__line ry-facade__line--thin" d="M58 220 H 186 M514 220 H 642 M58 486 H 186 M514 486 H 642" />
      {[0, 1].map((wing) =>
        wingWindows.map((wx) => {
          const x = wx + wing * 456;
          return (
            <g key={`${wing}-${wx}`}>
              <path
                className="ry-facade__window"
                d={`M${x} 448 V 286 C${x} 266 ${x + 11} 250 ${x + 11} 250 C${x + 11} 250 ${x + 22} 266 ${x + 22} 286 V 448 Z`}
              />
              <path className="ry-facade__line ry-facade__line--thin" d={`M${x + 4} 444 V 290 C${x + 4} 278 ${x + 8} 268 ${x + 11} 262 C${x + 14} 268 ${x + 18} 278 ${x + 18} 290 V 444`} />
              <path className="ry-facade__line" d={`M${x - 5} 448 H${x + 27} M${x - 3} 454 H${x + 25}`} />
              <path className="ry-facade__line ry-facade__line--thin" d={`M${x + 11} 250 V 286 M${x} 360 H${x + 22}`} />
            </g>
          );
        }),
      )}
      {/* central block */}
      <path className="ry-facade__line" d="M238 165 V 520 M462 165 V 520" />
      <path className="ry-facade__line ry-facade__line--thin" d="M246 172 V 512 M454 172 V 512" />
      {/* columns */}
      {[0, 1].map((side) => {
        const x0 = side === 0 ? 196 : 462;
        return (
          <g key={side}>
            <path className="ry-facade__line" d={`M${x0 - 4} 165 H${x0 + 46} V 179 H${x0 - 4} Z`} />
            <path className="ry-facade__line ry-facade__line--thin" d={`M${x0} 172 H${x0 + 42} M${x0 + 2} 179 C${x0 + 2} 187 ${x0 + 7} 189 ${x0 + 9} 192 M${x0 + 40} 179 C${x0 + 40} 187 ${x0 + 35} 189 ${x0 + 33} 192`} />
            {columnFlutes.map((dx) => {
              const fx = x0 + (dx - 196);
              return <path key={dx} className="ry-facade__line ry-facade__line--thin" d={`M${fx} 194 V 504`} />;
            })}
            <path className="ry-facade__line" d={`M${x0 - 4} 504 H${x0 + 46} V 518 H${x0 - 4} Z M${x0 - 8} 518 H${x0 + 50} V 528 H${x0 - 8} Z`} />
          </g>
        );
      })}
      {/* arch surround */}
      <path className="ry-facade__line" d="M238 520 V 322 A112 112 0 0 1 462 322 V 520" />
      <path className="ry-facade__line ry-facade__line--thin" d="M250 520 V 322 A100 100 0 0 1 450 322 V 520" />
      <path className="ry-facade__window" d="M250 520 V 322 A100 100 0 0 1 450 322 V 520 Z" />
      {archDots.map((p, i) => (
        <circle key={i} className="ry-facade__dot ry-facade__dot--soft" cx={p.x} cy={p.y} r="3" />
      ))}
      <path className="ry-facade__line" d="M342 208 L358 208 L354 228 L346 228 Z" />
      <path className="ry-facade__line ry-facade__line--thin" d="M348 232 V 322" />
      {/* steps */}
      <path className="ry-facade__line" d="M180 520 H 520 M170 530 H 530 M156 540 H 544 M140 550 H 560" />
      <path className="ry-facade__line ry-facade__line--thin" d="M58 520 H 180 M520 520 H 642" />
      {/* dimension marks */}
      <path className="ry-facade__line ry-facade__line--thin" d="M60 556 V 546 M350 556 V 546 M640 556 V 546 M50 292 H 672 M50 352 H 672" />
      <path className="ry-facade__dash" d="M16 552 H 684" />
      <path className="ry-facade__line ry-facade__line--thin" d="M676 170 V 520 M668 170 H 684 M668 520 H 684" />
      <path className="ry-facade__line" d="M350 26 l8 12 l-8 12 l-8 -12Z" />
    </svg>
  );
}

/** Eight-point palace star used on the royal blue frame and card mark. */
function RoyalStar({ className = '' }: { className?: string }) {
  return (
    <svg className={`ry-art ry-star ${className}`} viewBox="0 0 100 100" aria-hidden="true">
      <path className="ry-star__main" d="M50 4 L59 41 L96 50 L59 59 L50 96 L41 59 L4 50 L41 41Z" />
      <path className="ry-star__inner" d="M50 22 L56 44 L78 50 L56 56 L50 78 L44 56 L22 50 L44 44Z" transform="rotate(45 50 50)" />
      <circle className="ry-star__dot" cx="50" cy="50" r="4.5" />
    </svg>
  );
}

/* ==========================================================================
   1 — Royal Ivory Palace
   ========================================================================== */

function RoyalIvoryPalace({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  return (
    <div className="ry ry--ivory">
      <div className="ry-ip-frame" aria-hidden="true" />
      <AcanthusCorner className="ry-ip-corner ry-ip-corner--tl" />
      <AcanthusCorner className="ry-ip-corner ry-ip-corner--tr" />
      <AcanthusCorner className="ry-ip-corner ry-ip-corner--bl" />
      <AcanthusCorner className="ry-ip-corner ry-ip-corner--br" />
      <CrownCrest className="ry-ip-crown" />
      <span className="ry-eyebrow ry-ip-eyebrow" data-field="eventTitle">{content.eventTitle}</span>
      <div className="ry-ip-names">
        <p className="ry-ip-name" data-field="firstName">{content.firstName}</p>
        {content.secondName ? (
          <>
            <span className="ry-ip-amp">&amp;</span>
            <p className="ry-ip-name ry-ip-name--second" data-field="secondName">{content.secondName}</p>
          </>
        ) : null}
      </div>
      <GuillocheBand className="ry-ip-band" />
      <LaurelWreath className="ry-ip-wreath" />
      <figure className="ry-ip-photo" aria-hidden="true">
        <Photo invitation={invitation} slot="cover" className="ry-photo" />
      </figure>
      <p className="ry-message ry-ip-message" data-field="message">{message}</p>
      <dl className="ry-meta ry-ip-meta">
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
            {content.address ? <span className="ry-sub" data-field="address">{content.address}</span> : null}
          </dd>
        </div>
      </dl>
      <div className="ry-foot ry-ip-foot">
        <Parents invitation={invitation} />
        <span>{formatDateDots(content.dateISO)} · {formatWeekday(content.dateISO)}</span>
      </div>
    </div>
  );
}

/* ==========================================================================
   2 — Burgundy Royal Hall
   ========================================================================== */

function BurgundyRoyalHall({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  return (
    <div className="ry ry--burgundy">
      <div className="ry-bh-frame" aria-hidden="true" />
      <CrownCrest className="ry-bh-crown" />
      <span className="ry-eyebrow ry-bh-eyebrow" data-field="eventTitle">{content.eventTitle}</span>
      <div className="ry-bh-names">
        <p className="ry-bh-name ry-bh-name--first" data-field="firstName">{content.firstName}</p>
        {content.secondName ? (
          <>
            <span className="ry-bh-amp">&amp;</span>
            <p className="ry-bh-name ry-bh-name--second" data-field="secondName">{content.secondName}</p>
          </>
        ) : null}
      </div>
      <ClassicalDivider className="ry-bh-div" />
      <div className="ry-bh-cols">
        <span className="ry-bh-vrule ry-bh-vrule--one" aria-hidden="true" />
        <span className="ry-bh-vrule ry-bh-vrule--two" aria-hidden="true" />
        <div className="ry-bh-col ry-bh-col--left">
          <span className="ry-label">Sana</span>
          <strong className="ry-bh-value" data-field="dateISO">{formatLongDate(content.dateISO)}</strong>
          <span className="ry-bh-note">{formatWeekday(content.dateISO)}</span>
          <span className="ry-label ry-bh-label--gap">Vaqt</span>
          <strong className="ry-bh-value ry-bh-value--time" data-field="timeText">{content.timeText || '—'}</strong>
        </div>
        <div className="ry-bh-col ry-bh-col--center">
          <CrownCrest className="ry-bh-col-crown" />
          <figure className="ry-bh-photo" aria-hidden="true">
            <Photo invitation={invitation} slot="cover" className="ry-photo" />
          </figure>
        </div>
        <div className="ry-bh-col ry-bh-col--right">
          <span className="ry-label">Joy</span>
          <strong className="ry-bh-value ry-bh-value--venue" data-field="venue">{content.venue}</strong>
          {content.address ? <span className="ry-bh-note" data-field="address">{content.address}</span> : null}
        </div>
      </div>
      <p className="ry-message ry-bh-message" data-field="message">{message}</p>
      <div className="ry-bh-seal" aria-hidden="true">
        <span>{initials(content.firstName, content.secondName)}</span>
      </div>
      <span className="ry-bh-motto">Sizni kutamiz</span>
      <div className="ry-foot ry-bh-foot">
        <Parents invitation={invitation} />
        <span>{formatDateDots(content.dateISO)} · {formatWeekday(content.dateISO)}</span>
      </div>
    </div>
  );
}

/* ==========================================================================
   3 — Emerald Royal Garden
   ========================================================================== */

function EmeraldRoyalGarden({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  return (
    <div className="ry ry--emerald">
      <div className="ry-eg-frame" aria-hidden="true" />
      <VinePillar className="ry-eg-pillar ry-eg-pillar--left" />
      <VinePillar className="ry-eg-pillar ry-eg-pillar--right" />
      <GardenGarland className="ry-eg-garland" />
      <span className="ry-eyebrow ry-eg-eyebrow" data-field="eventTitle">{content.eventTitle}</span>
      <div className="ry-eg-names">
        <p className="ry-eg-name" data-field="firstName">{content.firstName}</p>
        {content.secondName ? (
          <>
            <span className="ry-eg-amp">&amp;</span>
            <p className="ry-eg-name ry-eg-name--second" data-field="secondName">{content.secondName}</p>
          </>
        ) : null}
      </div>
      <ClassicalDivider className="ry-eg-div" />
      <figure className="ry-eg-photo" aria-hidden="true">
        <Photo invitation={invitation} slot="cover" className="ry-photo" />
      </figure>
      <svg className="ry-art ry-eg-finial" viewBox="0 0 60 60" aria-hidden="true">
        <Rose x={30} y={30} r={17} />
        <path className="ry-garland__leaf" d="M30 36 C18 42 10 52 8 58 C20 56 28 48 30 36Z" />
        <path className="ry-garland__leaf ry-garland__leaf--soft" d="M30 36 C42 42 50 52 52 58 C40 56 32 48 30 36Z" />
      </svg>
      <p className="ry-message ry-eg-message" data-field="message">{message}</p>
      <dl className="ry-meta ry-eg-meta">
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
            {content.address ? <span className="ry-sub" data-field="address">{content.address}</span> : null}
          </dd>
        </div>
      </dl>
      <div className="ry-foot ry-eg-foot">
        <Parents invitation={invitation} />
        <span>{formatDateDots(content.dateISO)} · {formatWeekday(content.dateISO)}</span>
      </div>
    </div>
  );
}

/* ==========================================================================
   4 — Golden Heritage
   ========================================================================== */

function GoldenHeritage({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  return (
    <div className="ry ry--golden">
      <div className="ry-gh-frame" aria-hidden="true" />
      <GuillocheBand className="ry-gh-band ry-gh-band--top" />
      <GuillocheBand className="ry-gh-band ry-gh-band--bottom" />
      <GuillocheBand className="ry-gh-band ry-gh-band--mid" />
      <CornerRosette className="ry-gh-corner ry-gh-corner--tl" />
      <CornerRosette className="ry-gh-corner ry-gh-corner--tr" />
      <CornerRosette className="ry-gh-corner ry-gh-corner--bl" />
      <CornerRosette className="ry-gh-corner ry-gh-corner--br" />
      <div className="ry-gh-banner">
        <RibbonBanner className="ry-gh-ribbon" />
        <span className="ry-gh-banner-text" data-field="eventTitle">{content.eventTitle}</span>
      </div>
      <div className="ry-gh-names">
        <p className="ry-gh-name" data-field="firstName">{content.firstName}</p>
        {content.secondName ? (
          <>
            <span className="ry-gh-amp">&amp;</span>
            <p className="ry-gh-name ry-gh-name--second" data-field="secondName">{content.secondName}</p>
          </>
        ) : null}
      </div>
      <ClassicalDivider className="ry-gh-div" />
      <figure className="ry-gh-photo" aria-hidden="true">
        <Photo invitation={invitation} slot="cover" className="ry-photo" />
      </figure>
      <div className="ry-gh-seal" aria-hidden="true">
        <span className="ry-gh-seal-initials">{initials(content.firstName, content.secondName)}</span>
        <span className="ry-gh-seal-mark">✦</span>
      </div>
      <div className="ry-gh-side">
        <dl className="ry-gh-meta">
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
              {content.address ? <span className="ry-sub" data-field="address">{content.address}</span> : null}
            </dd>
          </div>
        </dl>
        <p className="ry-message ry-gh-message" data-field="message">{message}</p>
        <span className="ry-gh-motto">Sizni kutamiz</span>
      </div>
      <div className="ry-foot ry-gh-foot">
        <Parents invitation={invitation} />
        <span>{formatDateDots(content.dateISO)} · {formatWeekday(content.dateISO)}</span>
      </div>
    </div>
  );
}

/* ==========================================================================
   5 — Versailles Romance
   ========================================================================== */

function VersaillesRomance({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  return (
    <div className="ry ry--versailles">
      <div className="ry-vr-frame" aria-hidden="true" />
      <div className="ry-vr-panel ry-vr-panel--left" aria-hidden="true">
        <AcanthusCorner className="ry-vr-curl ry-vr-curl--tl" />
        <AcanthusCorner className="ry-vr-curl ry-vr-curl--br" />
      </div>
      <div className="ry-vr-panel ry-vr-panel--right" aria-hidden="true">
        <AcanthusCorner className="ry-vr-curl ry-vr-curl--tr" />
        <AcanthusCorner className="ry-vr-curl ry-vr-curl--bl" />
      </div>
      <RococoCartouche className="ry-vr-cartouche" />
      <figure className="ry-vr-photo" aria-hidden="true">
        <Photo invitation={invitation} slot="cover" className="ry-photo" />
      </figure>
      <RibbonBow className="ry-vr-bow" />
      <span className="ry-vr-script">Save the date</span>
      <strong className="ry-vr-date" data-field="dateISO">{formatDateDots(content.dateISO).replace(/\./g, ' · ')}</strong>
      <span className="ry-vr-weekday">{formatWeekday(content.dateISO)}</span>
      <ClassicalDivider className="ry-vr-left-div" />
      <span className="ry-vr-closing">Sizni kutamiz</span>
      <span className="ry-eyebrow ry-vr-eyebrow" data-field="eventTitle">{content.eventTitle}</span>
      <div className="ry-vr-names">
        <p className="ry-vr-name" data-field="firstName">{content.firstName}</p>
        {content.secondName ? (
          <>
            <span className="ry-vr-amp">&amp;</span>
            <p className="ry-vr-name ry-vr-name--second" data-field="secondName">{content.secondName}</p>
          </>
        ) : null}
      </div>
      <ClassicalDivider className="ry-vr-div" />
      <p className="ry-message ry-vr-message" data-field="message">{message}</p>
      <dl className="ry-meta ry-vr-meta">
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
            {content.address ? <span className="ry-sub" data-field="address">{content.address}</span> : null}
          </dd>
        </div>
      </dl>
      <VersaillesSwag className="ry-vr-swag" />
      <div className="ry-foot ry-vr-foot">
        <Parents invitation={invitation} />
        <span>{formatWeekday(content.dateISO)}</span>
      </div>
    </div>
  );
}

/* ==========================================================================
   6 — Royal Blue Ceremony
   ========================================================================== */

function RoyalBlueCeremony({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  return (
    <div className="ry ry--blue">
      <div className="ry-bc-frame" aria-hidden="true" />
      <RoyalStar className="ry-bc-star ry-bc-star--tl" />
      <RoyalStar className="ry-bc-star ry-bc-star--tr" />
      <RoyalStar className="ry-bc-star ry-bc-star--bl" />
      <RoyalStar className="ry-bc-star ry-bc-star--br" />
      <CrownCrest className="ry-bc-crown" />
      <span className="ry-eyebrow ry-bc-eyebrow" data-field="eventTitle">{content.eventTitle}</span>
      <div className="ry-bc-names">
        <p className="ry-bc-name" data-field="firstName">{content.firstName}</p>
        {content.secondName ? (
          <>
            <span className="ry-bc-amp">&amp;</span>
            <p className="ry-bc-name ry-bc-name--second" data-field="secondName">{content.secondName}</p>
          </>
        ) : null}
      </div>
      <ClassicalDivider className="ry-bc-div" />
      <div className="ry-bc-card">
        <AcanthusCorner className="ry-bc-curl ry-bc-curl--tl" />
        <AcanthusCorner className="ry-bc-curl ry-bc-curl--tr" />
        <AcanthusCorner className="ry-bc-curl ry-bc-curl--bl" />
        <AcanthusCorner className="ry-bc-curl ry-bc-curl--br" />
        <figure className="ry-bc-photo" aria-hidden="true">
          <Photo invitation={invitation} slot="cover" className="ry-photo" />
        </figure>
        <dl className="ry-meta ry-bc-meta">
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
              {content.address ? <span className="ry-sub" data-field="address">{content.address}</span> : null}
            </dd>
          </div>
        </dl>
        <p className="ry-message ry-bc-message" data-field="message">{message}</p>
        <RoyalStar className="ry-bc-cardmark" />
        <div className="ry-foot ry-bc-foot">
          <Parents invitation={invitation} />
          <span>{formatDateDots(content.dateISO)} · {formatWeekday(content.dateISO)}</span>
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   7 — Imperial Floral
   ========================================================================== */

function ImperialFloral({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  return (
    <div className="ry ry--imperial">
      <div className="ry-im-frame" aria-hidden="true" />
      <span className="ry-im-plate ry-im-plate--left" aria-hidden="true">✦</span>
      <span className="ry-im-plate ry-im-plate--right" aria-hidden="true">✦</span>
      <ImperialGarland className="ry-im-garland" />
      <div className="ry-im-copy">
        <span className="ry-eyebrow ry-im-eyebrow" data-field="eventTitle">{content.eventTitle}</span>
        <div className="ry-im-names">
          <p className="ry-im-name" data-field="firstName">{content.firstName}</p>
          {content.secondName ? (
            <>
              <span className="ry-im-amp">&amp;</span>
              <p className="ry-im-name ry-im-name--second" data-field="secondName">{content.secondName}</p>
            </>
          ) : null}
        </div>
        <span className="ry-im-rule" aria-hidden="true" />
        <span className="ry-im-date" data-field="dateISO">{formatLongDate(content.dateISO)}</span>
        <span className="ry-im-venue" data-field="venue">{content.venue}</span>
        {content.address ? <span className="ry-im-address" data-field="address">{content.address}</span> : null}
        <p className="ry-message ry-im-message" data-field="message">{message}</p>
        <div className="ry-foot ry-im-foot">
          <Parents invitation={invitation} />
          <span>{formatDateDots(content.dateISO)}</span>
        </div>
      </div>
      <figure className="ry-im-photo" aria-hidden="true">
        <Photo invitation={invitation} slot="cover" className="ry-photo" />
      </figure>
      <div className="ry-im-seal" aria-hidden="true">
        <span>{initials(content.firstName, content.secondName)}</span>
      </div>
      <dl className="ry-meta ry-im-meta">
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
            {content.address ? <span className="ry-sub" data-field="address">{content.address}</span> : null}
          </dd>
        </div>
      </dl>
      <ImperialSwag className="ry-im-swag" />
    </div>
  );
}

/* ==========================================================================
   8 — Palace Architecture
   ========================================================================== */

function PalaceArchitecture({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  return (
    <div className="ry ry--architecture">
      <div className="ry-pa-frame" aria-hidden="true" />
      <span className="ry-pa-plate">Plate VIII</span>
      <span className="ry-pa-year">{content.dateISO ? content.dateISO.slice(0, 4) : 'MMXXVII'}</span>
      <span className="ry-eyebrow ry-pa-eyebrow" data-field="eventTitle">{content.eventTitle}</span>
      <div className="ry-pa-names">
        <p className="ry-pa-name" data-field="firstName">{content.firstName}</p>
        {content.secondName ? (
          <>
            <span className="ry-pa-amp">&amp;</span>
            <p className="ry-pa-name ry-pa-name--second" data-field="secondName">{content.secondName}</p>
          </>
        ) : null}
      </div>
      <ClassicalDivider className="ry-pa-div" />
      <PalaceFacade className="ry-pa-facade" />
      <figure className="ry-pa-photo" aria-hidden="true">
        <Photo invitation={invitation} slot="cover" className="ry-photo" />
      </figure>
      <p className="ry-message ry-pa-message" data-field="message">{message}</p>
      <dl className="ry-meta ry-pa-meta">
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
            {content.address ? <span className="ry-sub" data-field="address">{content.address}</span> : null}
          </dd>
        </div>
      </dl>
      <div className="ry-foot ry-pa-foot">
        <Parents invitation={invitation} />
        <span>{formatDateDots(content.dateISO)} · {formatWeekday(content.dateISO)}</span>
      </div>
    </div>
  );
}

/* ========================================================================== */

const COMPOSITIONS: Record<RoyalKey, (props: LayoutProps) => JSX.Element> = {
  ivory: RoyalIvoryPalace,
  burgundy: BurgundyRoyalHall,
  emerald: EmeraldRoyalGarden,
  golden: GoldenHeritage,
  versailles: VersaillesRomance,
  blue: RoyalBlueCeremony,
  imperial: ImperialFloral,
  architecture: PalaceArchitecture,
};

/** Renders the Royal Palace composition of a template, when it has one. */
export function RoyalComposition({ invitation, ...rest }: LayoutProps) {
  const key = royalKeyOf(invitation.templateId);
  if (!key) return null;
  const Component = COMPOSITIONS[key];
  return (
    <div className="ry-shell" data-ry={key} data-ry-name={ROYAL_COMPOSITIONS[key].name}>
      <Component invitation={invitation} {...rest} />
    </div>
  );
}

export function royalCompositionName(invitation: Invitation): string | undefined {
  const key = royalKeyOf(invitation.templateId);
  return key ? ROYAL_COMPOSITIONS[key].label : undefined;
}
