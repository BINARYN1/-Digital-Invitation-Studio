import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ElementType,
  type ReactNode,
} from 'react';

type RevealVariant = 'up' | 'fade' | 'scale' | 'left' | 'right';

interface MotionRevealProps {
  children: ReactNode;
  /** Milliseconds; stagger siblings by 60–90ms each. */
  delay?: number;
  variant?: RevealVariant;
  className?: string;
  as?: ElementType;
  /** Fraction of the element that must be visible before it plays. */
  threshold?: number;
}

/**
 * One-shot scroll entrance. The final state is applied without JavaScript and
 * for `prefers-reduced-motion`, so the page never depends on animation to be
 * readable. Only `opacity`, `transform` and `filter` animate, which keeps the
 * cost predictable on long catalogue pages.
 */
export function MotionReveal({
  children,
  delay = 0,
  variant = 'up',
  className,
  as,
  threshold = 0.08,
}: MotionRevealProps) {
  const Tag: ElementType = (as ?? 'div') as ElementType;
  const ref = useRef<HTMLElement | null>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setShown(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShown(true);
          observer.disconnect();
        }
      },
      { threshold, rootMargin: '0px 0px -4% 0px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [threshold]);

  return (
    <Tag
      ref={ref}
      className={`rv rv--${variant}${shown ? ' is-in' : ''}${className ? ` ${className}` : ''}`}
      style={delay ? ({ '--rv-delay': `${delay}ms` } as CSSProperties) : undefined}
    >
      {children}
    </Tag>
  );
}

interface CountUpProps {
  value: number;
  /** Optional non-numeric label rendered instead of the number, e.g. "3D". */
  literal?: string;
  duration?: number;
  suffix?: string;
  prefix?: string;
}

/** Small odometer used for the hero facts; the real number is in the DOM from the start. */
export function CountUp({ value, literal, duration = 1100, suffix = '', prefix = '' }: CountUpProps) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const [display, setDisplay] = useState(literal ?? `${prefix}${value}${suffix}`);

  useEffect(() => {
    if (literal) return;
    const node = ref.current;
    if (!node) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(`${prefix}${value}${suffix}`);
      return;
    }

    let frame = 0;
    let started = false;
    let startTime = 0;
    const tick = (now: number) => {
      if (!startTime) startTime = now;
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(`${prefix}${Math.round(value * eased)}${suffix}`);
      if (progress < 1) frame = window.requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting) || started) return;
        started = true;
        frame = window.requestAnimationFrame(tick);
        observer.disconnect();
      },
      { threshold: 0.4 },
    );
    observer.observe(node);

    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(frame);
    };
  }, [value, literal, duration, suffix, prefix]);

  return (
    <span ref={ref} className="countup">
      {display}
    </span>
  );
}

/**
 * Pointer parallax for decorative collages. Values arrive as two CSS custom
 * properties, so the paint stays on the compositor and React never re-renders
 * on mousemove. Disabled for touch pointers and reduced motion.
 */
export function usePointerParallax<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (window.matchMedia('(hover: none)').matches) return;

    let frame: number | null = null;
    let nextX = 0;
    let nextY = 0;

    const apply = () => {
      frame = null;
      node.style.setProperty('--px', nextX.toFixed(3));
      node.style.setProperty('--py', nextY.toFixed(3));
    };

    const onMove = (event: PointerEvent) => {
      const rect = node.getBoundingClientRect();
      nextX = (event.clientX - rect.left) / rect.width - 0.5;
      nextY = (event.clientY - rect.top) / rect.height - 0.5;
      if (frame === null) frame = window.requestAnimationFrame(apply);
    };

    const reset = () => {
      nextX = 0;
      nextY = 0;
      if (frame === null) frame = window.requestAnimationFrame(apply);
    };

    node.addEventListener('pointermove', onMove);
    node.addEventListener('pointerleave', reset);
    return () => {
      node.removeEventListener('pointermove', onMove);
      node.removeEventListener('pointerleave', reset);
      if (frame !== null) window.cancelAnimationFrame(frame);
    };
  }, []);

  return ref;
}
