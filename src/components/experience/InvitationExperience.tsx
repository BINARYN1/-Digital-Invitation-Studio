import {
  Fragment,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { Link } from 'react-router-dom';
import type { Guest, Invitation, SectionId } from '../../lib/types';
import { initials } from '../../lib/format';
import {
  formatDate,
  formatMonth,
  formatWeekday,
  useLanguage,
  type Language,
} from '../../lib/i18n';
import { safeList, safePhone, safeUrl } from '../../lib/safeUrl';
import { eventTimestamp, experienceVariant, parseIsoDate } from '../../lib/experience';
import { allVenues } from '../../lib/event-timeline';
import { sectionPlan } from '../../lib/templates/blueprint';
import { resolveTemplatePhoto } from '../../lib/invitation';
import { FONTS } from '../../lib/templates/catalog';
import { resolveInvitationVideo, resolveScrollFilm } from '../../lib/designs';
import { OPENING_EXPERIENCES } from '../../lib/opening-experiences';
import { resolveBackdrop } from '../../lib/templates/background';
import { familyOfTemplate } from '../../lib/templates/families';
import { recipeForTemplateId } from '../../lib/templates/identity';
import { darkRomanceKeyOf } from '../../lib/templates/darkRomance';
import { handPaintedKeyOf } from '../../lib/templates/handPainted';
import { unusualShapeKeyOf } from '../../lib/templates/unusualShapes';
import { heritageKeyOf } from '../../lib/templates/heritage';
import { royalKeyOf } from '../../lib/templates/royal';
import { pressedFlowerKeyOf } from '../../lib/templates/pressedFlowers';
import { waxSealKeyOf } from '../../lib/templates/waxSeal';
import { packagingKeyOf } from '../../lib/templates/luxuryPackaging';
import { FamilyMark } from './FamilyMark';
import '../../styles/families.css';
import '../../styles/luxury.css';
import { Icon } from '../Icon';
import { SafeImage } from '../media/SafeImage';
import { useMediaSrc } from '../../hooks/useMediaSrc';
import { Reveal } from './Reveal';
import { Countdown } from './Countdown';
import { CalendarCard } from './CalendarCard';
import { VenueCard } from './VenueCard';
import { ScrollFilm } from './ScrollFilm';
import { CinematicOpening } from './CinematicOpening';
import { InvitationBackdrop } from './InvitationBackdrop';
import { RsvpCard, type RsvpInput } from './RsvpCard';
import { Divider, Hall, Rings } from './Ornaments';
import { useCinematicScroll } from '../../lib/useCinematicScroll';
import { nameSize } from '../../lib/typography';
import { useSmoothScroll } from '../../lib/useSmoothScroll';
import { orderForScript, scriptFor } from '../../lib/cinematic-script';
import { SceneDecor } from './SceneDecor';
import { MusicPlayer } from './MusicPlayer';

interface ExperienceProps {
  invitation: Invitation;
  guest?: Guest;
  onRsvp: (input: RsvpInput) => Promise<{ queued?: boolean } | void> | { queued?: boolean } | void;
  onShare: () => void;
  shareNote: string | null;
  musicPlaying: boolean;
  onToggleMusic: () => void;
  hasMusic: boolean;
  /** Rendered inside a fixed-height preview panel: no pin, no Lenis. */
  embedded?: boolean;
  /** The invitation timeline's reveal step (0 film only … 3 everything). */
  reveal?: number;
  /** The guest may scroll; before this the page stays at the film. */
  active?: boolean;
  /** Prefers reduced motion: no entrances, no film scrub. */
  reduced?: boolean;
}

function calendarStamp(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}T${pad(
    date.getHours(),
  )}${pad(date.getMinutes())}00`;
}

/** A working "add to calendar" link — Google Calendar, no library needed. */
function googleCalendarUrl(invitation: Invitation, start: Date): string {
  const end = new Date(start.getTime() + 4 * 60 * 60 * 1000);
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `${invitation.content.firstName}${invitation.content.secondName ? ` va ${invitation.content.secondName}` : ''} — ${invitation.content.eventTitle}`,
    dates: `${calendarStamp(start)}/${calendarStamp(end)}`,
    details: invitation.content.message.slice(0, 400),
    location: [invitation.content.venue, invitation.content.address].filter(Boolean).join(', '),
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

/**
 * The guest-facing invitation itself. One page, one continuous read: the film,
 * the letter, the date, the programme, the place, RSVP. Every line comes from
 * the invitation record, so the editor, the preview and the published page
 * show the same content. The order and visibility of the blocks come from the
 * template blueprint; the film and the room come from the template.
 */
export function InvitationExperience({
  invitation,
  guest,
  onRsvp,
  onShare,
  shareNote,
  musicPlaying,
  onToggleMusic,
  hasMusic,
  embedded = false,
  reveal = 3,
  active = true,
  reduced = false,
}: ExperienceProps) {
  const { language, setLanguage, tr } = useLanguage();
  const [giftCopied, setGiftCopied] = useState(false);
  const [rsvpInView, setRsvpInView] = useState(false);
  const [viewer, setViewer] = useState<number | null>(null);
  const mainRef = useRef<HTMLElement>(null);
  const viewerRef = useRef<HTMLDivElement>(null);
  const viewerCloseRef = useRef<HTMLButtonElement>(null);
  const viewerReturnRef = useRef<HTMLElement | null>(null);
  const variant = experienceVariant(invitation);
  const recipe = recipeForTemplateId(invitation.templateId, invitation.design.layout);
  // The seven film families share this page engine; the family number drives
  // the signature mark and the small structural accents of the collection.
  const family = familyOfTemplate(invitation.templateId);
  const darkRomance = darkRomanceKeyOf(invitation.templateId);
  const handPainted = handPaintedKeyOf(invitation.templateId);
  const unusualShape = unusualShapeKeyOf(invitation.templateId);
  const heritage = heritageKeyOf(invitation.templateId);
  const royal = royalKeyOf(invitation.templateId);
  const pressedFlower = pressedFlowerKeyOf(invitation.templateId);
  const waxSeal = waxSealKeyOf(invitation.templateId);
  const luxuryPackaging = packagingKeyOf(invitation.templateId);
  const script = family ? scriptFor(family) : null;
  useCinematicScroll(mainRef, script?.reveal ?? 'rise');
  useSmoothScroll(!embedded && active);
  const { content, design } = invitation;
  const custom = design.custom ?? {};
  const showCountdown = custom.countdown !== false;
  const gallery = safeList(content.gallery, 'image');
  const secondaryPoster = useMediaSrc(resolveTemplatePhoto(invitation, 'secondary'));

  // Photo viewer: Escape closes, arrows walk the set. Focus returns to the
  // gallery button because the overlay is unmounted, not hidden.
  const closeViewer = () => {
    setViewer(null);
    window.setTimeout(() => viewerReturnRef.current?.focus(), 0);
  };

  useEffect(() => {
    if (viewer === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setViewer(null);
        window.setTimeout(() => viewerReturnRef.current?.focus(), 0);
        return;
      }
      if (event.key === 'ArrowRight') setViewer((index) => (index === null ? null : (index + 1) % gallery.length));
      if (event.key === 'ArrowLeft') setViewer((index) => (index === null ? null : (index - 1 + gallery.length) % gallery.length));
      if (event.key === 'Tab') {
        const root = viewerRef.current;
        if (!root) return;
        const nodes = Array.from(
          root.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'),
        );
        if (nodes.length === 0) return;
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    window.setTimeout(() => viewerCloseRef.current?.focus(), 0);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [viewer, gallery.length]);

  const event = useMemo(() => parseIsoDate(content.dateISO), [content.dateISO]);
  const target = useMemo(
    () => eventTimestamp(content.dateISO, content.timeText),
    [content.dateISO, content.timeText],
  );
  // One resolver feeds the gallery, the detail page, the editor preview, the
  // cover and this hero. A template with no explicit film stays image-based.
  const visual = useMemo(() => resolveInvitationVideo(invitation), [invitation]);
  const openingExperience = OPENING_EXPERIENCES[visual.openingExperience];
  const backdrop = useMemo(() => resolveBackdrop(invitation), [invitation]);
  // The opening hero owns the host-provided film too. The bottom `film` block
  // is only preserved for a template that explicitly requests a separate
  // scroll film and is not already playing that film in the hero.
  const scrollFilmSrc = resolveScrollFilm(invitation, visual) ?? '';
  const allowScrollFilm = Boolean(scrollFilmSrc);

  const message =
    language === 'ru'
      ? content.messageRu || content.message
      : language === 'en'
        ? content.messageEn || content.message
        : content.message;

  const paragraphs = message
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);

  const giftCard = (content.giftCard ?? '').trim();
  const giftHolder = (content.giftHolder ?? '').trim();
  const giftNote = (content.giftNote ?? '').trim();

  const copyGiftCard = async () => {
    try {
      await navigator.clipboard.writeText(giftCard.replace(/\s/g, ''));
      setGiftCopied(true);
      window.setTimeout(() => setGiftCopied(false), 2200);
    } catch {
      setGiftCopied(false);
    }
  };
  const monogram = initials(content.firstName, content.secondName);
  const calendarHref = event ? googleCalendarUrl(invitation, event) : null;
  const names = `${content.firstName}${content.secondName ? ` ${tr('publicConnector')} ${content.secondName}` : ''}`;
  const dateText = formatDate(content.dateISO, language);
  const weekdayText = formatWeekday(content.dateISO, language);

  const style = {
    '--xp-display': FONTS[design.font].family,
    '--xp-paper': design.palette.paper,
    '--xp-ink': design.palette.ink,
    '--xp-muted': design.palette.muted,
    '--xp-line': design.palette.line,
    '--xp-accent': design.palette.accent,
    '--xp-surface': design.palette.surface,
  } as CSSProperties;

  // Every block is built once; the blueprint decides the order and what shows.
  const blocks: Record<SectionId, ReactNode> = {
    letter: (
      <section className="xp-letter">
        <Reveal className="xp-letter__inner">
          <span className="xp-eyebrow">{tr('invitation')}</span>
          {guest ? (
            <p className="xp-letter__guest">
              {tr('dear')} {guest.name},
            </p>
          ) : null}
          {paragraphs.length > 0 ? (
            <div className="xp-letter__text">
              {paragraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
          ) : (
            <p className="xp-letter__guest">
              {tr('publicFallbackLetter')}
            </p>
          )}
          <span className="xp-letter__mark" aria-hidden="true">
            {monogram}
          </span>

          {gallery.length > 0 ? (
            <div className="xp-gallery">
              {gallery.map((src, index) => (
                <figure key={`${index}-${src.slice(-12)}`} className="xp-gallery__item">
                  <button
                    type="button"
                    onClick={() => {
                      viewerReturnRef.current = document.activeElement as HTMLElement | null;
                      setViewer(index);
                    }}
                    aria-label={`${index + 1} ${tr('openPhoto')}`}
                  >
                    <SafeImage src={src} alt={`${tr('galleryPhoto')} ${index + 1}`} loading="lazy" />
                  </button>
                </figure>
              ))}
            </div>
          ) : null}

          {content.firstParents || content.secondParents ? (
            <div className="xp-letter__hosts">
              {content.firstParents ? (
                <div>
                  <span className="xp-eyebrow">{tr('hostsFrom')}</span>
                  <p>{content.firstParents}</p>
                </div>
              ) : null}
              {content.secondParents ? (
                <div>
                  <span className="xp-eyebrow">{tr('hostsSecond')}</span>
                  <p>{content.secondParents}</p>
                </div>
              ) : null}
            </div>
          ) : null}

          <Divider className="xp-letter__divider" />
        </Reveal>
      </section>
    ),
    date: (
      <section className="xp-date">
        <Reveal className="xp-date__inner">
          <div className="xp-date__head">
            <span className="xp-eyebrow">{tr('date')}</span>
            {event ? (
              <p className="xp-date__big">
                <span className="xp-date__day">{event.getDate()}</span>
                <span className="xp-date__month">
                  {formatMonth(event.getMonth(), language)}
                  <em>{event.getFullYear()}</em>
                </span>
              </p>
            ) : null}
            <p className="xp-date__sub">
              {weekdayText}
              {content.timeText ? ` · ${content.timeText}` : ''}
            </p>
            {content.ceremony?.trim() || content.reception?.trim() ? (
              <dl className="xp-date__events">
                {content.ceremony?.trim() ? (
                  <div>
                    <dt>{tr('ceremony')}</dt>
                    <dd>{content.ceremony}</dd>
                  </div>
                ) : null}
                {content.reception?.trim() ? (
                  <div>
                    <dt>{tr('reception')}</dt>
                    <dd>{content.reception}</dd>
                  </div>
                ) : null}
              </dl>
            ) : null}
          </div>

          <div className="xp-date__grid">
                          <CalendarCard iso={content.dateISO} />

            <div className="xp-date__side">
              {showCountdown ? <Countdown target={target} /> : null}
              <Rings />
              {calendarHref ? (
                <a
                  className="xp-btn xp-btn--solid xp-btn--block"
                  href={calendarHref}
                  target="_blank"
                  rel="noreferrer"
                >
                  <Icon name="calendar" size={15} />
                  {tr('addToCalendar')}
                </a>
              ) : null}
              {content.dressCode ? (
                <div className="xp-dress">
                  <span className="xp-eyebrow">{tr('dressCode')}</span>
                  <p>{content.dressCode}</p>
                </div>
              ) : null}
            </div>
          </div>
        </Reveal>
      </section>
    ),
    program:
      content.program.length > 0 ? (
        <section className="xp-program">
          <Reveal className="xp-program__inner">
            <div className="xp-program__head">
              <span className="xp-eyebrow">{tr('dayProgram')}</span>
              <h2 className="xp-title">{tr('schedule')}</h2>
            </div>
            <div className="xp-program__days">
              {(() => {
                const venues = allVenues(invitation);
                const venueName = (id?: string) => venues.find((entry) => entry.id === id)?.name;
                const days = Array.from(new Set(content.program.map((item) => (item.day ?? '').trim()).filter(Boolean)));
                const groups = days.length > 0 ? days : [''];
                return groups.map((day) => {
                  const items = content.program.filter((item) => (item.day ?? '').trim() === day);
                  return (
                    <div key={day || 'all'} className="xp-program__day">
                      {day ? <h3 className="xp-program__day-title">{day}</h3> : null}
                      <ol className="xp-program__list">
                        {items.map((item, index) => (
                          <li key={item.id} className="xp-program__item">
                            <span className="xp-program__time">
                              {item.time || '—'}
                              {item.endTime ? ` – ${item.endTime}` : ''}
                            </span>
                            <span className="xp-program__dot" aria-hidden="true" />
                            <div className="xp-program__body">
                              <span className="xp-program__title">
                                {item.icon ? `${item.icon} ` : ''}
                                {item.title || `${tr('step')} ${index + 1}`}
                              </span>
                              {item.note ? <span className="xp-program__note">{item.note}</span> : null}
                              {venueName(item.venueId) ? (
                                <span className="xp-program__note">{venueName(item.venueId)}</span>
                              ) : null}
                            </div>
                          </li>
                        ))}
                      </ol>
                    </div>
                  );
                });
              })()}
            </div>
          </Reveal>
        </section>
      ) : null,
    venue: (
      <section className="xp-place">
        <Reveal className="xp-place__inner">
          <div className="xp-place__head">
            <Hall className="xp-place__hall" />
            <span className="xp-eyebrow">{tr('place')}</span>
            <h2 className="xp-title">{tr('venue')}</h2>
          </div>
          {(content.venues && content.venues.length > 0
            ? content.venues
            : [{ id: 'primary', name: content.venue, address: content.address }]
          ).map((venue) => (
            <VenueCard
              key={venue.id}
              venue={venue.name}
              address={venue.address}
              lat={venue.lat}
              lng={venue.lng}
              mapUrl={venue.mapUrl}
              image="/images/venue.jpg"
              language={language}
            />
          ))}
        </Reveal>
      </section>
    ),
    film: allowScrollFilm ? (
      <ScrollFilm
        src={scrollFilmSrc}
        poster={secondaryPoster}
        caption={design.film?.caption?.trim() || undefined}
      />
    ) : null,
    gift: giftCard ? (
      <section className="xp-gift">
        <Reveal className="xp-gift__inner">
          <span className="xp-eyebrow">{tr('gift')}</span>
          <h2 className="xp-title">{tr('giftInstead')}</h2>
          {giftNote ? <p className="xp-lede">{giftNote}</p> : null}

          <div className="xp-gift__card">
            <span className="xp-gift__label">{tr('recipient')}</span>
            <p className="xp-gift__holder">{giftHolder || '—'}</p>
            <span className="xp-gift__label">{tr('cardNumber')}</span>
            <p className="xp-gift__number">{giftCard}</p>
            <button type="button" className="xp-btn xp-btn--block" onClick={copyGiftCard}>
              <Icon name={giftCopied ? 'check' : 'copy'} size={15} />
              {giftCopied ? tr('copied') : tr('copyNumber')}
            </button>
            <span className="visually-hidden" role="status" aria-live="polite">
              {giftCopied ? tr('copied') : ''}
            </span>
          </div>
        </Reveal>
      </section>
    ) : null,
    rsvp: (
      <section className="xp-rsvp-section" id="rsvp">
        <Reveal className="xp-rsvp-inner">
          <div className="xp-rsvp-head">
            <span className="xp-eyebrow">{tr('rsvpThanks')}</span>
            <h2 className="xp-title">
              {guest ? `${tr('dear')} ${guest.name},` : tr('rsvpTitle')}
            </h2>
            <p className="xp-lede">{tr('rsvpLede')}</p>
          </div>
          <RsvpCard
            guest={guest}
            language={language}
            onSubmit={onRsvp}
            storageKey={`taklifnoma.rsvp.${invitation.id}.${guest?.id ?? 'guest'}`}
            preview={embedded}
          />
        </Reveal>
      </section>
    ),
  };

  // The floating RSVP button must not cover the form it points to.
  useEffect(() => {
    const section = document.getElementById('rsvp');
    if (!section) return;
    const observer = new IntersectionObserver(
      (entries) => setRsvpInView(entries[0]?.isIntersecting ?? false),
      { rootMargin: '0px 0px -35% 0px' },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  const plan = sectionPlan(invitation);
  const enabled = plan.filter((section) => section.enabled && blocks[section.id]);
  // A film family reads its own scene order; other templates keep the layout's.
  const visible = script ? orderForScript(enabled, script) : enabled;
  const rsvpEnabled = plan.some((section) => section.id === 'rsvp' && section.enabled);

  return (
    <div
      className={[
        'xp',
        `xp--${variant}`,
        'xp--film',
        'has-scene',
        design.palette.dark ? 'is-dark' : '',
        `xp--type-${custom.textScale ?? 'base'}`,
        `xp--align-${custom.align ?? 'template'}`,
        `xp--space-${custom.spacing ?? 'cozy'}`,
        `xp--border-${custom.border ?? 'template'}`,
        `xp--motion-${custom.motion ?? 'full'}`,
        `xp--photo-${custom.imagePosition ?? 'center'}`,
        recipe ? `xp--v-${recipe.variant}` : '',
        recipe ? `xp--tp-${recipe.typography}` : '',
        recipe ? `xp--ph-${recipe.photoPlacement}` : '',
        recipe ? `xp--orn-${recipe.ornament}` : '',
        family ? `xp--family-${family}` : '',
        darkRomance ? `xp--dr-${darkRomance}` : '',
        handPainted ? `xp--hp-${handPainted}` : '',
        unusualShape ? `xp--ue-${unusualShape}` : '',
        heritage ? `xp--hz-${heritage}` : '',
        royal ? `xp--ry-${royal}` : '',
        pressedFlower ? `xp--pf-${pressedFlower}` : '',
        waxSeal ? `xp--wx-${waxSeal}` : '',
        luxuryPackaging ? `xp--lp-${luxuryPackaging}` : '',
      ]
        .filter(Boolean)
        .join(' ')}
      data-font={design.font}
      data-template={invitation.templateId}
      data-component={recipe?.component ?? variant}
      data-variant={recipe?.variant ?? 'a'}
      data-film={visual.videoId ?? 'none'}
      data-video-source={visual.source}
      data-experience={openingExperience.id}
      data-composition={visual.composition}
      data-family={family || undefined}
      data-dr={darkRomance}
      data-hp={handPainted}
      data-ue={unusualShape}
      data-hz={heritage}
      data-ry={royal}
      data-pf={pressedFlower}
      data-wx={waxSeal}
      data-lp={luxuryPackaging}
      data-name-size={nameSize(content.firstName, content.secondName)}
      style={style}
      id="top"
    >
      <InvitationBackdrop plan={backdrop} />
      {script ? <SceneDecor kind={script.decor} /> : null}

      <header className="xp-bar">
        {embedded ? (
          <span className="xp-bar__mark" aria-hidden="true">
            {monogram}
          </span>
        ) : (
          <a className="xp-bar__mark" href="#top" aria-label={tr('publicBackTop')}>
            {monogram}
          </a>
        )}
        <span className="xp-bar__title">{names}</span>
        <div className="xp-bar__tools">
          {hasMusic ? (
            <MusicPlayer
              trackId={invitation.music.trackId}
              initialVolume={invitation.music.volume}
              playing={musicPlaying}
              onToggle={onToggleMusic}
            />
          ) : null}
          {!embedded ? (
            <button
              type="button"
              className="xp-icon"
              onClick={onShare}
              aria-label={tr('share')}
              title={tr('share')}
            >
              <Icon name="share" size={16} />
            </button>
          ) : null}
        </div>
      </header>

      {shareNote ? (
        <div className="xp-toast" role="status" aria-live="polite">
          {shareNote}
        </div>
      ) : null}

      <main ref={mainRef} tabIndex={-1}>
        <span className="visually-hidden">{tr('invitation')}: {names}</span>
        <CinematicOpening
          key={`${invitation.templateId}:${visual.videoId ?? 'none'}:${visual.source}:${visual.composition}`}
          visual={visual}
          palette={design.palette}
          displayFont={FONTS[design.font].family}
          reveal={reveal}
          active={active}
          reduced={reduced}
          kicker={content.eventTitle}
          firstName={content.firstName}
          secondName={content.secondName || undefined}
          monogram={monogram}
          dateText={dateText}
          timeText={content.timeText || undefined}
          venue={content.venue || undefined}
          intro={script?.intro}
          scrollHint={tr('scrollHint')}
          family={family}
          embedded={embedded}
        />

        {visible.map((section) => (
          <Fragment key={section.id}>{blocks[section.id]}</Fragment>
        ))}

        {script ? (
          <section className="xp-closing" aria-label={script.title}>
            <span className="xp-eyebrow">{script.title}</span>
            <p className="xp-closing__line">
              {script.closing.split(' ').map((word, index) => (
                <span key={`${word}-${index}`} className="xp-closing__word">
                  {word}
                </span>
              ))}
            </p>
            <span className="xp-closing__meta">
              {names} · {dateText}
            </span>
          </section>
        ) : null}

        <footer className="xp-foot">
          <Rings className="xp-foot__rings" />
          {family ? <FamilyMark family={family} className="xp-foot__family" /> : null}
          <span className="xp-foot__mark" aria-hidden="true">
            {monogram}
          </span>
          <p className="xp-foot__names">{names}</p>
          <p className="xp-foot__meta">
            {dateText}
            {content.venue ? ` · ${content.venue}` : ''}
          </p>
          {content.closing?.trim() ? (
            <p className="xp-foot__closing">{content.closing}</p>
          ) : null}

          {content.contacts.length > 0 ? (
            <ul className="xp-foot__contacts">
              {content.contacts.map((contact) => {
                const phone = safePhone(contact.phone);
                return (
                  <li key={contact.id}>
                    <span>{contact.name || tr('publicContact')}</span>
                    {phone ? <a href={`tel:${phone}`}>{contact.phone}</a> : <span>{contact.phone}</span>}
                  </li>
                );
              })}
            </ul>
          ) : null}

          <div className="xp-lang" role="group" aria-label={tr('language')}>
            {(['uz', 'ru', 'en'] as Language[]).map((code) => (
              <button
                key={code}
                type="button"
                className={`xp-lang__item${language === code ? ' is-active' : ''}`}
                aria-pressed={language === code}
                onClick={() => setLanguage(code)}
              >
                {code.toUpperCase()}
              </button>
            ))}
          </div>

          <p className="xp-foot__credit">
            {embedded ? <span>Taklifnoma Studio</span> : <Link to="/">Taklifnoma Studio</Link>}{' '}
            {tr('madeWith')}
          </p>
        </footer>
      </main>

      {rsvpEnabled && !rsvpInView && !embedded ? (
        <a className="xp-cta" href="#rsvp">
          <Icon name="heart" size={14} />
          RSVP
        </a>
      ) : null}

      {viewer !== null && gallery[viewer] ? (
        <div
          ref={viewerRef}
          className="photoview"
          role="dialog"
          aria-modal="true"
          aria-label={`${tr('galleryPhoto')} — ${viewer + 1} / ${gallery.length}`}
        >
          <div className="photoview__bar">
            <span className="photoview__count">
              {viewer + 1} / {gallery.length}
            </span>
            <button
              ref={viewerCloseRef}
              type="button"
              className="photoview__close"
              onClick={closeViewer}
              aria-label={tr('closePhoto')}
            >
              <Icon name="close" size={18} />
            </button>
          </div>
          <div className="photoview__stage">
            <SafeImage
              src={safeUrl(gallery[viewer], 'image') ?? ''}
              alt={`${tr('galleryPhoto')} ${viewer + 1}`}
              loading="eager"
            />
          </div>
          <div className="photoview__foot">
            <button
              type="button"
              className="photoview__nav"
              onClick={() => setViewer((viewer - 1 + gallery.length) % gallery.length)}
              aria-label={tr('prevPhoto')}
            >
              <Icon name="arrow-left" size={17} />
            </button>
            <button
              type="button"
              className="photoview__nav"
              onClick={() => setViewer((viewer + 1) % gallery.length)}
              aria-label={tr('nextPhoto')}
            >
              <Icon name="arrow-right" size={17} />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
