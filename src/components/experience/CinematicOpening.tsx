import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import type { Palette } from '../../lib/types';
import type { ResolvedVideo } from '../../lib/designs';
import { OPENING_EXPERIENCES } from '../../lib/opening-experiences';
import { gsap, ScrollTrigger, motionPreset, useMediaQuery } from '../../lib/motion';
import { useMediaSrc } from '../../hooks/useMediaSrc';
import { Icon } from '../Icon';
import { AppError, reportError } from '../../lib/errors';
import { FamilyMark } from './FamilyMark';
import '../../styles/cinematic-opening.css';
import '../../styles/opening-film.css';

interface CinematicOpeningProps {
  visual: ResolvedVideo;
  palette: Palette;
  displayFont: string;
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
  /** Prefers reduced motion: no seek, no entrance, poster only. */
  reduced?: boolean;
}

const MOBILE_QUERY = '(max-width: 720px)';

/**
 * The opening scene. It is one art-directed composition made for the film:
 *
 * - `full`      cinematic full-bleed film (starry night / photo overlay)
 * - `editorial` wide split: film on one side, typography on paper
 * - `arch`      centered 9:16 print cut into a garden arch
 * - `envelope`  centered print mounted like a wax-sealed envelope card
 * - `portrait`  centered 9:16 print on a quiet paper stage
 *
 * The film lives inside the composition — never as a separate bottom section.
 * GSAP owns the type entrance and the scroll-scrubbed playhead; every timeline
 * is scoped with `gsap.context()` and reverted on unmount.
 */
export function CinematicOpening({
  visual,
  palette,
  displayFont,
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
  const shownRef = useRef(-1);

  const compact = useMediaQuery(MOBILE_QUERY);
  const [filmReady, setFilmReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [posterFailed, setPosterFailed] = useState(false);
  const [saveData, setSaveData] = useState(
    () =>
      typeof navigator !== 'undefined' &&
      Boolean((navigator as unknown as { connection?: { saveData?: boolean } }).connection?.saveData),
  );

  useEffect(() => {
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
    return () => connection?.removeEventListener?.('change', syncSaveData);
  }, []);

  const desktopPoster = useMediaSrc(visual.desktopPoster);
  const mobilePoster = useMediaSrc(visual.mobilePoster);
  const fallbackPoster = useMediaSrc(visual.fallbackPoster);

  const activePoster = (compact ? mobilePoster : desktopPoster) || fallbackPoster;
  const poster = posterFailed && activePoster !== fallbackPoster ? fallbackPoster : activePoster;
  const activeSource = compact ? visual.mobileSrc : visual.desktopSrc;
  const position = compact ? visual.mobilePosition : visual.desktopPosition;
  const experience = OPENING_EXPERIENCES[visual.openingExperience];

  const showFilm =
    visual.hasVideo && !reduced && !saveData && !failed && Boolean(activeSource);
  const scrubMode = showFilm && visual.playback === 'scrub' && !embedded;
  const ambientMode = showFilm && !scrubMode;
  const still = !showFilm;
  const step = reduced ? 3 : Math.min(3, Math.max(0, reveal));

  const resetKey = `${visual.videoId ?? 'none'}:${visual.source}:${activeSource}:${poster}`;

  // A new template, film or poster starts on the poster — never the old frame.
  useEffect(() => {
    setFilmReady(false);
    setFailed(false);
    setPosterFailed(false);
  }, [resetKey]);

  // Ambient films play only while their scene is in the viewport and the tab
  // is visible; they pause everywhere else. No audio is required.
  useEffect(() => {
    if (!ambientMode) return;
    const element = videoRef.current;
    const section = sectionRef.current;
    if (!element || !section) return;

    let inView = true;
    const sync = () => {
      const shouldPlay = inView && document.visibilityState !== 'hidden';
      if (shouldPlay) {
        void element.play().catch(() => {
          // Autoplay can still be denied; the poster remains visible.
        });
      } else {
        element.pause();
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
        sync();
      },
      { threshold: 0.12 },
    );
    observer.observe(section);
    document.addEventListener('visibilitychange', sync);
    sync();

    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', sync);
      element.pause();
    };
  }, [ambientMode, activeSource, compact, visual.videoId]);

  // Scrub films follow scroll through one ScrollTrigger inside a context.
  useLayoutEffect(() => {
    const root = sectionRef.current;
    if (!root || !scrubMode) return;

    const ctx = gsap.context(() => {
      const element = videoRef.current;
      if (!element) return;

      const seek = (progress: number) => {
        const duration = element.duration;
        if (!Number.isFinite(duration) || duration <= 0) return;
        const time = progress * Math.max(0, duration - 0.05);
        if (Math.abs(element.currentTime - time) > 0.06) element.currentTime = time;
      };
      const onMeta = () => seek(0);

      element.addEventListener('loadedmetadata', onMeta);

      ScrollTrigger.create({
        trigger: root,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        onUpdate: (self) => {
          root.style.setProperty('--co-p', self.progress.toFixed(4));
          seek(self.progress);
        },
      });

      gsap.fromTo(
        '.co__mount',
        { scale: 1.045, yPercent: 1.6 },
        {
          scale: 1,
          yPercent: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: root,
            start: 'top top',
            end: 'bottom bottom',
            scrub: true,
          },
        },
      );

      return () => element.removeEventListener('loadedmetadata', onMeta);
    }, root);

    return () => ctx.revert();
  }, [scrubMode, activeSource, compact, visual.videoId]);

  // Typography entrance. Each experience has its own motion preset; the
  // invitation clock decides which line group is allowed to arrive.
  const sceneKey = `${visual.videoId ?? 'none'}:${visual.openingExperience}:${reduced}`;
  useLayoutEffect(() => {
    shownRef.current = -1;
  }, [sceneKey]);

  useLayoutEffect(() => {
    const root = sectionRef.current;
    if (!root) return;
    const tokens = motionPreset(experience.motion);
    const groups = [
      Array.from(root.querySelectorAll<HTMLElement>('.co__mark, .co__kicker, .co__names, .co__intro')),
      Array.from(root.querySelectorAll<HTMLElement>('.co__date, .co__time, .co__sep')),
      Array.from(root.querySelectorAll<HTMLElement>('.co__venue, .co__guide')),
    ];

    const ctx = gsap.context(() => {
      groups.forEach((elements, index) => {
        if (elements.length === 0) return;
        if (reduced) {
          gsap.set(elements, tokens.to);
          return;
        }
        if (index < step) {
          if (shownRef.current >= index) {
            gsap.set(elements, tokens.to);
          } else {
            gsap.fromTo(elements, tokens.from, {
              ...tokens.to,
              duration: tokens.duration * 0.85,
              ease: tokens.ease,
              stagger: tokens.stagger,
              clearProps: 'transform,clipPath',
            });
          }
        } else if (index === step) {
          gsap.fromTo(elements, tokens.from, {
            ...tokens.to,
            duration: tokens.duration,
            ease: tokens.ease,
            stagger: tokens.stagger,
            delay: 0.04,
            clearProps: 'transform,clipPath',
          });
        } else {
          gsap.set(elements, { ...tokens.from, autoAlpha: 0 });
        }
      });
      shownRef.current = step;
    }, root);

    return () => ctx.revert();
  }, [experience.motion, experience.duration, reveal, step, reduced, sceneKey]);

  const style = {
    '--co-paper': palette.paper,
    '--co-ink': palette.ink,
    '--co-muted': palette.muted,
    '--co-accent': palette.accent,
    '--co-line': palette.line,
    '--co-surface': palette.surface,
    '--co-sage': palette.muted,
    '--co-display': displayFont,
  } as CSSProperties;

  return (
    <section
      ref={sectionRef}
      className={[
        'co',
        `co--${visual.composition}`,
        `co--type-${visual.typography}`,
        `co--overlay-${visual.overlay}`,
        `co--exp-${experience.id}`,
        `co--motion-${experience.motion}`,
        `co--r${step}`,
        !visual.hasVideo ? 'co--no-video' : '',
        scrubMode ? 'co--scrub' : '',
        ambientMode ? 'co--ambient' : '',
        still ? 'co--still co--image' : '',
        compact ? 'co--compact' : '',
        active ? 'is-active' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      style={style}
      aria-label={kicker || 'Taklifnoma'}
      data-family={family || undefined}
      data-scene="opening"
      data-video={visual.videoId ?? 'none'}
      data-video-source={visual.source}
      data-composition={visual.composition}
      data-experience={experience.id}
      data-playback={scrubMode ? 'scrub' : ambientMode ? 'ambient' : 'poster'}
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
              {poster ? (
                <img
                  className="co__poster"
                  src={poster}
                  alt=""
                  decoding="async"
                  draggable={false}
                  onError={() => setPosterFailed(true)}
                />
              ) : null}
              {showFilm ? (
                <video
                  ref={videoRef}
                  key={`${visual.videoId ?? 'custom'}:${activeSource}`}
                  className={`co__film${filmReady ? ' is-ready' : ''}`}
                  poster={poster || undefined}
                  src={activeSource}
                  style={{ objectPosition: position }}
                  muted
                  playsInline
                  loop={!scrubMode}
                  preload={scrubMode ? 'metadata' : 'auto'}
                  tabIndex={-1}
                  aria-hidden="true"
                  onLoadedData={() => setFilmReady(true)}
                  onError={() => {
                    reportError(
                      new AppError('media', undefined, {
                        userMessage: 'Video yuklanmadi.',
                        technical: 'Opening film failed to load',
                        retryable: false,
                      }),
                      { area: 'video', action: 'cinematic-opening' },
                    );
                    setFailed(true);
                    setFilmReady(false);
                  }}
                />
              ) : null}
            </div>
            {visual.composition === 'envelope' ? (
              <span className="co__wax" aria-hidden="true">
                {monogram}
              </span>
            ) : null}
            <span className="co__edge" aria-hidden="true" />
          </div>

          <span className="co__scrim" aria-hidden="true" />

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
