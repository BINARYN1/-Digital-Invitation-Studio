import { useEffect, useRef, useState } from 'react';
import { Icon } from '../Icon';
import { AppError, reportError } from '../../lib/errors';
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

const MOBILE_QUERY = '(max-width: 720px)';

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
  const [failed, setFailed] = useState(false);
  const [compact, setCompact] = useState(
    () => typeof window !== 'undefined' && window.matchMedia(MOBILE_QUERY).matches,
  );
  const [saveData, setSaveData] = useState(
    () =>
      typeof navigator !== 'undefined' &&
      Boolean((navigator as unknown as { connection?: { saveData?: boolean } }).connection?.saveData),
  );

  // A phone uses the portrait film and the shorter compact stage; a data-saver
  // or reduced-motion visitor gets the poster only (no film fetch, no seek).
  useEffect(() => {
    const query = window.matchMedia(MOBILE_QUERY);
    const syncCompact = () => setCompact(query.matches);
    syncCompact();
    query.addEventListener('change', syncCompact);

    const connection = (
      navigator as unknown as {
        connection?: {
          saveData?: boolean;
          addEventListener?: (type: string, listener: () => void) => void;
          removeEventListener?: (type: string, listener: () => void) => void;
        };
      }
    ).connection;
    const syncSaveData = () => setSaveData(Boolean(connection?.saveData));
    syncSaveData();
    connection?.addEventListener?.('change', syncSaveData);
    return () => {
      query.removeEventListener('change', syncCompact);
      connection?.removeEventListener?.('change', syncSaveData);
    };
  }, []);

  // A new rendition starts on its poster, not on the old frame or a black box.
  useEffect(() => {
    setFilmReady(false);
    setFailed(false);
  }, [video, poster]);

  const still = reduced || embedded || failed || saveData;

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
    element?.addEventListener('loadeddata', read);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      element?.removeEventListener('loadedmetadata', read);
      element?.removeEventListener('loadeddata', read);
    };
  }, [still, compact, video]);

  const step = reduced ? 3 : Math.min(3, Math.max(0, reveal));

  return (
    <section
      ref={sectionRef}
      className={[
        'co',
        `co--r${step}`,
        still ? 'co--still' : '',
        compact ? 'co--compact' : '',
        active ? 'is-active' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      aria-label={kicker || 'Taklifnoma'}
      data-family={family || undefined}
      data-scene="opening"
      data-reveal={step}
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
              {still ? null : (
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
                  onError={() => {
                    reportError(
                      new AppError('media', undefined, {
                        userMessage: 'Video yuklanmadi.',
                        technical: 'Cinematic opening video failed to load',
                        retryable: false,
                      }),
                      { area: 'video', action: 'cinematic-opening' },
                    );
                    setFailed(true);
                    setFilmReady(false);
                  }}
                />
              )}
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
