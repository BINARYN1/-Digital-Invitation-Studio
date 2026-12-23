import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Icon } from '../Icon';
import { AppError, reportError } from '../../lib/errors';
import { useLanguage } from '../../lib/i18n';
import '../../styles/cinematic.css';
import '../../styles/immersive.css';

interface ScrollScrubVideoProps {
  /** Desktop (landscape) and mobile (portrait) renditions. */
  desktop: string;
  mobile?: string;
  /** Optional smaller WebM desktop rendition; MP4 stays as the fallback. */
  webm?: string;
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
  webm,
  poster,
  kicker,
  title,
  endHint = 'Pastga suring — taklifnoma ochiladi',
  durationSeconds = 12,
  layout = 'full',
  copy,
}: ScrollScrubVideoProps) {
  const { tr } = useLanguage();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const frameRef = useRef<number | null>(null);
  const progressRef = useRef(0);
  const seekingRef = useRef(false);

  const [source, setSource] = useState(desktop);
  // Lazy initialiser probes once before the first video request, so a capable
  // desktop browser never downloads the larger MP4 first.
  const [webmSupported] = useState(() => {
    if (!webm || typeof document === 'undefined') return false;
    try {
      return Boolean(document.createElement('video').canPlayType('video/webm'));
    } catch {
      return false;
    }
  });
  // Read the setting before the first render so the <video> never mounts and
  // starts a network request while reduced motion is active.
  const [reduced, setReduced] = useState(() =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const [limited, setLimited] = useState(false);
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

  // A phone on a slow or metered link should not fetch a film it cannot scrub
  // smoothly. The poster stays; the copy is complete without the film.
  useEffect(() => {
    const connection = (
      navigator as unknown as {
        connection?: { saveData?: boolean; effectiveType?: string; addEventListener?: (t: string, f: () => void) => void; removeEventListener?: (t: string, f: () => void) => void };
      }
    ).connection;
    if (!connection) return;
    const sync = () =>
      setLimited(
        Boolean(connection.saveData) || /^(slow-2g|2g|3g)$/i.test(connection.effectiveType ?? ''),
      );
    sync();
    connection.addEventListener?.('change', sync);
    return () => connection.removeEventListener?.('change', sync);
  }, []);

  const useWebm = Boolean(webm && source === desktop && webmSupported);

  // A new rendition starts on a dark frame; hold the poster until its first
  // frame is decoded.
  useEffect(() => {
    setReady(false);
  }, [source, useWebm]);

  useEffect(() => {
    const container = containerRef.current;
    const video = videoRef.current;
    if (!container || !video || reduced || limited) return;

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

    /**
     * Single source of truth for progress: where the section sits on screen.
     * The seek runs on every frame, but React re-renders only when the visible
     * value moves by 1% — the bar and the end hint are the only consumers.
     */
    let committed = progressRef.current;
    const measure = () => {
      const rect = container.getBoundingClientRect();
      const scrollable = rect.height - window.innerHeight;
      const travelled = -rect.top;
      const next = scrollable > 0 ? Math.min(1, Math.max(0, travelled / scrollable)) : 0;
      if (Math.abs(next - progressRef.current) < 0.0005) return;
      progressRef.current = next;
      if (
        Math.abs(next - committed) >= 0.01 ||
        (next > 0.985) !== (committed > 0.985)
      ) {
        committed = next;
        setProgress(next);
      }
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
  }, [reduced, limited, source, useWebm]);

  const handleMeta = () => {
    // Metadata alone has no decoded frame; showing the film then flashes black.
    // Pause here and wait for `loadeddata` before revealing it.
    videoRef.current?.pause();
  };

  const handleFrame = () => {
    setReady(true);
    videoRef.current?.pause();
  };

  const showVideo = !reduced && !failed && !limited;

  return (
    <section
      className={`cine${layout === 'split' ? ' cine--split' : ''}`}
      ref={containerRef}
      aria-label={tr('scrubAria')}
      data-ready={ready ? 'yes' : 'no'}
    >
      <div className="cine__stage">
        <div className="cine__media">
          <img
            className={`cine__poster${showVideo && ready ? ' is-hidden' : ''}`}
            src={poster}
            alt=""
            decoding="async"
            loading="eager"
            draggable={false}
          />
          {showVideo ? (
            <video
              key={`${source}:${useWebm ? 'webm' : 'mp4'}`}
              ref={videoRef}
              className={`cine__video${ready ? ' is-ready' : ''}`}
              poster={poster}
              muted
              playsInline
              preload="metadata"
              disablePictureInPicture
              onLoadedMetadata={handleMeta}
              onLoadedData={handleFrame}
              onCanPlay={handleFrame}
              onError={() => {
                reportError(
                  new AppError('media', undefined, {
                    userMessage: 'Video yuklanmadi.',
                    technical: 'Scroll scrub video failed to load',
                    retryable: false,
                  }),
                  { area: 'video', action: 'scroll-scrub' },
                );
                setFailed(true);
                setReady(false);
              }}
              aria-hidden="true"
            >
              {useWebm && webm ? <source src={webm} type="video/webm" /> : null}
              <source src={source} type={source.endsWith('.webm') ? 'video/webm' : 'video/mp4'} />
            </video>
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
            <span className="cine__badge">{tr('scrubBadgeReduced')}</span>
          ) : failed ? (
            <span className="cine__badge">{tr('scrubBadgeError')}</span>
          ) : limited ? (
            <span className="cine__badge">{tr('scrubBadgeSaveData')}</span>
          ) : null}
        </div>

        {copy ?? (
          <div className="cine__copy">
            <span className="cine__kicker">{kicker}</span>
            <h1 className="cine__title">{title}</h1>
            <span className="cine__rule" aria-hidden="true" />
            <span className={`cine__hint${progress > 0.985 ? ' is-end' : ''}`}>
              <Icon name="arrow-down" size={13} />
              {progress > 0.985 ? endHint : tr('scrubScrollStart')}
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
