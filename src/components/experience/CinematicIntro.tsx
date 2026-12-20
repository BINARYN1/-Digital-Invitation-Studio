import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { Invitation } from '../../lib/types';
import { experienceVariant } from '../../lib/experience';
import { previewVisual } from '../../lib/templates/preview';
import { resolveOpeningExperience } from '../../lib/opening-experiences';
import { gsap, motionPreset, useMediaQuery } from '../../lib/motion';
import { useMediaSrc } from '../../hooks/useMediaSrc';

import { Icon } from '../Icon';
import { SafeImage } from '../media/SafeImage';
import { formatDate, useLanguage } from '../../lib/i18n';
import { nameSize } from '../../lib/typography';
import '../../styles/opening-film.css';

interface CinematicIntroProps {
  invitation: Invitation;
  onOpen: () => void;
  /** Called inside the tap, so the browser allows audio to start. */
  onMusic: () => void;
  musicPlaying: boolean;
  hasMusic: boolean;
  /** The invitation timeline owns the exit; the cover fades under the 3D scene. */
  leaving: boolean;
  reduced?: boolean;
}

const MOBILE_QUERY = '(max-width: 720px)';

/**
 * The first screen a guest ever sees. It shows the template's own film (or
 * its matching poster) behind the couple's names and the single invitation to
 * open. GSAP runs one finite entrance timeline with the motion preset of the
 * template's opening experience; unmount reverts it through `gsap.context()`.
 */
export function CinematicIntro({
  invitation,
  onOpen,
  onMusic,
  musicPlaying,
  hasMusic,
  leaving,
  reduced = false,
}: CinematicIntroProps) {
  const { language, tr } = useLanguage();
  const rootRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const compact = useMediaQuery(MOBILE_QUERY);
  const visual = previewVisual(invitation);
  const experience = resolveOpeningExperience(invitation);
  const variant = experienceVariant(invitation);
  const { content } = invitation;

  const [filmReady, setFilmReady] = useState(false);
  const [failed, setFailed] = useState(false);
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
    const sync = () => setSaveData(Boolean(connection?.saveData));
    sync();
    connection?.addEventListener?.('change', sync);
    return () => connection?.removeEventListener?.('change', sync);
  }, []);

  const desktopPoster = useMediaSrc(visual.desktopPoster);
  const mobilePoster = useMediaSrc(visual.mobilePoster);
  const fallbackPoster = useMediaSrc(visual.fallbackPoster);
  const cover = (compact ? mobilePoster : desktopPoster) || fallbackPoster;
  const source = compact ? visual.mobileSrc : visual.desktopSrc;
  const position = compact ? visual.mobilePosition : visual.desktopPosition;
  const showFilm = visual.hasVideo && !reduced && !saveData && !failed && Boolean(source);

  useEffect(() => {
    setFilmReady(false);
    setFailed(false);
  }, [source, cover, visual.videoId]);

  useEffect(() => {
    const element = videoRef.current;
    if (!element || !showFilm) return;
    if (leaving) {
      element.pause();
      return;
    }
    element.muted = true;
    void element.play().catch(() => {
      // Autoplay can still be refused; the matching poster stays visible.
    });
  }, [showFilm, source, leaving]);

  // One finite entrance timeline, scoped to this cover.
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const tokens = motionPreset(experience.motion);

    const ctx = gsap.context(() => {
      const top = root.querySelectorAll<HTMLElement>('.intro__top, .intro__foot');
      const ornaments = root.querySelectorAll<HTMLElement>('.intro__hair, .intro__seal');
      const kicker = root.querySelectorAll<HTMLElement>('.intro__kicker');
      const names = root.querySelectorAll<HTMLElement>('.intro__names');
      const date = root.querySelectorAll<HTMLElement>('.intro__date');
      const open = root.querySelectorAll<HTMLElement>('.intro__open');
      const hint = root.querySelectorAll<HTMLElement>('.intro__hint');
      const media = root.querySelectorAll<HTMLElement>('.intro__media img, .intro__media video');

      if (reduced) {
        gsap.set([top, ornaments, kicker, names, date, open, hint], tokens.to);
        gsap.set(media, { scale: 1 });
        return;
      }

      const tl = gsap.timeline({ defaults: { ease: tokens.ease } });
      tl.fromTo(media, { scale: 1.06 }, { scale: 1, duration: 1.9, ease: 'power2.out' }, 0);
      tl.fromTo(
        top,
        { y: -12, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 0.7, stagger: 0.12, clearProps: 'transform' },
        0,
      );
      tl.fromTo(
        ornaments,
        { y: 10, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 0.65, stagger: 0.08, clearProps: 'transform' },
        0.08,
      );
      tl.fromTo(kicker, tokens.from, { ...tokens.to, duration: tokens.duration * 0.8 }, 0.16);
      tl.fromTo(
        names,
        tokens.from,
        { ...tokens.to, duration: tokens.duration, stagger: 0 },
        0.24,
      );
      tl.fromTo(date, tokens.from, { ...tokens.to, duration: tokens.duration * 0.85 }, 0.4);
      tl.fromTo(open, tokens.from, { ...tokens.to, duration: tokens.duration * 0.9 }, 0.5);
      tl.fromTo(hint, tokens.from, { ...tokens.to, duration: tokens.duration * 0.8 }, 0.62);
    }, root);

    return () => ctx.revert();
  }, [experience.id, experience.motion, experience.duration, invitation.templateId, reduced]);

  // Exit fade: GSAP when motion is allowed, CSS class as the reduced backup.
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || !leaving || reduced) return;
    const ctx = gsap.context(() => {
      gsap.to(root, { autoAlpha: 0, scale: 1.035, duration: 0.55, ease: 'power2.inOut' });
    }, root);
    return () => ctx.revert();
  }, [leaving, reduced]);

  const open = () => {
    if (leaving) return;
    // Audio starts inside the gesture; the timeline starts the rest.
    onMusic();
    onOpen();
  };

  return (
    <div
      ref={rootRef}
      className={`intro intro--motion intro--${variant}${visual.hasVideo ? ' intro--video' : ''}${
        leaving ? ' is-leaving' : ''
      }${invitation.design.palette.dark ? ' is-dark' : ''}`}
      data-font={invitation.design.font}
      data-video={visual.videoId ?? 'none'}
      data-experience={experience.id}
      data-composition={visual.composition}
      data-playback={showFilm ? 'ambient' : 'poster'}
    >
      <div className="intro__media" aria-hidden="true">
        <SafeImage
          src={cover}
          fallbackSrc={fallbackPoster}
          alt=""
          loading="eager"
          decoding="async"
        />
        {showFilm ? (
          <video
            ref={videoRef}
            key={`${visual.videoId ?? 'custom'}:${source}`}
            className={`intro__video${filmReady ? ' is-ready' : ''}`}
            src={source}
            poster={cover || undefined}
            style={{ objectPosition: position }}
            muted
            playsInline
            loop
            preload="metadata"
            tabIndex={-1}
            onLoadedData={() => setFilmReady(true)}
            onError={() => {
              setFailed(true);
              setFilmReady(false);
            }}
          />
        ) : null}
        <span className="intro__veil" />
        <span className="intro__grain" />
      </div>

      <div className="intro__top">
        <span className="intro__studio">Taklifnoma</span>
        {hasMusic ? (
          <button
            type="button"
            className={`intro__music${musicPlaying ? ' is-on' : ''}`}
            onClick={onMusic}
            aria-label={musicPlaying ? tr('musicOff') : tr('musicOn')}
          >
            <Icon name="music" size={15} />
            <span>{musicPlaying ? tr('musicPlaying') : tr('musicOn')}</span>
          </button>
        ) : null}
      </div>

      <div className="intro__center">
        <span className="intro__hair" aria-hidden="true" />
        <span className="intro__seal" aria-hidden="true">
          <Icon name="heart" size={15} />
        </span>
        <p className="intro__kicker">{tr('introKicker')}</p>
        <h1 className="intro__names" data-name-size={nameSize(content.firstName, content.secondName)}>
          <span>{content.firstName}</span>
          {content.secondName ? (
            <>
              <em>va</em>
              <span>{content.secondName}</span>
            </>
          ) : null}
        </h1>
        <p className="intro__date">
          {formatDate(content.dateISO, language)}
          {content.timeText ? <span> · {content.timeText}</span> : null}
        </p>

        <button type="button" className="intro__open" onClick={open}>
          <span className="intro__open-ring" aria-hidden="true">
            <Icon name="lock" size={18} />
          </span>
          <span className="intro__open-label">{tr('introOpen')}</span>
        </button>

        <p className="intro__hint">{tr('introHint')}</p>
      </div>

      <div className="intro__foot">
        <span>{content.eventTitle}</span>
        <span aria-hidden="true">·</span>
        <span>{content.venue || tr('venueTbd')}</span>
      </div>
    </div>
  );
}
