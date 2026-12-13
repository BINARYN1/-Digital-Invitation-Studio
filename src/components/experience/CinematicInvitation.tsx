import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { Invitation } from '../../lib/types';
import { resolveCinematic } from '../../lib/cinematic';
import { eventTimestamp, mapLinks } from '../../lib/experience';
import { formatLongDate, initials } from '../../lib/format';
import { Icon } from '../Icon';
import { Countdown } from './Countdown';
import '../../styles/cinematic-invitation.css';

gsap.registerPlugin(ScrollTrigger);

interface CinematicInvitationProps {
  invitation: Invitation;
  musicPlaying: boolean;
  onToggleMusic: () => void;
  onShare: () => void;
  hasMusic: boolean;
  /** False when the template hides the RSVP block entirely. */
  rsvpEnabled: boolean;
}

/** Length used when the film carries no duration before metadata arrives. */
const FALLBACK_SECONDS = 8;
/** A seek is skipped when the frame is already within a 30 fps step. */
const SEEK_TOLERANCE = 0.04;

function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(query.matches);
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);
  return reduced;
}

/**
 * The cinematic opening of a guest page: the universal film on a pinned stage,
 * ivory curtains parting over it, and the invitation itself as a real HTML
 * overlay driven by the same scroll that moves the film.
 *
 * The whole sequence is one GSAP timeline scrubbed by ScrollTrigger, so the
 * video, the curtains and every line of text share a single clock: scrolling
 * down plays the film and reveals the invitation stage by stage, scrolling up
 * runs it backwards. When motion is reduced, the video cannot load, or the
 * cinematic block is switched off, the same markup renders as a still hero —
 * every line of text is already visible and nothing animates.
 */
export function CinematicInvitation({
  invitation,
  musicPlaying,
  onToggleMusic,
  onShare,
  hasMusic,
  rsvpEnabled,
}: CinematicInvitationProps) {
  const { content, design } = invitation;
  const film = resolveCinematic(invitation);
  const reduced = useReducedMotion();
  const [failed, setFailed] = useState(false);
  // Chosen in the initialiser so a phone never downloads the landscape file
  // first and then throws it away.
  const [source, setSource] = useState(() =>
    window.matchMedia('(max-width: 720px)').matches ? film.mobileSrc : film.desktopSrc,
  );

  const rootRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const barRef = useRef<HTMLSpanElement | null>(null);

  const scrub = film.enabled && !reduced && !failed;

  // One portrait rendition, chosen before the element is mounted so the phone
  // never downloads the landscape file first.
  useEffect(() => {
    const query = window.matchMedia('(max-width: 720px)');
    const sync = () => setSource(query.matches ? film.mobileSrc : film.desktopSrc);
    sync();
    query.addEventListener('change', sync);
    window.addEventListener('resize', sync);
    return () => {
      query.removeEventListener('change', sync);
      window.removeEventListener('resize', sync);
    };
  }, [film.mobileSrc, film.desktopSrc]);

  // The floating RSVP pill belongs to the page, not the hero, and the hero has
  // its own confirmation button: while the film fills the screen the pill steps
  // aside instead of sitting on top of the hero's actions. The scrub timeline
  // owns that class while it is active; the still hero does it on scroll.
  useEffect(() => {
    if (scrub) return;
    const root = rootRef.current;
    const page = root?.closest('.xp');
    if (!root || !page) return;
    const sync = () => {
      const rect = root.getBoundingClientRect();
      page.classList.toggle('is-cinema', rect.bottom > window.innerHeight * 0.45);
    };
    sync();
    window.addEventListener('scroll', sync, { passive: true });
    return () => {
      window.removeEventListener('scroll', sync);
      page.classList.remove('is-cinema');
    };
  }, [scrub]);

  useEffect(() => {
    if (!scrub) return;
    const root = rootRef.current;
    const stage = stageRef.current;
    const video = videoRef.current;
    if (!root || !stage) return;

    const at = (name: string) => stage.querySelector<HTMLElement>(`[data-anim="${name}"]`);
    const curtainLeft = stage.querySelector<HTMLElement>('.cine__curtain--left');
    const curtainRight = stage.querySelector<HTMLElement>('.cine__curtain--right');
    const seal = stage.querySelector<HTMLElement>('.cine__seal');

    const seeker = { progress: 0 };
    let settling = false;

    const seekFilm = () => {
      if (!video || settling) return;
      const duration =
        Number.isFinite(video.duration) && video.duration > 0 ? video.duration : FALLBACK_SECONDS;
      const time = seeker.progress * duration;
      if (Math.abs(video.currentTime - time) < SEEK_TOLERANCE) return;
      settling = true;
      try {
        video.currentTime = time;
      } catch {
        /* not seekable yet; the next frame retries */
      }
      // `seeked` is not guaranteed for every pause, so release the lock on a
      // short timer as well; this also throttles the seeks to ~15 per second.
      window.setTimeout(() => {
        settling = false;
      }, 70);
    };

    const particles = gsap.utils.toArray<HTMLElement>('.cine__dust-dot', stage);
    const stems = gsap.utils.toArray<HTMLElement>('.cine__sprig', stage);
    // Ambient tweens are started paused: they run only while the hero is the
    // section on screen, so an idle page is not animating in the background.
    const ambient: gsap.core.Tween[] = [];

    const ctx = gsap.context(() => {
      // Ambient loops live outside the timeline: they hover whatever the
      // scroll position is, and they are the only infinite tweens on the page.
      particles.forEach((dot, index) => {
        ambient.push(gsap.to(dot, {
          y: -16 - index * 5,
          x: index % 2 === 0 ? 9 : -9,
          opacity: 0.15,
          duration: 4.5 + index * 0.7,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
          delay: index * 0.45,
          paused: true,
        }));
      });
      stems.forEach((stem, index) => {
        ambient.push(gsap.to(stem, {
          rotate: index % 2 === 0 ? 1.4 : -1.4,
          y: -6,
          transformOrigin: '50% 100%',
          duration: 7 + index * 1.6,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
          paused: true,
        }));
      });

      const timeline = gsap.timeline({
        defaults: { ease: 'power2.out' },
        scrollTrigger: {
          trigger: root,
          start: 'top top',
          end: () => (window.innerWidth < 720 ? '+=170%' : '+=210%'),
          pin: stage,
          pinSpacing: true,
          anticipatePin: 1,
          scrub: 0.6,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (barRef.current) barRef.current.style.transform = `scaleX(${self.progress})`;
          },
          onToggle: (self) => {
            root.closest('.xp')?.classList.toggle('is-cinema', self.isActive);
            ambient.forEach((tween) => (self.isActive ? tween.play() : tween.pause()));
          },
          // `onToggle` only fires on a change; the first paint needs its own pass.
          onRefresh: (self) => {
            root.closest('.xp')?.classList.toggle('is-cinema', self.isActive);
            ambient.forEach((tween) => (self.isActive ? tween.play() : tween.pause()));
          },
        },
      });

      // 1. The ivory curtains part — the garden is behind them.
      if (curtainLeft) timeline.to(curtainLeft, { xPercent: -101, duration: 20 }, 0);
      if (curtainRight) timeline.to(curtainRight, { xPercent: 101, duration: 20 }, 0);
      if (seal) timeline.to(seal, { autoAlpha: 0, scale: 1.25, duration: 8 }, 2);
      const cue = at('cue');
      if (cue) timeline.to(cue, { autoAlpha: 0, duration: 6 }, 0);

      // 2. The event title, then the names one after the other.
      timeline.fromTo(
        at('kicker'),
        { autoAlpha: 0, y: 18 },
        { autoAlpha: 1, y: 0, duration: 10 },
        14,
      );
      timeline.fromTo(
        at('name-a'),
        { autoAlpha: 0, y: 34, letterSpacing: '0.08em' },
        { autoAlpha: 1, y: 0, letterSpacing: '0.01em', duration: 11 },
        20,
      );
      timeline.fromTo(at('amp'), { autoAlpha: 0, scale: 0.7 }, { autoAlpha: 1, scale: 1, duration: 7 }, 25);
      timeline.fromTo(
        at('name-b'),
        { autoAlpha: 0, y: 34, letterSpacing: '0.08em' },
        { autoAlpha: 1, y: 0, letterSpacing: '0.01em', duration: 11 },
        27,
      );
      timeline.fromTo(at('rule'), { scaleX: 0 }, { scaleX: 1, duration: 8 }, 33);

      // 3. Date, place, then the letter itself.
      timeline.fromTo(at('date'), { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 9 }, 38);
      timeline.fromTo(at('venue'), { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 9 }, 44);
      timeline.fromTo(
        at('message'),
        { autoAlpha: 0, y: 18 },
        { autoAlpha: 1, y: 0, duration: 10 },
        52,
      );

      // 4. The last act: countdown, then the actions a guest needs.
      timeline.fromTo(at('count'), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 8 }, 63);
      timeline.fromTo(
        at('actions'),
        { autoAlpha: 0, y: 14 },
        { autoAlpha: 1, y: 0, duration: 9 },
        69,
      );

      // 5. The film itself, mapped across the entire scrub.
      timeline.to(
        seeker,
        { progress: 1, duration: 100, ease: 'none', onUpdate: seekFilm },
        0,
      );
    }, stage);

    const onMeta = () => ScrollTrigger.refresh();
    video?.addEventListener('loadedmetadata', onMeta);
    ScrollTrigger.config({ ignoreMobileResize: true });

    // Metadata alone would make every seek a fresh range request; once the
    // stage is near the viewport the whole file is worth holding in memory.
    const pull = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && video) video.preload = 'auto';
      },
      { rootMargin: '60% 0px' },
    );
    pull.observe(root);

    return () => {
      pull.disconnect();
      video?.removeEventListener('loadedmetadata', onMeta);
      ctx.revert();
    };
  }, [scrub, source]);

  const { firstName, secondName, eventTitle, venue, address, message, dateISO, timeText } = content;
  const mapUrl = film.mapUrl ?? mapLinks(venue, address).google;
  const target = eventTimestamp(dateISO, timeText);
  const monogram = initials(firstName, secondName);

  // The hero carries the first sentence of the letter, not the whole letter:
  // the page below already prints every paragraph, and a clipped sentence
  // reads as a mistake rather than as a tease.
  const teaser = (() => {
    const firstLine = message.split(/\n+/).map((line) => line.trim()).filter(Boolean)[0] ?? '';
    const flat = firstLine.replace(/\s+/g, ' ');
    const sentence = /^[^.!?]+[.!?]/.exec(flat)?.[0] ?? flat;
    return sentence.length > 170 ? `${sentence.slice(0, 167).trimEnd()}…` : sentence;
  })();

  return (
    <section
      ref={rootRef}
      className={`cine${scrub ? '' : ' is-static'}`}
      data-font={design.font}
      aria-label={eventTitle || 'Taklifnoma'}
    >
      <div className="cine__stage" ref={stageRef}>
        {scrub ? (
          <video
            ref={videoRef}
            className="cine__film"
            src={source}
            poster={film.poster}
            muted
            playsInline
            preload="metadata"
            disablePictureInPicture
            onError={() => setFailed(true)}
            aria-hidden="true"
            tabIndex={-1}
          />
        ) : (
          <img className="cine__film" src={film.poster} alt="" aria-hidden="true" />
        )}

        <span className="cine__scrim" aria-hidden="true" />

        {scrub ? (
          <>
            <div className="cine__curtain cine__curtain--left" aria-hidden="true">
              <span className="cine__curtain-fold" />
            </div>
            <div className="cine__curtain cine__curtain--right" aria-hidden="true">
              <span className="cine__curtain-fold" />
            </div>
            <span className="cine__seal" aria-hidden="true">
              {monogram}
            </span>
          </>
        ) : null}

        <div className="cine__sprigs" aria-hidden="true">
          <svg className="cine__sprig cine__sprig--one" viewBox="0 0 80 200" width="80" height="200">
            <path
              d="M40 200 C40 140 34 92 20 54 C14 36 10 22 8 4 M40 150 C52 138 66 130 76 118 M40 120 C28 110 18 100 10 86"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
          </svg>
          <svg className="cine__sprig cine__sprig--two" viewBox="0 0 80 200" width="80" height="200">
            <path
              d="M40 200 C40 148 44 100 58 60 C64 42 68 24 70 6 M40 152 C26 142 16 132 6 116 M40 118 C54 108 66 96 74 82"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <div className="cine__dust" aria-hidden="true">
          {[0, 1, 2, 3, 4, 5].map((dot) => (
            <span
              key={dot}
              className="cine__dust-dot"
              style={{
                left: `${12 + dot * 15}%`,
                top: `${20 + ((dot * 17) % 55)}%`,
                animationDelay: `${dot * 0.7}s`,
              }}
            />
          ))}
        </div>

        <div className="cine__content">
          <p className="cine__kicker" data-anim="kicker">
            {eventTitle}
          </p>

          <h1 className="cine__names">
            <span data-anim="name-a">{firstName}</span>
            {secondName ? (
              <>
                <em data-anim="amp">va</em>
                <span data-anim="name-b">{secondName}</span>
              </>
            ) : null}
          </h1>

          <span className="cine__rule" data-anim="rule" aria-hidden="true" />

          <p className="cine__date" data-anim="date">
            {formatLongDate(dateISO)}
            {timeText ? <span> · {timeText}</span> : null}
          </p>

          {venue ? (
            <p className="cine__venue" data-anim="venue">
              {venue}
            </p>
          ) : null}

          {teaser ? (
            <p className="cine__message" data-anim="message">
              {teaser}
            </p>
          ) : null}

          <div className="cine__count" data-anim="count">
            <Countdown target={target} />
          </div>

          <div className="cine__actions" data-anim="actions">
            {rsvpEnabled ? (
              <a className="cine__btn cine__btn--solid" href="#rsvp">
                <Icon name="heart" size={14} />
                {film.rsvpLabel}
              </a>
            ) : null}
            {mapUrl ? (
              <a
                className="cine__btn"
                href={mapUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="Manzilni xaritada ochish"
              >
                <Icon name="map-pin" size={14} />
                Manzil
              </a>
            ) : null}
            {hasMusic ? (
              <button
                type="button"
                className={`cine__btn cine__btn--icon${musicPlaying ? ' is-on' : ''}`}
                onClick={onToggleMusic}
                aria-label={musicPlaying ? 'Musiqani to‘xtatish' : 'Musiqa qo‘yish'}
                title={musicPlaying ? 'Musiqani to‘xtatish' : 'Musiqa qo‘yish'}
              >
                <Icon name={musicPlaying ? 'pause' : 'music'} size={16} />
              </button>
            ) : null}
            <button
              type="button"
              className="cine__btn cine__btn--icon"
              onClick={onShare}
              aria-label="Taklifnomani ulashish"
              title="Ulashish"
            >
              <Icon name="share" size={16} />
            </button>
          </div>
        </div>

        {scrub ? (
          <>
            <p className="cine__cue" data-anim="cue">
              <Icon name="arrow-down" size={13} />
              Pastga suring — parda ochiladi
            </p>
            <div className="cine__progress" aria-hidden="true">
              <span ref={barRef} />
            </div>
          </>
        ) : null}
      </div>
    </section>
  );
}
