import { useCallback, useEffect, useRef, useState } from 'react';
import { Icon } from '../Icon';
import '../../styles/experience.css';

interface GalleryImage {
  src: string;
  alt: string;
  caption?: string;
}

interface InteractiveGalleryProps {
  images: GalleryImage[];
  kicker?: string;
  title?: string;
}

export function InteractiveGallery({ images, kicker = 'Galereya', title = 'Bizning lahzalar' }: InteractiveGalleryProps) {
  const [index, setIndex] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [reduced, setReduced] = useState(false);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    const q = window.matchMedia('(prefers-reduced-motion: reduce)');
    const s = () => setReduced(q.matches);
    s();
    q.addEventListener('change', s);
    return () => q.removeEventListener('change', s);
  }, []);

  const go = useCallback(
    (next: number) => {
      if (images.length === 0) return;
      setIndex(((next % images.length) + images.length) % images.length);
    },
    [images.length],
  );

  const next = useCallback(() => go(index + 1), [go, index]);
  const prev = useCallback(() => go(index - 1), [go, index]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      next();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      prev();
    } else if (e.key === 'Escape' && expanded) {
      setExpanded(false);
    } else if (e.key === 'Enter' && document.activeElement === stageRef.current) {
      setExpanded((v) => !v);
    }
  };

  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const dx = (e.changedTouches[0]?.clientX ?? touchStartX.current) - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) < 48) return;
    if (dx < 0) next();
    else prev();
  };

  if (images.length === 0) return null;

  const current = images[index];

  return (
    <section className="xp-gallery" aria-label={title}>
      <div className="xp-gallery__inner">
        <div className="xp-gallery__head">
          <span className="xp-eyebrow">{kicker}</span>
          <h2 className="xp-gallery__title">{title}</h2>
        </div>

        <div
          ref={stageRef}
          className={`xp-gallery__stage${expanded ? ' is-expanded' : ''}${reduced ? ' is-reduced' : ''}`}
          tabIndex={0}
          role="region"
          aria-roledescription="carousel"
          aria-label={`${index + 1} / ${images.length}: ${current.alt}`}
          onKeyDown={onKeyDown}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          <img
            key={current.src}
            src={current.src}
            alt={current.alt}
            className="xp-gallery__img"
            loading={index === 0 ? 'eager' : 'lazy'}
            draggable={false}
          />
          {current.caption ? <p className="xp-gallery__caption">{current.caption}</p> : null}

          <button
            type="button"
            className="xp-gallery__nav xp-gallery__nav--prev"
            onClick={prev}
            aria-label="Oldingi surat"
          >
            <Icon name="chevron-left" size={18} />
          </button>
          <button
            type="button"
            className="xp-gallery__nav xp-gallery__nav--next"
            onClick={next}
            aria-label="Keyingi surat"
          >
            <Icon name="chevron-right" size={18} />
          </button>

          <button
            type="button"
            className="xp-gallery__expand"
            onClick={() => setExpanded((v) => !v)}
            aria-pressed={expanded}
            aria-label={expanded ? 'Kichraytirish' : 'Katta ko‘rish'}
          >
            <Icon name={expanded ? 'close' : 'expand'} size={16} />
          </button>

          <span className="xp-gallery__counter" aria-hidden="true">
            {index + 1} / {images.length}
          </span>
        </div>

        <div className="xp-gallery__thumbs" role="tablist" aria-label="Suratlar">
          {images.map((img, i) => (
            <button
              key={img.src}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Surat ${i + 1}: ${img.alt}`}
              className={`xp-gallery__thumb${i === index ? ' is-active' : ''}`}
              onClick={() => go(i)}
            >
              <img src={img.src} alt="" loading="lazy" draggable={false} />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
