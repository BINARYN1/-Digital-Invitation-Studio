import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Icon } from '../Icon';
import '../../styles/cinematic.css';
import '../../styles/immersive.css';

interface ScrollScrubVideoProps {
  /** Desktop (landscape) and mobile (portrait) renditions. */
  desktop: string;
  mobile?: string;
  poster: string;
  kicker: string;
  title: string;
  /** Shown once the last frame is reached. */
  endHint?: string;
  /**
   * Fallback length in seconds. WebM files written by MediaRecorder carry no
   * duration in their metadata, so `video.duration` is Infinity and cannot be
   * used for progress mapping; this value is the authored length instead.
   */
  durationSeconds?: number;
  /**
   * `split` puts the copy beside the portrait film on wide screens instead of
   * over it. Phones keep the full-bleed overlay in both modes.
   */
  layout?: 'full' | 'split';
  /** Replaces the default copy block (names, date, venue). */
  copy?: ReactNode;
}

/**
 * Scroll-controlled video, not autoplay.
 *
 * The section is 3 viewports tall. The video is pinned (sticky) in a 100svh
 * stage and its `currentTime` follows the scroll progress: scrolling down walks
 * the film forward, scrolling up walks it back, stopping holds the exact frame.
 * The element is never played, so nothing runs on its own.
 *
 * Performance rules followed here:
 *   • one rAF loop, cancelled when the section is off-screen or settled;
 *   • seek throttling (only when the delta exceeds one frame);
 *   • `currentTime` seeks only (not `fastSeek`), `preload="metadata"` until in view;
 *   • mobile uses a separate portrait rendition, chosen once;
 *   • reduced motion shows the poster and the copy, no video at all;
 *   • a load error or a missing file keeps the poster — never a black box.
 */
export function ScrollScrubVideo({
  desktop,
  mobile,
  poster,
  kicker,
  title,
  endHint = 'Pastga suring — taklifnoma ochiladi',
  durationSeconds = 12,
  layout = 'full',
  copy,
}: ScrollScrubVideoProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const frameRef = useRef<number | null>(null);
  const progressRef = useRef(0);
  const seekingRef = useRef(false);

  const [source, setSource] = useState(desktop);
  const [reduced, setReduced] = useState(false);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const query = window.matchMedia('(max-width: 720px)');
    const sync = () => setSource(query.matches && mobile ? mobile : desktop);
    sync();
    query.addEventListener('change', sync);
    // Some browsers do not fire `change` for a resized viewport, so re-check.
    window.addEventListener('resize', sync);
    return () => {
      query.removeEventListener('change', sync);
      window.removeEventListener('resize', sync);
    };
  }, [desktop, mobile]);

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(motion.matches);
    sync();
    motion.addEventListener('change', sync);
    return () => motion.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    const video = videoRef.current;
    if (!container || !video || reduced) return;

    const apply = () => {
      frameRef.current = null;
      const duration = Number.isFinite(video.duration) && video.duration > 0
        ? video.duration
        : durationSeconds;
      if (duration <= 0) return;
      const target = Math.min(duration - 0.05, progressRef.current * duration);
      if (Math.abs(video.currentTime - target) < 1 / 32) return;
      if (seekingRef.current) return;
      seekingRef.current = true;
      // A seek that never reports `seeked` must not freeze every later update.
      window.setTimeout(() => {
        seekingRef.current = false;
      }, 260);
      try {
        // `currentTime` is used rather than `fastSeek`: on a WebM without
        // duration metadata `fastSeek` exists but can silently do nothing.
        video.currentTime = target;
      } catch {
        /* a seek can fail while the file is still loading; the next tick retries */
      }
    };

    const schedule = () => {
      if (frameRef.current !== null) return;
      // rAF is paused in background tabs; the scroll must still seek there.
      if (document.hidden) {
        apply();
        return;
      }
      frameRef.current = window.requestAnimationFrame(apply);
    };

    /** Single source of truth for progress: where the section sits on screen. */
    const measure = () => {
      const rect = container.getBoundingClientRect();
      const scrollable = rect.height - window.innerHeight;
      const travelled = -rect.top;
      const next = scrollable > 0 ? Math.min(1, Math.max(0, travelled / scrollable)) : 0;
      if (Math.abs(next - progressRef.current) < 0.0005) return;
      progressRef.current = next;
      setProgress(next);
      schedule();
    };

    const onSeeked = () => {
      seekingRef.current = false;
    };
    video.addEventListener('seeked', onSeeked);

    // The observer only decides when to fetch the rest of the file; scrubbing
    // itself is driven by scroll and must not depend on its callback timing.
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && video.preload !== 'auto') video.preload = 'auto';
      },
      { rootMargin: '20% 0px' },
    );
    observer.observe(container);

    const onScroll = () => {
      measure();
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('scroll', onScroll, { passive: true, capture: true });
    window.addEventListener('resize', measure);
    measure();

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('scroll', onScroll, { capture: true } as EventListenerOptions);
      window.removeEventListener('resize', measure);
      video.removeEventListener('seeked', onSeeked);
      if (frameRef.current !== null) window.cancelAnimationFrame(frameRef.current);
    };
  }, [reduced, source]);

  const handleMeta = () => {
    setReady(true);
    const video = videoRef.current;
    if (video) video.pause();
  };

  const showVideo = !reduced && !failed;

  return (
    <section
      className={`cine${layout === 'split' ? ' cine--split' : ''}`}
      ref={containerRef}
      aria-label="Cinematic kirish"
      data-ready={ready ? 'yes' : 'no'}
    >
      <div className="cine__stage">
        <div className="cine__media">
          <img
            className={`cine__poster${showVideo && ready ? ' is-hidden' : ''}`}
            src={poster}
            alt=""
            decoding="async"
            draggable={false}
          />
          {showVideo ? (
            <video
              ref={videoRef}
              className={`cine__video${ready ? ' is-ready' : ''}`}
              src={source}
              poster={poster}
              muted
              playsInline
              preload="metadata"
              disablePictureInPicture
              onLoadedMetadata={handleMeta}
              onCanPlay={handleMeta}
              onError={() => setFailed(true)}
              aria-hidden="true"
            />
          ) : null}

          <div className="cine__veil" aria-hidden="true" />

          {/* Decorative floral corners: an independent layer over the film, so
              the video itself is never altered. */}
          <div className="cine__ornaments" aria-hidden="true">
            <svg className="cine__ornament cine__ornament--tl" viewBox="0 0 160 160">
              <path d="M2 158C2 96 44 54 106 54c26 0 44 8 52 12" fill="none" stroke="currentColor" strokeWidth="1" />
              <path d="M22 150c10-36 30-58 62-66" fill="none" stroke="currentColor" strokeWidth=".8" opacity=".6" />
              <circle cx="104" cy="34" r="5" fill="none" stroke="currentColor" strokeWidth=".9" />
              <circle cx="126" cy="46" r="3.4" fill="none" stroke="currentColor" strokeWidth=".9" />
            </svg>
            <svg className="cine__ornament cine__ornament--br" viewBox="0 0 160 160">
              <path d="M158 2c0 62-42 104-104 104-26 0-44-8-52-12" fill="none" stroke="currentColor" strokeWidth="1" />
              <path d="M138 10c-10 36-30 58-62 66" fill="none" stroke="currentColor" strokeWidth=".8" opacity=".6" />
              <circle cx="56" cy="126" r="4.4" fill="none" stroke="currentColor" strokeWidth=".9" />
            </svg>
          </div>

          <div className="cine__progress" aria-hidden="true">
            <span style={{ transform: `scaleX(${Math.max(0.02, progress)})` }} />
          </div>

          {reduced ? (
            <span className="cine__badge">Harakat kamaytirilgan · surat</span>
          ) : failed ? (
            <span className="cine__badge">Video yuklanmadi · surat</span>
          ) : null}
        </div>

        {copy ?? (
          <div className="cine__copy">
            <span className="cine__kicker">{kicker}</span>
            <h1 className="cine__title">{title}</h1>
            <span className="cine__rule" aria-hidden="true" />
            <span className={`cine__hint${progress > 0.985 ? ' is-end' : ''}`}>
              <Icon name="arrow-down" size={13} />
              {progress > 0.985 ? endHint : 'Suring — film boshlanadi'}
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
