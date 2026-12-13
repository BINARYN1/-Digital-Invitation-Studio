import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';

interface ScaledFrameProps {
  children: ReactNode;
  baseWidth?: number;
  baseHeight?: number;
  className?: string;
  style?: CSSProperties;
  /** Maximum rendered width; the frame never grows past the base width. */
  maxWidth?: number;
}

/**
 * Renders a fixed-size design canvas and scales it to the available width.
 * Using one canonical canvas size keeps the editor preview, the public page and
 * the 3D texture perfectly consistent.
 */
export function ScaledFrame({
  children,
  baseWidth = 820,
  baseHeight = 1180,
  className,
  style,
  maxWidth = 820,
}: ScaledFrameProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.5);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const measure = () => {
      const width = Math.min(element.clientWidth || baseWidth, maxWidth);
      setScale(width / baseWidth);
    };
    measure();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', measure);
      return () => window.removeEventListener('resize', measure);
    }
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [baseWidth, maxWidth]);

  return (
    <div
      ref={ref}
      className={className}
      style={{
        // The frame itself is capped, not just the drawing, so no empty strip
        // is left beside a narrow canvas.
        width: `min(100%, ${maxWidth}px)`,
        height: baseHeight * scale,
        overflow: 'hidden',
        margin: '0 auto',
        ...style,
      }}
    >
      <div
        style={{
          width: baseWidth,
          height: baseHeight,
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
        }}
      >
        {children}
      </div>
    </div>
  );
}
