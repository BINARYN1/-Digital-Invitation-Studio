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
  PRESSED_FLOWER_COMPOSITIONS,
  pressedFlowerKeyOf,
  type PressedFlowerKey,
} from '../../lib/templates/pressedFlowers';
import '../../styles/pressed-flowers.css';

/* ==========================================================================
   Botanical kit — original pressed-flower and herbarium vectors
   --------------------------------------------------------------------------
   Every specimen is drawn in SVG with solid fills, fine ink lines and a
   light drop shadow, so the flowers read as pressed between sheets of paper
   rather than as glossy clip-art. Lavender, wildflowers, a full rose, fern
   fronds, cherry blossom, a garden wreath and meadow grasses are separate
   plants with their own shapes and palettes.
   ========================================================================== */

function PetalRing({
  count,
  rx,
  ry,
  offset = 0,
  className = 'pf-petal',
}: {
  count: number;
  rx: number;
  ry: number;
  offset?: number;
  className?: string;
}) {
  return (
    <>
      {Array.from({ length: count }, (_, index) => (
        <ellipse
          key={index}
          className={className}
          cx="0"
          cy={-ry * 0.86}
          rx={rx}
          ry={ry}
          transform={`rotate(${offset + (index * 360) / count})`}
        />
      ))}
    </>
  );
}

function Daisy({ x, y, r, rot = 0 }: { x: number; y: number; r: number; rot?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <PetalRing count={15} rx={r * 0.19} ry={r * 0.56} className="pf-petal pf-petal--white" />
      <PetalRing
        count={15}
        rx={r * 0.12}
        ry={r * 0.4}
        offset={12}
        className="pf-petal pf-petal--white"
      />
      <circle className="pf-center" r={r * 0.27} />
      <circle className="pf-center-dot" r={r * 0.1} />
    </g>
  );
}

function Cornflower({ x, y, r, rot = 0 }: { x: number; y: number; r: number; rot?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      {Array.from({ length: 10 }, (_, index) => (
        <path
          key={index}
          className={index % 2 === 0 ? 'pf-petal pf-petal--blue' : 'pf-petal pf-petal--blue-soft'}
          d={`M0 0 C ${r * 0.34} ${-r * 0.42} ${r * 0.46} ${-r * 0.86} 0 ${-r} C ${-r * 0.46} ${-r * 0.86} ${-r * 0.34} ${-r * 0.42} 0 0Z`}
          transform={`rotate(${(index * 360) / 10 + 9})`}
        />
      ))}
      <circle className="pf-center pf-center--ink" r={r * 0.2} />
      <circle className="pf-center-dot" r={r * 0.07} />
    </g>
  );
}

function Poppy({ x, y, r, rot = 0 }: { x: number; y: number; r: number; rot?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      {[0, 1, 2, 3].map((index) => (
        <path
          key={index}
          className={index % 2 === 0 ? 'pf-petal pf-petal--deep' : 'pf-petal pf-petal--deep-soft'}
          d={`M0 0 C ${-r * 0.72} ${-r * 0.2} ${-r * 0.62} ${-r * 0.98} 0 ${-r * 0.94} C ${r * 0.62} ${-r * 0.98} ${r * 0.72} ${-r * 0.2} 0 0Z`}
          transform={`rotate(${index * 90 + 16})`}
        />
      ))}
      <circle className="pf-center pf-center--ink" r={r * 0.22} />
      {Array.from({ length: 6 }, (_, index) => (
        <circle
          key={index}
          className="pf-center"
          cx={Math.cos((index * Math.PI) / 3) * r * 0.17}
          cy={Math.sin((index * Math.PI) / 3) * r * 0.17}
          r={r * 0.04}
        />
      ))}
    </g>
  );
}

function Buttercup({ x, y, r, rot = 0 }: { x: number; y: number; r: number; rot?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <PetalRing count={5} rx={r * 0.46} ry={r * 0.5} className="pf-petal pf-petal--gold" />
      <circle className="pf-center pf-center--gold" r={r * 0.24} />
    </g>
  );
}

function LeafShape({
  x,
  y,
  scale = 1,
  rot = 0,
  tone = 'pf-leaf',
}: {
  x: number;
  y: number;
  scale?: number;
  rot?: number;
  tone?: string;
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`}>
      <path className={tone} d="M0 0 C18 -23 54 -25 82 -2 C54 18 20 15 0 0Z" />
      <path className="pf-leaf-line" d="M4 0 C 28 -2 52 -2 76 -2" />
      <path className="pf-leaf-line pf-leaf-line--thin" d="M22 -2 C 32 -10 44 -12 56 -10 M30 2 C 42 8 54 8 64 4" />
    </g>
  );
}

/** A pressed wildflower spray: daisies, cornflower, poppy, buttercups and grass. */
function WildflowerCluster({ className = '' }: { className?: string }) {
  return (
    <svg className={`pf-art pf-wildflower ${className}`} viewBox="0 0 380 480" aria-hidden="true">
      <g className="pf-art__cast">
        <path className="pf-stem" d="M186 478 C 168 392 120 300 92 140" />
        <path className="pf-stem" d="M186 478 C 190 350 208 210 236 92" />
        <path className="pf-stem" d="M186 478 C 210 380 262 280 300 198" />
        <path className="pf-stem" d="M186 478 C 176 390 176 300 168 228" />
        <path className="pf-stem pf-stem--thin" d="M186 478 C 150 420 100 350 56 306" />
        <path className="pf-stem pf-stem--thin" d="M186 478 C 224 410 262 360 282 326" />
        {/* grass blades */}
        {[
          'M170 478 C 130 380 84 330 28 250',
          'M176 478 C 154 350 140 250 150 120',
          'M196 478 C 242 340 292 210 352 40',
          'M204 478 C 252 390 310 320 372 286',
          'M180 478 C 140 300 156 190 116 66',
        ].map((d, index) => (
          <path key={index} className="pf-stem pf-stem--blade" d={d} />
        ))}
        {[
          [28, 250, 62],
          [150, 120, 66],
          [352, 40, 74],
          [372, 286, 80],
          [116, 66, 58],
        ].map(([cx, cy, deg], index) => (
          <ellipse
            key={index}
            className="pf-seed"
            cx={cx}
            cy={cy}
            rx="5"
            ry="17"
            transform={`rotate(${deg} ${cx} ${cy})`}
          />
        ))}
        <LeafShape x={168} y={410} scale={0.9} rot={148} tone="pf-leaf pf-leaf--soft" />
        <LeafShape x={200} y={392} scale={0.84} rot={-18} tone="pf-leaf" />
        <LeafShape x={140} y={330} scale={0.72} rot={172} tone="pf-leaf" />
        <LeafShape x={228} y={300} scale={0.7} rot={-32} tone="pf-leaf pf-leaf--dark" />
        <LeafShape x={150} y={262} scale={0.58} rot={158} tone="pf-leaf pf-leaf--soft" />
        <LeafShape x={272} y={262} scale={0.52} rot={-24} tone="pf-leaf" />
      </g>
      <g className="pf-art__bloom">
        <Daisy x={92} y={140} r={48} rot={8} />
        <Daisy x={236} y={92} r={40} rot={-14} />
        <Daisy x={54} y={306} r={27} rot={20} />
        <Cornflower x={300} y={198} r={38} rot={6} />
        <Poppy x={168} y={228} r={43} rot={-8} />
        <Buttercup x={282} y={326} r={23} rot={10} />
        <Buttercup x={344} y={236} r={17} rot={0} />
        <circle className="pf-bud" cx="330" cy="134" r="9" />
        <circle className="pf-bud" cx="350" cy="154" r="6" />
      </g>
    </svg>
  );
}

/** Small accent sprig used to fill a corner without repeating the main spray. */
function SmallSprig({ className = '' }: { className?: string }) {
  return (
    <svg className={`pf-art pf-sprig ${className}`} viewBox="0 0 200 420" aria-hidden="true">
      <g className="pf-art__cast">
        <path className="pf-stem" d="M104 414 C 98 330 92 240 122 96" />
        <path className="pf-stem pf-stem--thin" d="M100 300 C 74 264 58 226 48 186" />
        <path className="pf-stem pf-stem--thin" d="M104 340 C 134 300 152 260 166 216" />
        <path className="pf-stem pf-stem--thin" d="M104 414 C 116 380 140 350 172 330" />
        <LeafShape x={98} y={352} scale={0.7} rot={152} tone="pf-leaf" />
        <LeafShape x={108} y={318} scale={0.66} rot={-14} tone="pf-leaf pf-leaf--soft" />
        <LeafShape x={96} y={256} scale={0.56} rot={168} tone="pf-leaf pf-leaf--dark" />
        <LeafShape x={104} y={220} scale={0.5} rot={-22} tone="pf-leaf" />
        <LeafShape x={120} y={176} scale={0.44} rot={-38} tone="pf-leaf pf-leaf--soft" />
      </g>
      <g className="pf-art__bloom">
        <Daisy x={126} y={90} r={31} rot={12} />
        <Buttercup x={48} y={184} r={17} rot={0} />
        <Buttercup x={168} y={214} r={15} rot={14} />
        <circle className="pf-bud" cx="160" cy="304" r="8" />
        <circle className="pf-bud" cx="142" cy="322" r="6" />
      </g>
    </svg>
  );
}

/** A bundle of lavender stems tied with twine. */
function LavenderBundle({ className = '' }: { className?: string }) {
  const stems: { d: string; tipX: number; tipY: number; lean: number }[] = [
    { d: 'M110 522 C 96 440 66 330 48 112', tipX: 48, tipY: 112, lean: -8 },
    { d: 'M110 522 C 102 420 88 280 78 56', tipX: 78, tipY: 56, lean: -4 },
    { d: 'M110 522 C 110 410 112 250 112 30', tipX: 112, tipY: 30, lean: 0 },
    { d: 'M110 522 C 120 420 136 286 148 66', tipX: 148, tipY: 66, lean: 5 },
    { d: 'M110 522 C 128 440 158 334 176 118', tipX: 176, tipY: 118, lean: 9 },
  ];
  return (
    <svg className={`pf-art pf-lavender ${className}`} viewBox="0 0 220 540" aria-hidden="true">
      <g className="pf-art__cast">
        {stems.map((stem, index) => (
          <path key={index} className="pf-stem pf-stem--thin" d={stem.d} />
        ))}
        {stems.map((stem, index) =>
          Array.from({ length: 11 }, (_, bud) => {
            const t = bud / 10;
            const y = stem.tipY + t * 128;
            const x = stem.tipX + (stem.lean * t * 12) + (bud % 2 === 0 ? -4.5 : 4.5);
            return (
              <ellipse
                key={`${index}-${bud}`}
                className={
                  bud % 3 === 0
                    ? 'pf-bud pf-bud--lav'
                    : bud % 3 === 1
                      ? 'pf-bud pf-bud--lav-soft'
                      : 'pf-bud pf-bud--lav-deep'
                }
                cx={x}
                cy={y}
                rx={5.2 - t * 1.4}
                ry={8.4 - t * 1.8}
                transform={`rotate(${stem.lean * 3} ${x} ${y})`}
              />
            );
          }),
        )}
        {[0, 1, 2, 3, 4].map((index) => {
          const x = 86 + index * 12;
          return (
            <path
              key={index}
              className="pf-leaf pf-leaf--slim"
              d={`M${x} 470 C ${x - 12} 420 ${x - 6} 380 ${x + 2} 346 C ${x + 10} 386 ${x + 10} 430 ${x} 470Z`}
              transform={`rotate(${(index - 2) * 5} ${x} 470)`}
            />
          );
        })}
        {/* twine bow */}
        <g className="pf-twine" transform="translate(110 436)">
          <rect x="-27" y="-6" width="54" height="12" rx="5" />
          <path d="M0 -4 C -22 -34 -48 -26 -40 -8 C -34 4 -12 -2 0 -4Z" />
          <path d="M0 -4 C 22 -34 48 -26 40 -8 C 34 4 12 -2 0 -4Z" />
          <path className="pf-twine__tail" d="M-4 4 C -16 26 -26 36 -40 52" />
          <path className="pf-twine__tail" d="M4 4 C 16 26 24 38 34 58" />
          <circle cx="0" cy="-3" r="5" />
        </g>
      </g>
    </svg>
  );
}

/** One large pressed rose with stem, thorns and leaves. */
function PressedRose({ className = '' }: { className?: string }) {
  return (
    <svg className={`pf-art pf-rose ${className}`} viewBox="0 0 360 560" aria-hidden="true">
      <g className="pf-art__cast">
        {/* sepals behind the bloom */}
        {[0, 1, 2, 3, 4].map((index) => (
          <path
            key={index}
            className="pf-leaf pf-leaf--dark"
            d="M180 236 C 168 264 142 286 108 298 C 136 264 158 246 180 236Z"
            transform={`rotate(${index * 72 + 20} 180 210)`}
          />
        ))}
        <path className="pf-stem pf-stem--thick" d="M180 244 C 168 328 204 432 138 556" />
        <path className="pf-thorn" d="M174 336 L 152 326 L 173 350Z" />
        <path className="pf-thorn" d="M190 398 L 214 390 L 192 414Z" />
        <path className="pf-thorn" d="M176 470 L 154 466 L 176 486Z" />
        <LeafShape x={176} y={366} scale={1.05} rot={158} tone="pf-leaf" />
        <LeafShape x={190} y={430} scale={0.92} rot={-8} tone="pf-leaf pf-leaf--dark" />
        <LeafShape x={164} y={492} scale={0.7} rot={150} tone="pf-leaf pf-leaf--soft" />
      </g>
      <g className="pf-art__bloom" transform="translate(180 164)">
        {[0, 1, 2, 3, 4].map((index) => (
          <path
            key={`outer-${index}`}
            className={
              index % 2 === 0
                ? 'pf-petal pf-petal--rose'
                : index === 1 || index === 3
                  ? 'pf-petal pf-petal--rose-soft'
                  : 'pf-petal pf-petal--rose-deep'
            }
            d="M0 10 C -28 -62 -110 -84 -120 -26 C -130 34 -74 88 -8 62Z"
            transform={`rotate(${index * 72}) scale(0.98)`}
          />
        ))}
        {[0, 1, 2, 3, 4].map((index) => (
          <path
            key={`inner-${index}`}
            className={index % 2 === 0 ? 'pf-petal pf-petal--rose-soft' : 'pf-petal pf-petal--rose-deep'}
            d="M0 6 C -22 -46 -82 -64 -90 -20 C -98 26 -56 64 -6 46Z"
            transform={`rotate(${index * 72 + 36}) scale(0.9)`}
          />
        ))}
        <path
          className="pf-petal pf-petal--rose"
          d="M0 4 C -16 -36 -62 -50 -68 -16 C -74 20 -42 48 -4 34Z"
          transform="rotate(12)"
        />
        <path
          className="pf-petal pf-petal--rose-deep"
          d="M0 2 C -14 -30 -52 -40 -58 -12 C -62 18 -34 40 -2 28Z"
          transform="rotate(72) scale(0.72)"
        />
        <path
          className="pf-rose__swirl"
          d="M-22 6 C -18 -22 14 -28 24 -8 C 32 12 10 26 -6 20 C -16 16 -16 2 -4 -2"
        />
        <circle className="pf-rose__heart" cx="2" cy="2" r="7" />
      </g>
    </svg>
  );
}

/** A pressed fern frond with paired leaflets that narrow toward the tip. */
function FernFrond({ className = '' }: { className?: string }) {
  const pinnae = Array.from({ length: 21 }, (_, index) => {
    const t = index / 20;
    const y = 536 - t * 476;
    const cx = 122 - Math.sin(t * Math.PI) * 16;
    const len = 88 * Math.sin(Math.PI * Math.min(1, t * 1.06)) + 12;
    const angle = -30 + t * 26;
    return { y, cx, len, angle, t };
  });
  return (
    <svg className={`pf-art pf-fern ${className}`} viewBox="0 0 240 560" aria-hidden="true">
      <g className="pf-art__cast">
        <path className="pf-stem" d="M126 552 C 104 424 102 288 122 44" />
        {pinnae.map((p, index) => (
          <g key={`pair-${index}`}>
            <path
              className={index % 3 === 0 ? 'pf-leaf pf-leaf--fern-dark' : 'pf-leaf pf-leaf--fern'}
              d={`M0 0 C ${p.len * 0.32} ${-p.len * 0.22} ${p.len * 0.7} ${-p.len * 0.18} ${p.len} 0 C ${p.len * 0.7} ${p.len * 0.16} ${p.len * 0.32} ${p.len * 0.2} 0 0Z`}
              transform={`translate(${p.cx} ${p.y}) rotate(${p.angle})`}
            />
            <path
              className={index % 3 === 1 ? 'pf-leaf pf-leaf--fern-dark' : 'pf-leaf pf-leaf--fern'}
              d={`M0 0 C ${p.len * 0.32} ${-p.len * 0.22} ${p.len * 0.7} ${-p.len * 0.18} ${p.len} 0 C ${p.len * 0.7} ${p.len * 0.16} ${p.len * 0.32} ${p.len * 0.2} 0 0Z`}
              transform={`translate(${p.cx} ${p.y}) rotate(${180 - p.angle}) scale(0.94)`}
            />
          </g>
        ))}
        <path className="pf-leaf pf-leaf--fern" d="M122 62 C 114 34 120 14 136 4 C 142 26 138 48 122 62Z" />
      </g>
    </svg>
  );
}

function Blossom({ x, y, r, rot = 0 }: { x: number; y: number; r: number; rot?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      {Array.from({ length: 5 }, (_, index) => (
        <path
          key={index}
          className={index % 2 === 0 ? 'pf-petal pf-petal--blossom' : 'pf-petal pf-petal--blossom-soft'}
          d={`M0 0 C ${-r * 0.52} ${-r * 0.5} ${-r * 0.56} ${-r * 1.42} 0 ${-r * 1.34} C ${r * 0.56} ${-r * 1.42} ${r * 0.52} ${-r * 0.5} 0 0Z`}
          transform={`rotate(${index * 72})`}
        />
      ))}
      {Array.from({ length: 7 }, (_, index) => (
        <circle
          key={index}
          className="pf-center-dot"
          cx={Math.cos((index * Math.PI * 2) / 7) * r * 0.24}
          cy={Math.sin((index * Math.PI * 2) / 7) * r * 0.24}
          r={r * 0.055}
        />
      ))}
      <circle className="pf-center pf-center--blossom" r={r * 0.14} />
    </g>
  );
}

/** Flowering cherry branch with blossoms and closed buds. */
function BlossomBranch({ className = '' }: { className?: string }) {
  return (
    <svg className={`pf-art pf-branch ${className}`} viewBox="0 0 420 340" aria-hidden="true">
      <g className="pf-art__cast">
        <path
          className="pf-branch__wood"
          d="M4 54 C 86 38 180 62 272 122 C 326 156 372 208 416 270 C 372 224 322 180 268 148 C 180 96 92 74 6 76Z"
        />
        <path
          className="pf-branch__wood pf-branch__wood--thin"
          d="M170 82 C 210 56 254 40 304 30 C 262 52 220 76 190 102Z"
        />
        <path
          className="pf-branch__wood pf-branch__wood--thin"
          d="M276 132 C 300 106 330 86 366 74 C 336 98 306 126 292 150Z"
        />
        <path
          className="pf-branch__wood pf-branch__wood--thin"
          d="M330 178 C 356 178 386 188 410 208 C 380 200 352 196 334 196Z"
        />
        <LeafShape x={222} y={86} scale={0.6} rot={-24} tone="pf-leaf pf-leaf--soft" />
        <LeafShape x={316} y={152} scale={0.72} rot={28} tone="pf-leaf" />
        <LeafShape x={132} y={64} scale={0.6} rot={-44} tone="pf-leaf" />
        <LeafShape x={364} y={228} scale={0.6} rot={20} tone="pf-leaf pf-leaf--dark" />
      </g>
      <g className="pf-art__bloom">
        <Blossom x={78} y={66} r={30} rot={-8} />
        <Blossom x={160} y={70} r={26} rot={14} />
        <Blossom x={246} y={106} r={34} rot={4} />
        <Blossom x={322} y={154} r={28} rot={-16} />
        <Blossom x={382} y={216} r={24} rot={12} />
        <Blossom x={276} y={46} r={24} rot={20} />
        <Blossom x={348} y={86} r={20} rot={-10} />
        <circle className="pf-bud pf-bud--pink" cx="204" cy="92" r="8" />
        <circle className="pf-bud pf-bud--pink" cx="302" cy="130" r="7" />
        <circle className="pf-bud pf-bud--pink" cx="406" cy="256" r="6" />
        <circle className="pf-bud pf-bud--pink" cx="38" cy="58" r="6" />
      </g>
    </svg>
  );
}

/** A loose garden wreath of varied leaves and small flowers. */
function GardenWreath({ className = '' }: { className?: string }) {
  const leaves = Array.from({ length: 30 }, (_, index) => {
    const angle = (index / 30) * Math.PI * 2;
    const radius = 188 + (index % 3 === 0 ? 16 : index % 3 === 1 ? -8 : 4);
    const x = 260 + Math.cos(angle) * radius;
    const y = 260 + Math.sin(angle) * radius;
    const deg = (angle * 180) / Math.PI + 90 + (index % 2 === 0 ? 22 : -22);
    const scale = 0.62 + (index % 4) * 0.1;
    return { x, y, deg, scale, index };
  });
  return (
    <svg className={`pf-art pf-wreath ${className}`} viewBox="0 0 520 520" aria-hidden="true">
      <g className="pf-art__cast">
        <circle className="pf-wreath__ring" cx="260" cy="260" r="188" />
        <circle className="pf-wreath__ring pf-wreath__ring--inner" cx="260" cy="260" r="172" />
        {leaves.map((leaf) => (
          <g key={leaf.index} transform={`translate(${leaf.x} ${leaf.y}) rotate(${leaf.deg}) scale(${leaf.scale})`}>
            <path
              className={
                leaf.index % 5 === 0
                  ? 'pf-leaf pf-leaf--dark'
                  : leaf.index % 5 === 2
                    ? 'pf-leaf pf-leaf--soft'
                    : 'pf-leaf'
              }
              d="M0 0 C 16 -22 50 -24 78 -2 C 50 18 18 15 0 0Z"
            />
            <path className="pf-leaf-line" d="M4 0 C 26 -2 50 -2 72 -2" />
          </g>
        ))}
        {/* berries and small flowers around the ring */}
        {Array.from({ length: 14 }, (_, index) => {
          const angle = (index / 14) * Math.PI * 2 + 0.16;
          const radius = index % 2 === 0 ? 168 : 204;
          return (
            <circle
              key={index}
              className="pf-berry"
              cx={260 + Math.cos(angle) * radius}
              cy={260 + Math.sin(angle) * radius}
              r={index % 3 === 0 ? 5.5 : 4}
            />
          );
        })}
      </g>
      <g className="pf-art__bloom">
        <Daisy x={122} y={128} r={24} rot={10} />
        <Cornflower x={386} y={112} r={22} rot={-8} />
        <Poppy x={430} y={270} r={24} rot={12} />
        <Daisy x={342} y={420} r={25} rot={-12} />
        <Buttercup x={196} y={438} r={18} rot={0} />
        <Buttercup x={82} y={296} r={17} rot={8} />
        <Buttercup x={286} y={64} r={16} rot={-6} />
        <LeafShape x={154} y={92} scale={0.52} rot={-56} tone="pf-leaf" />
        <LeafShape x={420} y={190} scale={0.54} rot={-16} tone="pf-leaf pf-leaf--soft" />
        <LeafShape x={272} y={456} scale={0.52} rot={164} tone="pf-leaf pf-leaf--dark" />
        <LeafShape x={76} y={212} scale={0.5} rot={148} tone="pf-leaf" />
      </g>
    </svg>
  );
}

/** A low meadow border: blades, seed heads and buttercups. */
function MeadowBorder({ className = '' }: { className?: string }) {
  const blades = [
    { x: 14, h: 172, l: -22 },
    { x: 34, h: 138, l: 18 },
    { x: 58, h: 190, l: 26 },
    { x: 84, h: 128, l: -14 },
    { x: 110, h: 150, l: 22 },
    { x: 140, h: 92, l: -10 },
    { x: 172, h: 114, l: 16 },
    { x: 204, h: 68, l: -8 },
    { x: 238, h: 84, l: 12 },
    { x: 274, h: 52, l: -6 },
    { x: 312, h: 44, l: 8 },
    { x: 352, h: 54, l: -8 },
    { x: 390, h: 62, l: 10 },
    { x: 424, h: 48, l: -6 },
    { x: 462, h: 66, l: 10 },
    { x: 498, h: 76, l: -12 },
    { x: 536, h: 58, l: 8 },
    { x: 574, h: 96, l: -16 },
    { x: 608, h: 126, l: 14 },
    { x: 638, h: 84, l: -10 },
    { x: 668, h: 152, l: 18 },
    { x: 700, h: 118, l: -16 },
    { x: 730, h: 176, l: -24 },
    { x: 756, h: 142, l: -18 },
    { x: 784, h: 194, l: -28 },
    { x: 808, h: 150, l: -20 },
  ];
  return (
    <svg className={`pf-art pf-meadow-border ${className}`} viewBox="0 0 820 200" preserveAspectRatio="none" aria-hidden="true">
      <g className="pf-art__cast">
        {blades.map((b, index) => (
          <path
            key={index}
            className={index % 4 === 0 ? 'pf-stem pf-stem--blade pf-stem--blade-soft' : 'pf-stem pf-stem--blade'}
            d={`M${b.x} 202 C ${b.x + b.l * 0.25} ${202 - b.h * 0.42} ${b.x + b.l * 0.7} ${202 - b.h * 0.8} ${b.x + b.l} ${202 - b.h}`}
          />
        ))}
        {[
          [58, 18, 122, -18],
          [140, 118, 108, 20],
          [204, 140, 106, -8],
          [498, 130, 78, 14],
          [608, 88, 140, 22],
          [700, 98, 156, -22],
          [784, 26, 78, -10],
        ].map(([x, tipX, tipY, deg], index) => (
          <ellipse
            key={index}
            className="pf-seed"
            cx={x + tipX}
            cy={200 - tipY}
            rx="4.4"
            ry="14"
            transform={`rotate(${deg} ${x + tipX} ${200 - tipY})`}
          />
        ))}
        <LeafShape x={62} y={188} scale={0.6} rot={128} tone="pf-leaf pf-leaf--soft" />
        <LeafShape x={756} y={192} scale={0.64} rot={24} tone="pf-leaf pf-leaf--dark" />
        <LeafShape x={166} y={196} scale={0.5} rot={96} tone="pf-leaf" />
        <LeafShape x={650} y={194} scale={0.56} rot={58} tone="pf-leaf" />
      </g>
      <g className="pf-art__bloom">
        <Buttercup x={124} y={146} r={17} rot={0} />
        <Buttercup x={586} y={142} r={18} rot={12} />
        <Buttercup x={716} y={122} r={15} rot={-10} />
        <Daisy x={38} y={96} r={20} rot={8} />
        <Daisy x={788} y={84} r={21} rot={-12} />
        <Cornflower x={684} y={74} r={16} rot={8} />
      </g>
    </svg>
  );
}

/* ==========================================================================
   Shared letter parts
   ========================================================================== */

function PressedMeta({
  invitation,
  className = '',
}: {
  invitation: Invitation;
  className?: string;
}) {
  const { content } = invitation;
  return (
    <dl className={`pf-meta ${className}`}>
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
            <span className="pf-sub" data-field="address">
              {content.address}
            </span>
          ) : null}
        </dd>
      </div>
    </dl>
  );
}

function PressedFoot({
  invitation,
  className = '',
}: {
  invitation: Invitation;
  className?: string;
}) {
  const { content } = invitation;
  return (
    <div className={`pf-foot ${className}`}>
      <Parents invitation={invitation} />
      <span>
        {formatDateDots(content.dateISO)} · {formatWeekday(content.dateISO)}
      </span>
    </div>
  );
}

function PressedNames({
  invitation,
  className = '',
  nameClass = 'pf-name',
  ampClass = 'pf-amp',
}: {
  invitation: Invitation;
  className?: string;
  nameClass?: string;
  ampClass?: string;
}) {
  const { content } = invitation;
  return (
    <div className={`pf-names ${className}`}>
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
   1 — Wildflower Memories
   ========================================================================== */

function WildflowerMemories({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  return (
    <div className="pf pf--wildflower">
      <div className="pf-frame pf-frame--fine" aria-hidden="true" />
      <WildflowerCluster className="pf-wf-cluster" />
      <SmallSprig className="pf-wf-sprig" />
      <SmallSprig className="pf-wf-sprig pf-wf-sprig--low" />
      <div className="pf-wf-copy">
        <span className="pf-eyebrow" data-field="eventTitle">
          {content.eventTitle}
        </span>
        <PressedNames invitation={invitation} className="pf-wf-names" nameClass="pf-wf-name" ampClass="pf-wf-amp" />
        <span className="pf-flower-rule" aria-hidden="true">
          <i />
          <DaisyGlyph />
          <i />
        </span>
        <p className="pf-message pf-wf-message" data-field="message">
          {message}
        </p>
        <PressedMeta invitation={invitation} className="pf-wf-meta" />
      </div>
      <PressedFoot invitation={invitation} className="pf-wf-foot" />
    </div>
  );
}

function DaisyGlyph() {
  return (
    <svg className="pf-glyph" viewBox="0 0 40 40" aria-hidden="true">
      <PetalRing count={10} rx={4} ry={10} className="pf-petal pf-petal--white" />
      <circle className="pf-center" r="5.4" />
      <circle className="pf-center-dot" r="2" />
    </svg>
  );
}

/* ==========================================================================
   2 — Lavender Paper
   ========================================================================== */

function LavenderPaper({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  return (
    <div className="pf pf--lavender">
      <div className="pf-frame pf-frame--lav" aria-hidden="true" />
      <span className="pf-lv-rule" aria-hidden="true" />
      <LavenderBundle className="pf-lv-bundle" />
      <LavenderBundle className="pf-lv-bundle pf-lv-bundle--small" />
      <span className="pf-lv-latin" aria-hidden="true">
        Lavandula · Officinalis
      </span>
      <div className="pf-lv-copy">
        <span className="pf-eyebrow" data-field="eventTitle">
          {content.eventTitle}
        </span>
        <PressedNames invitation={invitation} className="pf-lv-names" nameClass="pf-lv-name" ampClass="pf-lv-amp" />
        <span className="pf-flower-rule" aria-hidden="true">
          <i />
          <LavenderGlyph />
          <i />
        </span>
        <p className="pf-message pf-lv-message" data-field="message">
          {message}
        </p>
        <PressedMeta invitation={invitation} className="pf-lv-meta" />
      </div>
      <PressedFoot invitation={invitation} className="pf-lv-foot" />
    </div>
  );
}

function LavenderGlyph() {
  return (
    <svg className="pf-glyph pf-glyph--tall" viewBox="0 0 30 52" aria-hidden="true">
      <path className="pf-stem pf-stem--thin" d="M15 50 C 15 36 15 22 15 8" />
      {Array.from({ length: 7 }, (_, index) => (
        <ellipse
          key={index}
          className={index % 2 === 0 ? 'pf-bud pf-bud--lav' : 'pf-bud pf-bud--lav-soft'}
          cx={index % 2 === 0 ? 11 : 19}
          cy={8 + index * 4.4}
          rx="3.6"
          ry="5.4"
        />
      ))}
    </svg>
  );
}

/* ==========================================================================
   3 — Pressed Rose
   ========================================================================== */

function PressedRoseLayout({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  const { content: c } = invitation;
  return (
    <div className="pf pf--rose">
      <div className="pf-frame pf-frame--double" aria-hidden="true" />
      <span className="pf-eyebrow pf-rs-eyebrow" data-field="eventTitle">
        {content.eventTitle}
      </span>
      <PressedNames invitation={invitation} className="pf-rs-names" nameClass="pf-rs-name" ampClass="pf-rs-amp" />
      <span className="pf-flower-rule pf-rs-rule" aria-hidden="true">
        <i />
        <RoseGlyph />
        <i />
      </span>
      <p className="pf-message pf-rs-message" data-field="message">
        {message}
      </p>
      <PressedRose className="pf-rs-rose" />
      <figure className="pf-rs-photo" aria-hidden="true">
        <span className="pf-rs-photo-mat">
          <Photo invitation={invitation} slot="cover" className="pf-photo" />
        </span>
      </figure>
      <span className="pf-rs-caption" aria-hidden="true">
        Rosa · {c.dateISO ? c.dateISO.slice(0, 4) : 'MMXXVI'}
      </span>
      <PressedMeta invitation={invitation} className="pf-rs-meta" />
      <PressedFoot invitation={invitation} className="pf-rs-foot" />
    </div>
  );
}

function RoseGlyph() {
  return (
    <svg className="pf-glyph" viewBox="0 0 40 40" aria-hidden="true">
      <path className="pf-petal pf-petal--rose" d="M20 9 C 7 8 4 22 12 29 C 18 34 28 33 33 25 C 38 16 31 9 20 9Z" />
      <path className="pf-petal pf-petal--rose-soft" d="M20 14 C 12 14 10 22 15 26 C 19 29 25 28 28 23 C 30 18 26 14 20 14Z" />
      <path className="pf-rose__swirl pf-rose__swirl--small" d="M16 21 C 17 17 23 16 25 20 C 26 23 22 26 19 24" />
    </svg>
  );
}

/* ==========================================================================
   4 — Botanical Archive
   ========================================================================== */

function BotanicalArchive({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  const year = content.dateISO ? content.dateISO.slice(0, 4) : 'MMXXVI';
  return (
    <div className="pf pf--archive">
      <div className="pf-frame pf-frame--archive" aria-hidden="true" />
      <span className="pf-ar-mark pf-ar-mark--tl" aria-hidden="true">+</span>
      <span className="pf-ar-mark pf-ar-mark--tr" aria-hidden="true">+</span>
      <span className="pf-ar-mark pf-ar-mark--bl" aria-hidden="true">+</span>
      <span className="pf-ar-mark pf-ar-mark--br" aria-hidden="true">+</span>
      <div className="pf-ar-head">
        <span>Herbarium · No. 048</span>
        <span>Folio {year.slice(-2)}</span>
      </div>
      <span className="pf-eyebrow pf-ar-eyebrow" data-field="eventTitle">
        {content.eventTitle}
      </span>
      <PressedNames invitation={invitation} className="pf-ar-names" nameClass="pf-ar-name" ampClass="pf-ar-amp" />
      <span className="pf-ar-taxon" aria-hidden="true">
        Flora Conjugalis · {year}
      </span>
      <figure className="pf-ar-photo" aria-hidden="true">
        <span className="pf-tape pf-tape--tl" />
        <span className="pf-tape pf-tape--tr" />
        <Photo invitation={invitation} slot="cover" className="pf-photo" />
        <figcaption>Specimen I · Portraiture</figcaption>
      </figure>
      <FernFrond className="pf-ar-fern" />
      <span className="pf-ar-fern-label" aria-hidden="true">
        Polypodium · Folium
      </span>
      <SmallSprig className="pf-ar-sprig" />
      <div className="pf-ar-notes">
        <span className="pf-ar-small">Notes</span>
        <p className="pf-message pf-ar-message" data-field="message">
          {message}
        </p>
      </div>
      <div className="pf-ar-label">
        <span className="pf-ar-small">Collectio · {formatWeekday(content.dateISO)}</span>
        <PressedMeta invitation={invitation} className="pf-ar-meta" />
      </div>
      <PressedFoot invitation={invitation} className="pf-ar-foot" />
    </div>
  );
}

/* ==========================================================================
   5 — Meadow Romance
   ========================================================================== */

function MeadowRomance({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  return (
    <div className="pf pf--meadow">
      <div className="pf-md-arch" aria-hidden="true" />
      <span className="pf-eyebrow pf-md-eyebrow" data-field="eventTitle">
        {content.eventTitle}
      </span>
      <PressedNames invitation={invitation} className="pf-md-names" nameClass="pf-md-name" ampClass="pf-md-amp" />
      <span className="pf-md-rule" aria-hidden="true" />
      <figure className="pf-md-photo" aria-hidden="true">
        <span className="pf-photo-mat">
          <Photo invitation={invitation} slot="cover" className="pf-photo" />
        </span>
      </figure>
      <SmallSprig className="pf-md-sprig pf-md-sprig--left" />
      <SmallSprig className="pf-md-sprig pf-md-sprig--right" />
      <span className="pf-md-bloom pf-md-bloom--left" aria-hidden="true" />
      <span className="pf-md-bloom pf-md-bloom--right" aria-hidden="true" />
      <p className="pf-message pf-md-message" data-field="message">
        {message}
      </p>
      <PressedMeta invitation={invitation} className="pf-md-meta" />
      <MeadowBorder className="pf-md-border" />
      <PressedFoot invitation={invitation} className="pf-md-foot" />
    </div>
  );
}

/* ==========================================================================
   6 — Herbarium
   ========================================================================== */

function Herbarium({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  return (
    <div className="pf pf--herbarium">
      <div className="pf-frame pf-frame--herb" aria-hidden="true" />
      <div className="pf-hb-head">
        <span>Herbarium</span>
        <span>Exsiccata</span>
      </div>
      <span className="pf-eyebrow pf-hb-eyebrow" data-field="eventTitle">
        {content.eventTitle}
      </span>
      <PressedNames invitation={invitation} className="pf-hb-names" nameClass="pf-hb-name" ampClass="pf-hb-amp" />
      <span className="pf-hb-div" aria-hidden="true" />
      <FernFrond className="pf-hb-fern pf-hb-fern--left" />
      <FernFrond className="pf-hb-fern pf-hb-fern--right" />
      <div className="pf-hb-column">
        <span className="pf-hb-label" aria-hidden="true">
          Viola · Odorata
        </span>
        <p className="pf-message pf-hb-message" data-field="message">
          {message}
        </p>
        <svg className="pf-hb-leafmark" viewBox="0 0 58 44" aria-hidden="true">
          <LeafShape x={4} y={30} scale={0.62} rot={-24} tone="pf-leaf" />
        </svg>
      </div>
      <div className="pf-hb-box">
        <span className="pf-hb-box-tag" aria-hidden="true">
          {initials(content.firstName, content.secondName)} · {content.dateISO ? content.dateISO.slice(0, 4) : 'MMXXVI'}
        </span>
        <PressedMeta invitation={invitation} className="pf-hb-meta" />
      </div>
      <PressedFoot invitation={invitation} className="pf-hb-foot" />
    </div>
  );
}

/* ==========================================================================
   7 — Vintage Blossom
   ========================================================================== */

function VintageBlossom({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  return (
    <div className="pf pf--vintage">
      <div className="pf-frame pf-frame--vintage" aria-hidden="true" />
      <BlossomBranch className="pf-vb-branch pf-vb-branch--top" />
      <BlossomBranch className="pf-vb-branch pf-vb-branch--bottom" />
      <span className="pf-eyebrow pf-vb-eyebrow" data-field="eventTitle">
        {content.eventTitle}
      </span>
      <PressedNames invitation={invitation} className="pf-vb-names" nameClass="pf-vb-name" ampClass="pf-vb-amp" />
      <span className="pf-vb-date" data-field="dateISO">
        {formatDateDots(content.dateISO).replace(/\./g, ' · ')}
      </span>
      <figure className="pf-vb-photo" aria-hidden="true">
        <span className="pf-vb-photo-frame">
          <Photo invitation={invitation} slot="cover" className="pf-photo" />
        </span>
      </figure>
      <p className="pf-message pf-vb-message" data-field="message">
        {message}
      </p>
      <PressedMeta invitation={invitation} className="pf-vb-meta" />
      <PressedFoot invitation={invitation} className="pf-vb-foot" />
    </div>
  );
}

/* ==========================================================================
   8 — Natural Garden
   ========================================================================== */

function NaturalGarden({ invitation, message }: LayoutProps) {
  const { content } = invitation;
  return (
    <div className="pf pf--garden">
      <div className="pf-gd-deckle" aria-hidden="true" />
      <div className="pf-gd-frame" aria-hidden="true" />
      <GardenWreath className="pf-gd-wreath" />
      <figure className="pf-gd-photo" aria-hidden="true">
        <Photo invitation={invitation} slot="cover" className="pf-photo" />
      </figure>
      <span className="pf-eyebrow pf-gd-eyebrow" data-field="eventTitle">
        {content.eventTitle}
      </span>
      <PressedNames invitation={invitation} className="pf-gd-names" nameClass="pf-gd-name" ampClass="pf-gd-amp" />
      <span className="pf-flower-rule pf-gd-rule" aria-hidden="true">
        <i />
        <LeafGlyph />
        <i />
      </span>
      <p className="pf-message pf-gd-message" data-field="message">
        {message}
      </p>
      <PressedMeta invitation={invitation} className="pf-gd-meta" />
      <PressedFoot invitation={invitation} className="pf-gd-foot" />
    </div>
  );
}

function LeafGlyph() {
  return (
    <svg className="pf-glyph" viewBox="0 0 40 40" aria-hidden="true">
      <path className="pf-leaf" d="M6 32 C 4 16 16 6 34 6 C 34 24 24 36 6 32Z" />
      <path className="pf-leaf-line" d="M9 29 C 15 22 22 15 31 9" />
    </svg>
  );
}

/* ========================================================================== */

const COMPOSITIONS: Record<PressedFlowerKey, (props: LayoutProps) => JSX.Element> = {
  wildflower: WildflowerMemories,
  lavender: LavenderPaper,
  rose: PressedRoseLayout,
  archive: BotanicalArchive,
  meadow: MeadowRomance,
  herbarium: Herbarium,
  vintage: VintageBlossom,
  garden: NaturalGarden,
};

/** Renders the Pressed Flowers composition of a template, when it has one. */
export function PressedFlowersComposition({ invitation, ...rest }: LayoutProps) {
  const key = pressedFlowerKeyOf(invitation.templateId);
  if (!key) return null;
  const Component = COMPOSITIONS[key];
  return (
    <div className="pf-shell" data-pf={key} data-pf-name={PRESSED_FLOWER_COMPOSITIONS[key].name}>
      <Component invitation={invitation} {...rest} />
    </div>
  );
}

export function pressedFlowerCompositionName(invitation: Invitation): string | undefined {
  const key = pressedFlowerKeyOf(invitation.templateId);
  return key ? PRESSED_FLOWER_COMPOSITIONS[key].label : undefined;
}
