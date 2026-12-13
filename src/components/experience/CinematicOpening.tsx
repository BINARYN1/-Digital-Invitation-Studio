import { useEffect, useRef, useState } from 'react';
import { Icon } from '../Icon';
import { FamilyMark } from './FamilyMark';
import '../../styles/cinematic-opening.css';

interface CinematicOpeningProps {
  video: string;
  poster: string;
  kicker: string;
  firstName: string;
  secondName?: string;
  monogram: string;
  dateText: string;
  timeText?: string;
  venue?: string;
  intro?: string;
  scrollHint: string;
  family?: number | null;
  /** A preview inside a fixed-height panel: no pin, no scroll scrubbing. */
  embedded?: boolean;
  /**
   * The invitation timeline's reveal step:
   * 0 the film alone · 1 names · 2 date · 3 venue and scroll hint.
   */
  reveal?: number;
  /** The handoff has completed and the guest may read the page. */
  active?: boolean;
  /** Prefers reduced motion: no seek, no entrance, everything readable. */
  reduced?: boolean;
}

/**
 * The main cinematic scene. It no longer owns a timeline: the invitation's
 * clock decides when names, date and venue arrive, and the guest's scroll only
 * scrubs the film once the page is unlocked.
 */
export function CinematicOpening({
  video,
  poster,
  kicker,
  firstName,
  secondName,
  monogram,
  dateText,
  timeText,
  venue,
  intro,
  scrollHint,
  family,
  embedded = false,
  reveal = 3,
  active = true,
  reduced = false,
}: CinematicOpeningProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [filmReady, setFilmReady] = useState(false);
  const still = reduced || embedded;

  // The film is muted and paused: scrolling moves its playhead, so there is no
  // autoplay to fight the browser's audio rules and no second timer.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const element = videoRef.current;
    let frame = 0;

    const read = () => {
      frame = 0;
      const rect = section.getBoundingClientRect();
      const scrollable = rect.height - window.innerHeight;
      const progress = scrollable > 0 ? Math.min(1, Math.max(0, -rect.top / scrollable)) : 0;
      section.style.setProperty('--co-p', progress.toFixed(4));
      if (!element || still) return;
      const duration = element.duration;
      if (!Number.isFinite(duration) || duration <= 0) return;
      const time = progress * Math.max(0, duration - 0.05);
      if (Math.abs(element.currentTime - time) > 0.06) element.currentTime = time;
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };

    read();
    if (still) return;
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    element?.addEventListener('loadedmetadata', read);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      element?.removeEventListener('loadedmetadata', read);
    };
  }, [still]);

  const step = reduced ? 3 : Math.min(3, Math.max(0, reveal));

  return (
    <section
      ref={sectionRef}
      className={`co co--r${step}${still ? ' co--still' : ''}${active ? ' is-active' : ''}`}
      aria-label={kicker || 'Taklifnoma'}
      data-family={family || undefined}
    >
      <div className="co__stage">
        <span className="co__light" aria-hidden="true" />
        <span className="co__ghost" aria-hidden="true">
          {monogram}
        </span>
        <span className="co__arch" aria-hidden="true" />

        <div className="co__composition">
          <div className="co__mount">
            <span className="co__sheet" aria-hidden="true" />
            <div className="co__frame">
              <img className="co__poster" src={poster} alt="" decoding="async" draggable={false} />
              <video
                ref={videoRef}
                className={`co__film${filmReady ? ' is-ready' : ''}`}
                poster={poster}
                src={video}
                muted
                playsInline
                loop
                preload="metadata"
                tabIndex={-1}
                aria-hidden="true"
                onLoadedData={() => setFilmReady(true)}
                onLoadedMetadata={() => setFilmReady(true)}
              />
            </div>
            <span className="co__edge" aria-hidden="true" />
          </div>

          <header className="co__head">
            {family ? <FamilyMark family={family} className="co__mark co__line" /> : null}
            <span className="co__kicker co__line">{kicker}</span>
            <h1 className="co__names co__line">
              <span>{firstName}</span>
              {secondName ? (
                <>
                  <em className="co__amp">va</em>
                  <span>{secondName}</span>
                </>
              ) : null}
            </h1>
            {intro ? <p className="co__intro co__line">{intro}</p> : null}
          </header>

          <footer className="co__foot">
            <p className="co__details">
              <span className="co__date">{dateText}</span>
              {timeText ? (
                <>
                  <span className="co__sep" aria-hidden="true">
                    ·
                  </span>
                  <span className="co__time">{timeText}</span>
                </>
              ) : null}
              {venue ? <span className="co__venue">{venue}</span> : null}
            </p>

            <div className="co__guide">
              <span className="co__progress" aria-hidden="true">
                <i />
              </span>
              <span className="co__hint">
                <Icon name="arrow-down" size={12} />
                {scrollHint}
              </span>
            </div>
          </footer>
        </div>
      </div>
    </section>
  );
}
