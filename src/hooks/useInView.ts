import { useEffect, useRef, useState } from 'react';

/**
 * Reports whether the element is inside the viewport and the tab is visible.
 * 3D canvases use it to switch the render loop off instead of burning frames
 * for a scene the guest cannot see (battery drain on phones).
 */
export function useInView<T extends Element>(rootMargin = '160px') {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(true);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [rootMargin]);

  useEffect(() => {
    const handler = () => setVisible(document.visibilityState !== 'hidden');
    handler();
    document.addEventListener('visibilitychange', handler);
    return () => document.removeEventListener('visibilitychange', handler);
  }, []);

  return { ref, active: inView && visible };
}
