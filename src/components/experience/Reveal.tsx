import { useEffect, useRef, useState, type ReactNode } from 'react';

interface RevealProps {
  children: ReactNode;
  /** Stagger in milliseconds, for a page that unfolds rather than pops. */
  delay?: number;
  className?: string;
}

/**
 * Scroll-triggered entrance. The element is visible without JavaScript (the
 * class is only added after mount), and reduced-motion guests get the final
 * state immediately through CSS.
 */
export function Reveal({ children, delay = 0, className }: RevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (typeof IntersectionObserver === 'undefined') {
      setShown(true);
      return;
    }

    const revealIfNear = () => {
      const rect = node.getBoundingClientRect();
      if (rect.top < window.innerHeight * 1.35 && rect.bottom > -200) {
        setShown(true);
        return true;
      }
      return false;
    };

    if (revealIfNear()) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShown(true);
          observer.disconnect();
        }
      },
      { rootMargin: '200px 0px', threshold: 0 },
    );
    observer.observe(node);

    // Fallback: never leave invitation content stuck invisible on nested scrollers
    // or after instant programmatic scrolling.
    const onScroll = () => {
      if (revealIfNear()) {
        observer.disconnect();
        window.removeEventListener('scroll', onScroll);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true, capture: true });
    const safety = window.setTimeout(() => setShown(true), 450);

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll, true);
      window.clearTimeout(safety);
    };
  }, []);

  return (
    <div
      ref={ref}
      className={`xp-reveal${shown ? ' is-in' : ''}${className ? ` ${className}` : ''}`}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </div>
  );
}
