import { useMemo } from 'react';
import type { DailyPoint } from '../../lib/admin';

interface AdminChartProps {
  points: DailyPoint[];
  height?: number;
}

/**
 * A small, honest chart: one thin area for views, one stem per RSVP. The scale
 * comes from the data in the range, so a flat empty week looks flat instead of
 * being stretched into a decorative shape.
 */
export function AdminChart({ points, height = 160 }: AdminChartProps) {
  const view = useMemo(() => {
    const width = 600;
    const top = 12;
    const bottom = height - 24;
    const max = Math.max(1, ...points.map((point) => Math.max(point.views, point.rsvps)));
    const step = points.length > 1 ? width / (points.length - 1) : width;
    const x = (index: number) => index * step;
    const y = (value: number) => bottom - (value / max) * (bottom - top);

    const line = points
      .map((point, index) => `${index === 0 ? 'M' : 'L'}${x(index).toFixed(1)} ${y(point.views).toFixed(1)}`)
      .join(' ');
    const area = points.length
      ? `${line} L${x(points.length - 1).toFixed(1)} ${bottom} L0 ${bottom} Z`
      : '';

    const labels = points
      .map((point, index) => ({ index, day: point.day }))
      .filter(({ index }) => points.length <= 14 || index % Math.ceil(points.length / 8) === 0);

    return { width, top, bottom, step, x, y, line, area, labels, max };
  }, [points, height]);

  if (points.length === 0) {
    return <p className="small">Bu davrda ma’lumot yo‘q.</p>;
  }

  return (
    <div className="adm-chart" style={{ height }}>
      <svg viewBox={`0 0 ${view.width} ${height}`} preserveAspectRatio="none" role="img" aria-label="Kunlik ko‘rishlar va RSVP">
        {[0.25, 0.5, 0.75].map((ratio) => (
          <line
            key={ratio}
            x1={0}
            x2={view.width}
            y1={view.bottom - ratio * (view.bottom - view.top)}
            y2={view.bottom - ratio * (view.bottom - view.top)}
            className="adm-chart__grid"
          />
        ))}
        <path d={view.area} className="adm-chart__area" />
        <path d={view.line} className="adm-chart__line" fill="none" />
        {points.map((point, index) =>
          point.rsvps > 0 ? (
            <g key={point.day}>
              <line
                x1={view.x(index)}
                x2={view.x(index)}
                y1={view.bottom}
                y2={view.y(point.rsvps)}
                className="adm-chart__stem"
              />
              <circle cx={view.x(index)} cy={view.y(point.rsvps)} r={2.4} className="adm-chart__dot" />
            </g>
          ) : null,
        )}
      </svg>
      <div className="adm-chart__axis">
        {view.labels.map(({ index, day }) => (
          <span key={day} style={{ left: `${(view.x(index) / view.width) * 100}%` }}>
            {day.slice(8)}.{day.slice(5, 7)}
          </span>
        ))}
      </div>
    </div>
  );
}
