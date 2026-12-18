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
  const expandRef = useRef<HTMLButtonElement | null>(null);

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

  useEffect(() => {
    if (!expanded) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setExpanded(false);
        expandRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [expanded]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      next();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      prev();
    }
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
          className={`xp-gallery__stage${expanded ? ' is-expanded' : ''}${reduced ? ' is-reduced' : ''}`}
          tabIndex={0}
          role="region"
          aria-roledescription="carousel"
          aria-label={`${index + 1} / ${images.length}: ${current.alt}`}
          onKeyDown={onKeyDown}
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
            ref={expandRef}
            type="button"
            className="xp-gallery__expand"
            onClick={() => setExpanded((v) => !v)}
            aria-pressed={expanded}
            aria-expanded={expanded}
            aria-label={expanded ? 'Kichraytirish' : 'Katta ko‘rish'}
          >
            <Icon name={expanded ? 'close' : 'expand'} size={16} />
          </button>

          <span className="xp-gallery__counter" aria-hidden="true">
            {index + 1} / {images.length}
          </span>
        </div>

        <p className="visually-hidden" aria-live="polite">
          {index + 1} / {images.length}: {current.alt}
        </p>

        <div className="xp-gallery__thumbs" role="group" aria-label="Suratlar">
          {images.map((img, i) => (
            <button
              key={img.src}
              type="button"
              aria-current={i === index ? 'true' : undefined}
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
