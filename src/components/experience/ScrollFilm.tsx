import { useCallback, useEffect, useRef, useState } from 'react';
import { Icon } from '../Icon';
import { AppError, reportError } from '../../lib/errors';
import { useLanguage } from '../../lib/i18n';
import '../../styles/film.css';

interface ScrollFilmProps {
  src: string;
  poster: string;
  caption?: string;
}

type NavigatorWithHints = Navigator & {
  connection?: {
    saveData?: boolean;
    effectiveType?: string;
    addEventListener?: (type: string, listener: () => void) => void;
    removeEventListener?: (type: string, listener: () => void) => void;
  };
};

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function isLimitedConnection(): boolean {
  if (typeof navigator === 'undefined') return false;
  const connection = (navigator as NavigatorWithHints).connection;
  return (
    Boolean(connection?.saveData) || /^slow-2g$|^2g$/i.test(connection?.effectiveType ?? '')
  );
}

/**
 * A film that belongs to the scroll.
 *
 *   • in view  → plays (muted, inline — no autoplay permission needed)
 *   • scrolling → plays; after the page stops for ~900 ms it pauses
 *   • out of view or tab hidden → pauses on the frame it left
 *   • reduced motion or save-data → poster only, with an explicit play button
 *   • load error or missing file → poster only, never a black rectangle
 *
 * Every state is real: the button below reflects the element's own `paused`
 * value, so the label can never claim playback that is not happening.
 */
export function ScrollFilm({ src, poster, caption }: ScrollFilmProps) {
  const { tr } = useLanguage();
  const titleFallback = caption || 'Tadbir videosi';
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const idleTimer = useRef<number | null>(null);
  const inView = useRef(false);
  const hasSource = Boolean(src && src.trim());
  const [reduced, setReduced] = useState(prefersReducedMotion);
  const [limited, setLimited] = useState(isLimitedConnection);
  const [failed, setFailed] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      setReduced(query.matches);
      if (query.matches) {
        videoRef.current?.pause();
        setPlaying(false);
      }
    };
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    const connection = (navigator as NavigatorWithHints).connection;
    if (!connection) return;
    const sync = () => {
      const next = isLimitedConnection();
      setLimited(next);
      if (next) {
        videoRef.current?.pause();
        setPlaying(false);
      }
    };
    connection.addEventListener?.('change', sync);
    return () => connection.removeEventListener?.('change', sync);
  }, []);

  // A new source gets a fresh load attempt and starts from a clean state.
  useEffect(() => {
    videoRef.current?.pause();
    setFailed(false);
    setPlaying(false);
    setUserPaused(false);
  }, [src]);

  const pause = useCallback(() => {
    const video = videoRef.current;
    if (video && !video.paused) video.pause();
    setPlaying(false);
  }, []);

  const startPlayback = useCallback(() => {
    const video = videoRef.current;
    if (!video || failed || reduced || limited || !hasSource) return;
    if (!video.paused) return;
    if (video.readyState < 2) return;
    void video
      .play()
      .then(() => {
        // A pause/scroll-out may have happened while play() was pending.
        if (videoRef.current === video && !video.paused) setPlaying(true);
      })
      .catch((error: unknown) => {
        if (videoRef.current !== video) return;
        // Autoplay blocking and a pause during start are normal browser
        // behaviour; other failures are logged.
        if (
          error instanceof DOMException &&
          (error.name === 'NotAllowedError' || error.name === 'AbortError')
        ) {
          setPlaying(false);
          return;
        }
        reportError(error, { area: 'video', action: 'scroll-film-play' });
        setPlaying(false);
      });
  }, [failed, hasSource, limited, reduced]);

  const play = useCallback(() => {
    if (userPaused) return;
    startPlayback();
  }, [startPlayback, userPaused]);

  const posterOnly = failed || reduced || limited || !hasSource;

  useEffect(() => {
    if (!posterOnly) return;
    inView.current = false;
    pause();
  }, [pause, posterOnly]);

  useEffect(() => {
    const element = wrapRef.current;
    if (!element || posterOnly) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        inView.current = entry.isIntersecting && entry.intersectionRatio >= 0.4;
        if (inView.current) play();
        else pause();
      },
      { threshold: [0, 0.4, 0.75] },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [play, pause, posterOnly]);

  useEffect(() => {
    if (posterOnly) return;
    const onScroll = () => {
      if (!inView.current) return;
      play();
      if (idleTimer.current !== null) window.clearTimeout(idleTimer.current);
      idleTimer.current = window.setTimeout(() => {
        idleTimer.current = null;
        pause();
      }, 900);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (idleTimer.current !== null) {
        window.clearTimeout(idleTimer.current);
        idleTimer.current = null;
      }
    };
  }, [play, pause, posterOnly]);

  useEffect(() => {
    if (posterOnly) return;
    const onHidden = () => {
      if (document.hidden) {
        pause();
        if (idleTimer.current !== null) {
          window.clearTimeout(idleTimer.current);
          idleTimer.current = null;
        }
      } else if (inView.current) {
        play();
      }
    };
    document.addEventListener('visibilitychange', onHidden);
    return () => document.removeEventListener('visibilitychange', onHidden);
  }, [play, pause, posterOnly]);

  const toggle = () => {
    if (playing) {
      setUserPaused(true);
      pause();
      return;
    }
    setUserPaused(false);
    startPlayback();
  };

  const badge = !hasSource
    ? tr('filmMissing')
    : reduced
      ? tr('filmReduced')
      : limited
        ? tr('filmSaveData')
        : failed
          ? tr('filmError')
          : tr('filmTag');

  return (
    <section className="xp-film" aria-label="Tadbir videosi">
      <div className="xp-film__inner">
        <div className="xp-film__frame" ref={wrapRef}>
          {posterOnly ? (
            <img className="xp-film__poster" src={poster} alt={caption || titleFallback} />
          ) : (
            <video
              ref={videoRef}
              className="xp-film__video"
              src={src}
              poster={poster}
              muted
              loop
              playsInline
              preload="metadata"
              aria-hidden="true"
              tabIndex={-1}
              onPlay={() => setPlaying(true)}
              onPlaying={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
              onError={() => {
                reportError(
                  new AppError('media', undefined, {
                    userMessage: 'Video yuklanmadi.',
                    technical: 'Scroll film video failed to load',
                    retryable: false,
                  }),
                  { area: 'video', action: 'scroll-film' },
                );
                setPlaying(false);
                setFailed(true);
              }}
              onLoadedData={() => {
                if (inView.current) play();
              }}
              onCanPlay={() => {
                if (inView.current) play();
              }}
            />
          )}

          {posterOnly ? null : (
            <button
              type="button"
              className="xp-film__control"
              onClick={toggle}
              aria-label={tr(playing ? 'filmStopAria' : 'filmPlayAria')}
              aria-pressed={playing}
            >
              <Icon name={playing ? 'pause' : 'play'} size={15} />
              <span>{tr(playing ? 'filmPause' : 'filmPlay')}</span>
            </button>
          )}

          <span className="xp-film__tag" aria-hidden="true">
            {badge}
          </span>
        </div>

        {caption ? <p className="xp-film__caption">{caption}</p> : null}
      </div>
    </section>
  );
}
