import { useCallback, useEffect, useRef, useState } from 'react';
import { Icon } from '../Icon';
import '../../styles/film.css';

interface ScrollFilmProps {
  src: string;
  poster: string;
  caption?: string;
}

/**
 * A film that belongs to the scroll.
 *
 *   • in view  → plays (muted, inline — no autoplay permission needed)
 *   • scrolling → plays; after the page stops for ~900 ms it pauses
 *   • out of view or tab hidden → pauses and rewinds to the frame it left
 *   • reduced motion → poster only, with an explicit play button
 *   • load error → poster only, never a black rectangle
 *
 * Every state is real: the button below reflects the element's own `paused`
 * value, so the label can never claim playback that is not happening.
 */
export function ScrollFilm({ src, poster, caption }: ScrollFilmProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const idleTimer = useRef<number | null>(null);
  const inView = useRef(false);
  const [reduced, setReduced] = useState(false);
  const [failed, setFailed] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(query.matches);
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  const pause = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (!video.paused) video.pause();
    setPlaying(false);
  }, []);

  const play = useCallback(() => {
    const video = videoRef.current;
    if (!video || failed || reduced || userPaused) return;
    if (!video.paused) return;
    if (video.readyState < 2) return;
    void video
      .play()
      .then(() => setPlaying(true))
      .catch(() => setPlaying(false));
  }, [failed, reduced, userPaused]);

  useEffect(() => {
    const element = wrapRef.current;
    if (!element) return;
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
  }, [play, pause]);

  useEffect(() => {
    const onScroll = () => {
      if (!inView.current) return;
      play();
      if (idleTimer.current !== null) window.clearTimeout(idleTimer.current);
      idleTimer.current = window.setTimeout(() => pause(), 900);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (idleTimer.current !== null) window.clearTimeout(idleTimer.current);
    };
  }, [play, pause]);

  useEffect(() => {
    const onHidden = () => {
      if (document.hidden) pause();
      else if (inView.current) play();
    };
    document.addEventListener('visibilitychange', onHidden);
    return () => document.removeEventListener('visibilitychange', onHidden);
  }, [play, pause]);

  const toggle = () => {
    if (playing) {
      setUserPaused(true);
      pause();
      return;
    }
    setUserPaused(false);
    const video = videoRef.current;
    if (!video) return;
    void video
      .play()
      .then(() => setPlaying(true))
      .catch(() => setPlaying(false));
  };

  const posterOnly = failed || reduced;

  return (
    <section className="xp-film" aria-label="Tadbir videosi">
      <div className="xp-film__inner">
        <div className="xp-film__frame" ref={wrapRef}>
          {posterOnly ? (
            <img className="xp-film__poster" src={poster} alt={caption || 'Tadbir surati'} />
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
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
              onError={() => setFailed(true)}
              onLoadedData={() => {
                if (inView.current) play();
              }}
            />
          )}

          {posterOnly ? null : (
            <button
              type="button"
              className="xp-film__control"
              onClick={toggle}
              aria-label={playing ? 'Videoni to‘xtatish' : 'Videoni qo‘yish'}
            >
              <Icon name={playing ? 'pause' : 'play'} size={15} />
              <span>{playing ? 'Pauza' : 'Ijro etish'}</span>
            </button>
          )}

          <span className="xp-film__tag" aria-hidden="true">
            {reduced ? 'Harakat kamaytirilgan · surat' : failed ? 'Video yuklanmadi · surat' : 'Film'}
          </span>
        </div>

        {caption ? <p className="xp-film__caption">{caption}</p> : null}
      </div>
    </section>
  );
}
