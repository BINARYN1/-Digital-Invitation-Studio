import type { CSSProperties } from 'react';
import { sceneRandom, type BackdropPlan } from '../../lib/templates/background';

/** 
 * The layered room behind an invitation.
 * 
 * Four fixed layers, back to front:
 *   1. wash      — one solid tint block, no gradient
 *   2. motif     — a line drawing chosen by the template composition
 *   3. texture   — paper / linen / grain, drawn by the browser
 *   4. frame     — a hairline border, when the template carries one
 * 
 * Everything is decorative and `aria-hidden`; the page content sits in its own
 * layer above. Two motif drawings exist — landscape and portrait — and CSS
 * shows exactly one, so a phone never crops a corner motif away.
 */

interface ArtProps {
  plan: BackdropPlan;
  tall: boolean;
  W: number;
  H: number;
}

function FrameArt({ W, H }: { W: number; H: number }) {
  const inset = W * 0.032;
  const tick = Math.min(W, H) * 0.035;
  const corners: [number, number, number, number][] = [
    [inset, inset, 1, 1],
    [W - inset, inset, -1, 1],
    [inset, H - inset, 1, -1],
    [W - inset, H - inset, -1, -1],
  ];
  return (
    <>
      <rect
        x={inset}
        y={H * 0.028}
        width={W - inset * 2}
        height={H * 0.944}
        fill="none"
        stroke="var(--scene-accent)"
        strokeWidth={1}
        opacity={0.26}
      />
      <rect
        x={inset * 1.8}
        y={H * 0.05}
        width={W - inset * 3.6}
        height={H * 0.9}
        fill="none"
        stroke="var(--scene-line)"
        strokeWidth={0.8}
        opacity={0.9}
      />
      {corners.map(([x, y, sx, sy], index) => (
        <path
          key={index}
          d={`M ${x} ${y + tick * sy} L ${x} ${y} L ${x + tick * sx} ${y}`}
          fill="none"
          stroke="var(--scene-accent)"
          strokeWidth={1.4}
          opacity={0.5}
        />
      ))}
    </>
  );
}

function Sprig({ x, y, angle, scale }: { x: number; y: number; angle: number; scale: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`}>
      <path
        d="M0 0 C 34 -22 72 -28 118 -16"
        fill="none"
        stroke="var(--scene-accent)"
        strokeWidth={1.1}
        opacity={0.55}
      />
      {[0, 1, 2, 3, 4].map((index) => (
        <ellipse
          key={index}
          cx={16 + index * 20}
          cy={-14 - index * 2.6}
          rx={13}
          ry={4.6}
          transform={`rotate(${-36 + index * 4} ${16 + index * 20} ${-14 - index * 2.6})`}
          fill="var(--scene-accent)"
          fillOpacity={0.1}
          stroke="var(--scene-accent)"
          strokeWidth={0.7}
          strokeOpacity={0.4}
        />
      ))}
      <g transform="translate(122 -15)">
        {[0, 72, 144, 216, 288].map((petal) => (
          <ellipse
            key={petal}
            rx={10}
            ry={4.6}
            cy={-8}
            transform={`rotate(${petal})`}
            fill="var(--scene-accent)"
            fillOpacity={0.13}
            stroke="var(--scene-accent)"
            strokeWidth={0.6}
            strokeOpacity={0.45}
          />
        ))}
        <circle r={2.2} fill="var(--scene-accent)" fillOpacity={0.4} />
      </g>
    </g>
  );
}

function GardenArt({ W, H, plan }: ArtProps) {
  const archW = W * 0.62;
  const archTop = H * 0.14;
  const archBottom = H * 0.95;
  const cx = W / 2;
  const unit = Math.min(W, H) / 900;
  return (
    <>
      <path
        d={`M ${cx - archW / 2} ${archBottom} V ${archTop + archW / 2} A ${archW / 2} ${archW / 2} 0 0 1 ${cx + archW / 2} ${archTop + archW / 2} V ${archBottom}`}
        fill="none"
        stroke="var(--scene-accent)"
        strokeWidth={1.2}
        opacity={0.18}
      />
      <path
        d={`M ${cx - archW / 2 + 22 * unit} ${archBottom - 30 * unit} V ${archTop + archW / 2} A ${archW / 2 - 22 * unit} ${archW / 2 - 22 * unit} 0 0 1 ${cx + archW / 2 - 22 * unit} ${archTop + archW / 2} V ${archBottom - 30 * unit}`}
        fill="none"
        stroke="var(--scene-line)"
        strokeWidth={0.8}
        opacity={0.7}
      />
      <Sprig x={W * 0.02} y={H * 0.16} angle={plan.mirror ? 26 : 12} scale={unit * (1 + plan.density * 0.12)} />
      <Sprig
        x={W * 0.98}
        y={H * 0.98}
        angle={plan.mirror ? 152 : 168}
        scale={unit * (0.82 + (plan.seed % 5) * 0.05 + plan.density * 0.1)}
      />
      {[0, 1, 2].map((index) => (
        <circle
          key={index}
          cx={W * (0.86 - index * 0.05)}
          cy={H * (0.66 + index * 0.08)}
          r={2 + index}
          fill="var(--scene-accent)"
          fillOpacity={0.35}
        />
      ))}
    </>
  );
}

function NocturneArt({ W, H, plan }: ArtProps) {
  const rand = sceneRandom(plan.seed);
  const stars = Array.from({ length: Math.round(26 * plan.density) }, (_, index) => {
    const x = W * (0.06 + rand() * 0.88);
    const y = H * (0.06 + rand() * 0.86);
    const r = 0.7 + rand() * 1.8;
    return <circle key={index} cx={x} cy={y} r={r} fill="var(--scene-accent)" fillOpacity={0.2 + rand() * 0.4} />;
  });
  const unit = Math.min(W, H);
  const ringX = W * (plan.mirror ? 0.22 : 0.8);
  return (
    <>
      <circle cx={ringX} cy={H * 0.18} r={unit * 0.24} fill="none" stroke="var(--scene-accent)" strokeWidth={0.9} opacity={0.2} />
      <circle cx={ringX} cy={H * 0.18} r={unit * 0.17} fill="none" stroke="var(--scene-line)" strokeWidth={0.7} opacity={0.5} />
      {[0, 1, 2].map((index) => (
        <line
          key={index}
          x1={W * 0.08}
          x2={W * 0.92}
          y1={H * (0.8 + index * 0.03)}
          y2={H * (0.8 + index * 0.03)}
          stroke="var(--scene-accent)"
          strokeWidth={0.7}
          opacity={0.22 - index * 0.05}
        />
      ))}
      {stars}
    </>
  );
}

function PressArt({ W, H }: ArtProps) {
  const unit = Math.min(W, H);
  const cx = W / 2;
  return (
    <>
      {[0.14, 0.17].map((y) => (
        <line
          key={y}
          x1={W * 0.3}
          x2={W * 0.7}
          y1={H * y}
          y2={H * y}
          stroke="var(--scene-accent)"
          strokeWidth={y === 0.14 ? 1.2 : 0.6}
          opacity={0.3}
        />
      ))}
      <g transform={`translate(${cx} ${H * 0.205})`} fill="none" stroke="var(--scene-accent)" strokeWidth={0.9} opacity={0.6}>
        {[0, 45, 90, 135].map((angle) => (
          <ellipse key={angle} rx={unit * 0.012} ry={unit * 0.006} transform={`rotate(${angle}) translate(${unit * 0.012} 0)`} />
        ))}
        <circle r={1.8} fill="var(--scene-accent)" />
      </g>
      {[0.78, 0.82, 0.86].map((x, index) => (
        <line
          key={x}
          x1={W * x}
          x2={W * x + W * 0.14}
          y1={H * 0.34}
          y2={H * 0.34}
          stroke="var(--scene-line)"
          strokeWidth={0.7}
          opacity={0.6 - index * 0.15}
        />
      ))}
      <line x1={W * 0.08} x2={W * 0.08} y1={H * 0.1} y2={H * 0.9} stroke="var(--scene-line)" strokeWidth={0.7} opacity={0.5} />
    </>
  );
}

function GridArt({ W, H, plan }: ArtProps) {
  const unit = Math.min(W, H);
  return (
    <>
      {Array.from({ length: 11 }, (_, index) => (
        <line
          key={`v${index}`}
          x1={W * (0.06 + index * 0.088)}
          x2={W * (0.06 + index * 0.088)}
          y1={H * 0.04}
          y2={H * 0.96}
          stroke="var(--scene-line)"
          strokeWidth={0.6}
          opacity={0.5}
        />
      ))}
      {Array.from({ length: 7 }, (_, index) => (
        <line
          key={`h${index}`}
          x1={W * 0.04}
          x2={W * 0.96}
          y1={H * (0.06 + index * 0.14)}
          y2={H * (0.06 + index * 0.14)}
          stroke="var(--scene-line)"
          strokeWidth={0.6}
          opacity={0.4}
        />
      ))}
      <text
        x={W * 0.94}
        y={H * 0.9}
        textAnchor="end"
        fontSize={unit * 0.46}
        fontFamily="'Cormorant Garamond', Georgia, serif"
        fill="var(--scene-accent)"
        fillOpacity={0.07}
      >
        {String((plan.seed % 9) + 1).padStart(2, '0')}
      </text>
    </>
  );
}

function RibbonArt({ W, H, plan }: ArtProps) {
  const angle = plan.mirror ? 12 : -12;
  return (
    <>
      <g transform={`rotate(${angle} ${W / 2} ${H / 2})`}>
        <rect x={-W * 0.2} y={H * 0.58} width={W * 1.4} height={H * 0.15} fill="var(--scene-accent)" fillOpacity={0.05} />
        <line x1={-W * 0.2} x2={W * 1.2} y1={H * 0.582} y2={H * 0.582} stroke="var(--scene-accent)" strokeWidth={0.9} opacity={0.3} />
        <line x1={-W * 0.2} x2={W * 1.2} y1={H * 0.728} y2={H * 0.728} stroke="var(--scene-accent)" strokeWidth={0.9} opacity={0.3} />
        <line
          x1={-W * 0.2}
          x2={W * 1.2}
          y1={H * 0.75}
          y2={H * 0.75}
          stroke="var(--scene-accent)"
          strokeWidth={1}
          strokeDasharray="2 9"
          opacity={0.35}
        />
      </g>
      <circle cx={W * 0.5} cy={H * 0.16} r={Math.min(W, H) * 0.09} fill="none" stroke="var(--scene-accent)" strokeWidth={0.9} opacity={0.24} />
    </>
  );
}

function MosaicArt({ W, H, plan }: ArtProps) {
  const shift = plan.mirror ? -1 : 1;
  return (
    <>
      <rect x={W * 0.06} y={H * 0.08} width={W * 0.3} height={H * 0.26} fill="var(--scene-accent)" fillOpacity={0.04} stroke="var(--scene-accent)" strokeWidth={0.9} strokeOpacity={0.25} />
      <rect x={W * (0.63 + shift * 0.01)} y={H * 0.6} width={W * 0.31} height={H * 0.3} fill="none" stroke="var(--scene-line)" strokeWidth={0.8} />
      <rect x={W * 0.7} y={H * 0.1} width={W * 0.22} height={H * 0.18} fill="none" stroke="var(--scene-accent)" strokeWidth={0.7} opacity={0.3} />
      <line x1={W * 0.4} x2={W * 0.62} y1={H * 0.5} y2={H * 0.5} stroke="var(--scene-accent)" strokeWidth={0.8} opacity={0.35} />
    </>
  );
}

function CardArt({ W, H, plan }: ArtProps) {
  const unit = Math.min(W, H);
  const w = unit * 0.62;
  const h = unit * 0.82;
  const x = (W - w) / 2;
  const y = (H - h) / 2;
  return (
    <>
      <g transform={`rotate(${plan.mirror ? 4 : -4} ${W / 2} ${H / 2})`}>
        <rect x={x} y={y} width={w} height={h} rx={unit * 0.02} fill="var(--scene-accent)" fillOpacity={0.028} stroke="var(--scene-accent)" strokeWidth={0.9} strokeOpacity={0.22} />
        <rect x={x + unit * 0.03} y={y + unit * 0.03} width={w - unit * 0.06} height={h - unit * 0.06} rx={unit * 0.014} fill="none" stroke="var(--scene-line)" strokeWidth={0.8} />
        <circle cx={x + w - unit * 0.05} cy={y + unit * 0.05} r={unit * 0.012} fill="none" stroke="var(--scene-accent)" strokeWidth={0.9} opacity={0.4} />
      </g>
    </>
  );
}

function TimelineArt({ W, H, plan }: ArtProps) {
  const x = W * (plan.mirror ? 0.87 : 0.13);
  return (
    <>
      <line x1={x} x2={x} y1={H * 0.1} y2={H * 0.92} stroke="var(--scene-accent)" strokeWidth={0.9} opacity={0.25} />
      {[0, 1, 2, 3, 4, 5].map((index) => (
        <g key={index}>
          <circle cx={x} cy={H * (0.14 + index * 0.14)} r={3} fill="var(--scene-paper)" stroke="var(--scene-accent)" strokeWidth={1} opacity={0.6} />
          <line
            x1={x + (plan.mirror ? -1 : 1) * 12}
            x2={x + (plan.mirror ? -1 : 1) * (W * 0.1)}
            y1={H * (0.14 + index * 0.14)}
            y2={H * (0.14 + index * 0.14)}
            stroke="var(--scene-line)"
            strokeWidth={0.7}
            opacity={0.6}
          />
        </g>
      ))}
    </>
  );
}

function IndexArt({ W, H }: ArtProps) {
  return (
    <>
      {Array.from({ length: 8 }, (_, index) => (
        <g key={index}>
          <line x1={W * 0.1} x2={W * 0.9} y1={H * (0.14 + index * 0.1)} y2={H * (0.14 + index * 0.1)} stroke="var(--scene-line)" strokeWidth={0.7} opacity={0.55} />
          <text x={W * 0.1} y={H * (0.14 + index * 0.1) - 8} fontSize={11} letterSpacing={2} fill="var(--scene-accent)" fillOpacity={0.4} fontFamily="'Jost', sans-serif">
            {String(index + 1).padStart(2, '0')}
          </text>
        </g>
      ))}
      <line x1={W * 0.1} x2={W * 0.1} y1={H * 0.08} y2={H * 0.96} stroke="var(--scene-accent)" strokeWidth={0.9} opacity={0.25} />
    </>
  );
}

function SpineArt({ W, H, plan }: ArtProps) {
  const x = plan.mirror ? W * 0.92 : W * 0.08;
  return (
    <>
      <rect x={plan.mirror ? W * 0.94 : 0} y={0} width={W * 0.06} height={H} fill="var(--scene-accent)" fillOpacity={0.04} />
      <line x1={x} x2={x} y1={H * 0.06} y2={H * 0.94} stroke="var(--scene-accent)" strokeWidth={0.8} opacity={0.3} />
      {[0, 1, 2].map((index) => (
        <rect
          key={index}
          x={x - 3}
          y={H * (0.42 + index * 0.07)}
          width={6}
          height={6}
          transform={`rotate(45 ${x} ${H * (0.42 + index * 0.07) + 3})`}
          fill="var(--scene-accent)"
          fillOpacity={0.4}
        />
      ))}
    </>
  );
}

function BandArt({ W, H, plan }: ArtProps) {
  const x = plan.mirror ? W * 0.66 : W * 0.34;
  const unit = Math.min(W, H);
  return (
    <>
      <line x1={x} x2={x} y1={0} y2={H} stroke="var(--scene-accent)" strokeWidth={0.9} opacity={0.25} />
      <circle cx={plan.mirror ? W * 0.24 : W * 0.76} cy={H * 0.24} r={unit * 0.26} fill="none" stroke="var(--scene-line)" strokeWidth={0.8} opacity={0.7} />
    </>
  );
}

function PhotoArt({ W, H }: ArtProps) {
  const inset = Math.min(W, H) * 0.045;
  const arm = Math.min(W, H) * 0.08;
  const corners: [number, number, number, number][] = [
    [inset, inset, 1, 1],
    [W - inset, inset, -1, 1],
    [inset, H - inset, 1, -1],
    [W - inset, H - inset, -1, -1],
  ];
  return (
    <>
      {corners.map(([x, y, sx, sy], index) => (
        <path
          key={index}
          d={`M ${x} ${y + arm * sy} L ${x} ${y} L ${x + arm * sx} ${y}`}
          fill="none"
          stroke="var(--scene-accent)"
          strokeWidth={1.2}
          opacity={0.35}
        />
      ))}
      <line x1={W * 0.12} x2={W * 0.88} y1={H * 0.86} y2={H * 0.86} stroke="var(--scene-line)" strokeWidth={0.8} opacity={0.6} />
    </>
  );
}

function MinimalArt({ W, H, plan }: ArtProps) {
  const unit = Math.min(W, H);
  const cx = W * (plan.mirror ? 0.22 : 0.78);
  return (
    <>
      <circle cx={cx} cy={H * 0.16} r={unit * 0.34} fill="none" stroke="var(--scene-line)" strokeWidth={0.8} opacity={0.85} />
      <circle cx={cx} cy={H * 0.16} r={unit * 0.22} fill="none" stroke="var(--scene-accent)" strokeWidth={0.8} opacity={0.2} />
      <circle cx={cx} cy={H * 0.16} r={2.6} fill="var(--scene-accent)" fillOpacity={0.45} />
    </>
  );
}

function TicketArt({ W, H, plan }: ArtProps) {
  const x = W * (plan.mirror ? 0.24 : 0.76);
  return (
    <>
      <line x1={W * 0.08} x2={W * 0.92} y1={H * 0.1} y2={H * 0.1} stroke="var(--scene-accent)" strokeWidth={1} opacity={0.3} />
      <line x1={x} x2={x} y1={H * 0.1} y2={H * 0.9} stroke="var(--scene-accent)" strokeWidth={1} strokeDasharray="3 10" opacity={0.35} />
      <circle cx={x} cy={H * 0.1} r={9} fill="var(--scene-paper)" stroke="var(--scene-accent)" strokeWidth={0.9} opacity={0.5} />
      <circle cx={x} cy={H * 0.9} r={9} fill="var(--scene-paper)" stroke="var(--scene-accent)" strokeWidth={0.9} opacity={0.5} />
      <line x1={W * 0.08} x2={W * 0.92} y1={H * 0.9} y2={H * 0.9} stroke="var(--scene-accent)" strokeWidth={1} opacity={0.3} />
      <line x1={W * 0.1} x2={W * 0.9} y1={H * 0.14} y2={H * 0.14} stroke="var(--scene-line)" strokeWidth={0.7} opacity={0.6} />
    </>
  );
}

function ColumnsArt({ W, H, plan }: ArtProps) {
  const unit = Math.min(W, H);
  return (
    <>
      <text
        x={W * (plan.mirror ? 0.84 : 0.16)}
        y={H * 0.42}
        textAnchor="middle"
        fontSize={unit * 0.22}
        letterSpacing={unit * 0.01}
        fontFamily="'Cormorant Garamond', Georgia, serif"
        fill="var(--scene-accent)"
        fillOpacity={0.055}
      >
        {plan.monogram}
      </text>
      <line x1={W * 0.08} x2={W * 0.08} y1={H * 0.06} y2={H * 0.94} stroke="var(--scene-accent)" strokeWidth={0.9} opacity={0.22} />
      <line x1={W * 0.92} x2={W * 0.92} y1={H * 0.06} y2={H * 0.94} stroke="var(--scene-accent)" strokeWidth={0.9} opacity={0.22} />
      {[0.1, 0.13].map((y, index) => (
        <line key={y} x1={W * 0.08} x2={W * (0.08 + (index === 0 ? 0.2 : 0.12))} y1={H * y} y2={H * y} stroke="var(--scene-line)" strokeWidth={0.7} opacity={0.7} />
      ))}
      <line x1={W * 0.5} x2={W * 0.5} y1={H * 0.06} y2={H * 0.94} stroke="var(--scene-line)" strokeWidth={0.6} opacity={0.35} />
    </>
  );
}

/** Botanical line art motif - subtle vines and floral elements */
function BotanicalArt({ W, H, plan }: ArtProps) {
  const unit = Math.min(W, H);
  const rand = sceneRandom(plan.seed);
  const isMirror = plan.mirror;
  return (
    <g>
      {/* Subtle diagonal vine from left side */}
      <path
        d="M120 450 C300 440 550 460 700 450"
        stroke="var(--scene-accent)"
        strokeWidth={unit * 0.02}
        strokeOpacity={0.35}
        fill="none"
      />
      {/* Leaf shapes along the vine */}
      {[0, 0.33, 0.66, 1].map((t, i) => {
        const x = W * (0.2 + t * 0.35);
        const y = H * (0.42 + rand() * 0.12);
        const size = unit * (0.025 + rand() * 0.015);
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            <ellipse rx={size} ry={size * 0.55} fill="var(--scene-accent)" fillOpacity={0.25} />
            <ellipse rx={size * 0.4} ry={size * 0.2} fill="var(--scene-accent)" fillOpacity={0.18} transform={`rotate(90)`} />
          </g>
        );
      })}
      {/* Small floral motif at right */}
      <g transform={`translate(${W * 0.82} ${H * 0.3}) rotate(${(isMirror ? -25 : 25) * rand()})`}>
        <path d="M0 0 C 5 -3 10 -3 15 0" stroke="var(--scene-accent)" strokeWidth={unit * 0.015} fill="none" strokeOpacity={0.3} />
        <circle cx={8} cy={-3} r={unit * 0.008} fill="var(--scene-accent)" fillOpacity={0.2} />
        <circle cx={14} cy={0} r={unit * 0.006} fill="var(--scene-accent)" fillOpacity={0.15} />
      </g>
      {/* Tiny accent at bottom-right */}
      <g transform={`translate(${W * 0.88} ${H * 0.78})`}>
        <circle r={unit * 0.006} fill="var(--scene-accent)" fillOpacity={0.2} />
        <circle r={unit * 0.004} fill="var(--scene-accent)" fillOpacity={0.1} transform={`rotate(45)`} />
      </g>
    </g>
  );
}

function SceneArt({ plan, tall }: { plan: BackdropPlan; tall: boolean }) {
  const W = tall ? 760 : 1440;
  const H = tall ? 1200 : 900;
  // The scene is never tilted or mirrored as a whole: a tilted frame or band
  // reads as a translucent diagonal block behind the page. Each motif places
  // itself from `plan.mirror` instead.
  const transform = 'translate(0 0)';
  const body = (() => {
    switch (plan.kind) {
      case 'frame':
        return <FrameArt W={W} H={H} />;
      case 'garden':
        return <GardenArt W={W} H={H} plan={plan} tall={tall} />;
      case 'botanical':
        return <BotanicalArt W={W} H={H} plan={plan} tall={tall} />;
      case 'nocturne':
        return <NocturneArt W={W} H={H} plan={plan} tall={tall} />;
      case 'press':
        return <PressArt W={W} H={H} plan={plan} tall={tall} />;
      case 'grid':
        return <GridArt W={W} H={H} plan={plan} tall={tall} />;
      case 'ribbon':
        return <RibbonArt W={W} H={H} plan={plan} tall={tall} />;
      case 'mosaic':
        return <MosaicArt W={W} H={H} plan={plan} tall={tall} />;
      case 'card':
        return <CardArt W={W} H={H} plan={plan} tall={tall} />;
      case 'timeline':
        return <TimelineArt W={W} H={H} plan={plan} tall={tall} />;
      case 'index':
        return <IndexArt W={W} H={H} plan={plan} tall={tall} />;
      case 'spine':
        return <SpineArt W={W} H={H} plan={plan} tall={tall} />;
      case 'band':
        return <BandArt W={W} H={H} plan={plan} tall={tall} />;
      case 'photo':
        return <PhotoArt W={W} H={H} plan={plan} tall={tall} />;
      case 'minimal':
        return <MinimalArt W={W} H={H} plan={plan} tall={tall} />;
      case 'ticket':
        return <TicketArt W={W} H={H} plan={plan} tall={tall} />;
      default:
        return <ColumnsArt W={W} H={H} plan={plan} tall={tall} />;
    }
  })();

  return (
    <svg
      className={`xp-scene__art ${tall ? 'xp-scene__art--tall' : 'xp-scene__art--wide'}`}
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <g transform={transform}>{body}</g>
    </svg>
  );
}

export function InvitationBackdrop({ plan }: { plan: BackdropPlan }) {
  const style = {
    '--scene-paper': plan.palette.paper,
    '--scene-ink': plan.palette.ink,
    '--scene-line': plan.palette.line,
    '--scene-accent': plan.palette.accent,
  } as CSSProperties;

  return (
    <div
      className="xp-scene"
      data-scene={plan.kind}
      data-tone={plan.tone}
      data-variant={plan.variant}
      data-pattern={plan.pattern}
      data-motif={plan.motifFamily}
      style={style}
      aria-hidden="true"
    >
      <div className="xp-scene__wash" data-wash={plan.wash} />
      <SceneArt plan={plan} tall={false} />
      <SceneArt plan={plan} tall />
      <svg
        className="xp-scene__botanical"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        focusable="false"
      >
        <Sprig x={-30} y={800} angle={-30} scale={1.05} />
        <Sprig x={1470} y={110} angle={210} scale={0.9} />
      </svg>
      <div className="xp-scene__grain" data-texture={plan.texture} />
      {plan.frame ? <div className="xp-scene__frame" /> : null}
    </div>
  );
}