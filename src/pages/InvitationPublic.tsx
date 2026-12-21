import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useStudio } from '../state/StudioContext';
import { InvitationOpener } from '../components/three/InvitationOpener';
import { CinematicIntro } from '../components/experience/CinematicIntro';
import { VintageTvInvitation } from '../components/experience/VintageTvInvitation';
import { usesVintageTvExperience } from '../lib/templates/experiences';
import { InvitationExperience } from '../components/experience/InvitationExperience';
import type { RsvpInput } from '../components/experience/RsvpCard';
import { Icon } from '../components/Icon';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { StaticCover } from '../components/three/StaticCover';
import { AppError, getErrorMessage, isOnline, reportError, withRetry } from '../lib/errors';
import { Seo } from '../components/Seo';
import { musicEngine, getTrack } from '../lib/music';
import {
  canUseWebShare,
  copyText,
  safePublicInvitationUrl,
  shareNative,
} from '../lib/qr';
import { resolveRsvpTransport } from '../lib/rsvp';
import { visitorId } from '../lib/visitor';
import { trackProductEvent } from '../lib/product-analytics';
import { isSupabaseConfigured } from '../lib/supabase';
import { resolveOpening } from '../lib/openings';
import { resolveTemplatePhoto } from '../lib/invitation';
import { publicViewOf } from '../lib/publish';
import { absoluteUrl, shareImage, SITE_NAME } from '../lib/site';
import { detectLanguage, t } from '../lib/i18n';
import { formatLongDate } from '../lib/format';
import { useCinematicSequence } from '../lib/cinematic-sequence';
import { useReducedMotion } from '../hooks/useEnvironment';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { fetchGuestByToken, fetchPublicInvitation, insertRsvp, insertView } from '../lib/remote';
import { queueRsvp } from '../lib/pwa-sync';
import type { Guest, Invitation } from '../lib/types';

/**
 * A guest who already opened the cover in this tab should not be asked to open
 * it again on every reload — the invitation is the destination, the cover is a
 * welcome. Session-scoped on purpose: a fresh visit still gets the moment.
 */
const OPENED_PREFIX = 'taklifnoma.opened.';

function deviceClass(): 'mobile' | 'tablet' | 'desktop' {
  const width = window.innerWidth;
  if (width < 640) return 'mobile';
  if (width < 1024) return 'tablet';
  return 'desktop';
}

/**
 * The guest page. Three moments, in order: the cinematic cover, the opening of
 * the envelope/book (3D where the device allows it, a designed 2D cover where it
 * does not), then the invitation itself as one continuous scroll.
 */
export function PublicInvitationPage() {
  const { slug, token } = useParams<{ slug: string; token?: string }>();
  const [searchParams] = useSearchParams();
  // Drafts open only through the editor's explicit preview link.
  const preview = searchParams.get('preview') === '1';
  const { findInvitation, recordView, recordRsvp, settings } = useStudio();
  const localInvitation = slug ? findInvitation(slug) : undefined;

  // One clock for the cover, the 3D opening, the handoff and the reveals.
  const systemReduced = useReducedMotion();
  const reduced =
    settings.motion === 'reduced' || (settings.motion !== 'full' && systemReduced);
  const sequence = useCinematicSequence(reduced);
  const begun = useRef(false);

  // When the opening ends, move keyboard focus into the invitation content.
  useEffect(() => {
    if (sequence.phase !== 'read') return;
    const main = document.querySelector<HTMLElement>('.public-page .xp main');
    main?.focus({ preventScroll: true });
  }, [sequence.phase]);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [shareNote, setShareNote] = useState<string | null>(null);
  const [remoteInvitation, setRemoteInvitation] = useState<Invitation | null>(null);
  const [remoteGuest, setRemoteGuest] = useState<Guest | null>(null);
  const [cloudLoading, setCloudLoading] = useState(() => isSupabaseConfigured && !localInvitation);
  const [cloudError, setCloudError] = useState<string | null>(null);
  const online = useOnlineStatus();

  // A guest on another device has no local copy: read the published row.
  // When this browser already owns the invitation, that local copy is enough.
  useEffect(() => {
    if (!isSupabaseConfigured || !slug || localInvitation) {
      setCloudLoading(false);
      return;
    }
    let active = true;
    setCloudLoading(true);
    withRetry(() => fetchPublicInvitation(slug), {
      attempts: 2,
      baseDelayMs: 700,
      context: { area: 'public-invitation', action: 'fetch' },
    })
      .then((value) => {
        if (active) setRemoteInvitation(value);
      })
      .catch((error: unknown) => {
        if (!active) return;
        setRemoteInvitation(null);
        reportError(error, { area: 'public-invitation', action: 'fetch' });
        // Keep a short technical code for the schema-gap check, but show the
        // standard user message from one place.
        const technical = error instanceof Error ? error.message : 'fetch_failed';
        setCloudError(technical || getErrorMessage(error, 'fetch_failed'));
      })
      .finally(() => {
        if (active) setCloudLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug, online, localInvitation]);

  const loaded = localInvitation ?? remoteInvitation ?? undefined;
  // A published page reads the last published snapshot, never un-published
  // draft edits. Drafts open only with `?preview=1` from the editor.
  const liveView = loaded && !preview && loaded.status === 'published' ? publicViewOf(loaded) : loaded;
  const invitation = liveView && (liveView.status === 'published' || preview) ? liveView : undefined;

  // Personal links resolve through the security-definer RPC, never by dumping
  // the guest table to the browser.
  useEffect(() => {
    if (!isSupabaseConfigured || !slug || !token || !remoteInvitation || localInvitation) return;
    let active = true;
    fetchGuestByToken(slug, token)
      .then((found) => {
        if (!active || !found) return;
        setRemoteGuest({
          id: found.guestId,
          name: found.name,
          token,
          group: found.group,
          seats: found.seats,
          createdAt: new Date().toISOString(),
        });
      })
      .catch((error: unknown) => {
        // Token is deliberately not logged: it is a personal access secret.
        reportError(error, { area: 'public-invitation', action: 'fetch-guest' });
      });
    return () => {
      active = false;
    };
  }, [slug, token, remoteInvitation, localInvitation]);

  const viewed = useRef(false);
  const guest =
    localInvitation?.guests.find((item) => item.token === token) ?? remoteGuest ?? undefined;
  const track = invitation ? getTrack(invitation.music.trackId) : null;
  const hasMusic = Boolean(invitation?.music.enabled && track);

  useEffect(() => {
    if (!invitation || viewed.current) return;
    viewed.current = true;
    recordView(invitation.id, {
      device: deviceClass(),
      guestId: guest?.id ?? null,
      visitorId: visitorId(),
    });
    if (invitation.remoteId && isOnline()) {
      void insertView(invitation.remoteId, {
        device: deviceClass(),
        // Only a server-side guest uuid is valid here; a local guest id is not.
        guestId: remoteGuest?.id ?? null,
        viewerKey: visitorId(),
      }).catch((error: unknown) => {
        // View counting is best effort; the guest page keeps working.
        reportError(error, { area: 'analytics', action: 'insert-view' });
      });
    }
  }, [invitation, guest?.id, recordView]);

  // The engine is the only source of truth for playback: if a start is blocked
  // or a file fails, the page must not keep showing a pause icon.
  useEffect(() => {
    const unsubscribe = musicEngine.subscribe((state) => {
      setMusicPlaying(state.trackId ? state.playing : false);
    });
    return () => {
      unsubscribe();
      musicEngine.pause();
    };
  }, []);

  // Warm the 3D chunk during the cover, so the envelope never starts on an
  // empty stage while the network is still fetching the scene.
  useEffect(() => {
    if (!invitation) return;
    const kind = resolveOpening(invitation);
    if (kind === 'envelope') void import('../components/three/EnvelopeScene');
    if (kind === 'book') void import('../components/three/BookScene');
  }, [invitation]);

  useEffect(() => {
    if (!invitation) return;
    try {
      // A guest who already opened this invitation in this tab goes straight
      // to the page: no second opening action, no repeated cover.
      if (window.sessionStorage.getItem(OPENED_PREFIX + invitation.slug)) {
        begun.current = true;
        sequence.skip();
      }
    } catch {
      /* private mode: the cover simply plays again */
    }
    // The sequence is stable for the page's lifetime.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [invitation?.slug]);

  const markOpened = useCallback(() => {
    if (!invitation) return;
    try {
      window.sessionStorage.setItem(OPENED_PREFIX + invitation.slug, '1');
    } catch {
      /* nothing to remember */
    }
  }, [invitation]);

  const skipSequence = useCallback(() => {
    markOpened();
    sequence.skip();
  }, [markOpened, sequence.skip]);

  // Escape is the keyboard equivalent of the visible skip control.
  useEffect(() => {
    if (sequence.phase === 'idle' || sequence.phase === 'read') return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      skipSequence();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [sequence.phase, skipSequence]);

  // The page stays at the film until the last reveal has landed.
  useEffect(() => {
    if (sequence.phase === 'read') return;
    window.scrollTo(0, 0);
  }, [sequence.phase]);

  const startMusic = useCallback(() => {
    if (!invitation || !invitation.music.enabled || !invitation.music.trackId) return;
    void musicEngine.play(invitation.music.trackId, invitation.music.volume).then((ok) => {
      setMusicPlaying(ok);
      if (ok) return;
      setShareNote(t(detectLanguage(), 'publicMusicBlocked'));
      window.setTimeout(() => setShareNote(null), 3600);
    });
  }, [invitation]);

  const toggleMusic = () => {
    if (musicPlaying) {
      musicEngine.pause();
      setMusicPlaying(false);
      return;
    }
    startMusic();
  };

  const share = async () => {
    if (!invitation) return;
    const language = detectLanguage();
    const showNote = (key: 'shareCopied' | 'shareFailed') => {
      setShareNote(t(language, key));
      window.setTimeout(() => setShareNote(null), 2400);
    };
    const url = invitation.status === 'published' ? safePublicInvitationUrl(invitation.slug) : null;
    if (!url) {
      showNote('shareFailed');
      return;
    }
    const finishCopy = async () => {
      const copied = await copyText(url);
      showNote(copied ? 'shareCopied' : 'shareFailed');
      if (copied) trackProductEvent('share_action', { source: 'public' });
    };
    try {
      if (canUseWebShare()) {
        const shared = await shareNative({
          title: invitation.title,
          text: t(language, 'shareText'),
          url,
        });
        if (shared) {
          trackProductEvent('share_action', { source: 'public' });
          return;
        }
      }
      await finishCopy();
    } catch (error) {
      if ((error as { name?: string } | null)?.name === 'AbortError') return;
      await finishCopy();
    }
  };

  // Answers go through a transport, so a deployed backend only needs an env var
  // (VITE_RSVP_ENDPOINT); the local prototype stays the default.
  const rsvpTransport = useMemo(
    () =>
      resolveRsvpTransport((payload) => {
        recordRsvp(payload.invitationId, {
          guestId: payload.guestId,
          name: payload.name,
          answer: payload.answer,
          seats: payload.seats,
          message: payload.message,
        });
      }),
    [recordRsvp],
  );

  const submitRsvp = async (input: RsvpInput): Promise<{ queued?: boolean } | void> => {
    if (!invitation) return;
    trackProductEvent('rsvp_interaction', { source: invitation.remoteId ? 'cloud' : 'local' });
    let queued = false;
    // Hosted invitation: the answer belongs on the server, so the host sees it
    // on any device. Without a connection it is queued on this device and the
    // guest is told it is pending, not sent.
    if (invitation.remoteId) {
      const remotePayload = {
        // A personal-link answer is tied to the server guest row, so the host
        // sees who answered and cannot count the same link twice.
        guestId: remoteGuest?.id ?? null,
        name: input.name,
        answer: input.answer,
        seats: input.seats,
        message: input.message,
      };
      const enqueue = () => {
        queueRsvp({
          invitationId: invitation.remoteId as string,
          ...remotePayload,
          createdAt: new Date().toISOString(),
        });
        queued = true;
      };
      if (!isOnline()) {
        enqueue();
      } else {
        try {
          await insertRsvp(invitation.remoteId, remotePayload);
        } catch (error) {
          if (error instanceof AppError && (error.kind === 'network' || error.kind === 'offline')) {
            enqueue();
          } else {
            throw error;
          }
        }
      }
    }
    if (localInvitation) {
      await rsvpTransport.submit({ invitationId: localInvitation.id, ...input });
    }
    if (queued) return { queued: true };
  };

  // A draft link without `?preview=1` gets a clear explanation instead of the
  // generic "not found" page. Check the local copy first so a draft never waits
  // for a slow server request just to say it is not published.
  if (!invitation && loaded && loaded.status !== 'published' && !preview) {
    const language = detectLanguage();
    return (
      <div className="public-missing">
        <Seo title={t(language, 'publicUnpublishedSeo')} noindex />
        <span className="monogram-lg">TS</span>
        <span className="eyebrow">{t(language, 'publicUnpublishedKicker')}</span>
        <h1 className="display display--md">{t(language, 'publicUnpublishedTitle')}</h1>
        <p className="lede">{t(language, 'publicUnpublishedText')}</p>
        <Link to="/" className="btn btn--secondary btn--sm">
          {t(language, 'backHome')}
        </Link>
      </div>
    );
  }

  if (!invitation && cloudLoading) {
    return (
      <div className="public-missing" role="status" aria-live="polite">
        <Seo title={t(detectLanguage(), 'commonSeoLoading')} noindex />
        <span className="monogram-lg">TS</span>
        <span className="spinner" />
        <p className="lede">{t(detectLanguage(), 'publicLoading')}</p>
      </div>
    );
  }

  if (!invitation) {
    const language = detectLanguage();
    // A missing table is not a network problem. Say so, because "check your
    // internet" sends the host looking in the wrong place.
    const schemaMissing = Boolean(
      cloudError && /could not find the table|PGRST205|does not exist|schema cache/i.test(cloudError),
    );
    return (
      <div className="public-missing">
        <Seo title={t(language, 'notFoundTitle')} noindex />
        <span className="monogram-lg">TS</span>
        <h1 className="display display--md">
          {!online && !cloudError
            ? t(language, 'publicOfflineTitle')
            : cloudError
              ? t(language, 'errorLoad')
              : t(language, 'notFoundTitle')}
        </h1>
        <p className="lede">
          {!online && !cloudError
            ? t(language, 'publicOfflineText')
            : schemaMissing
              ? t(language, 'publicSchemaText')
              : cloudError
                ? t(language, 'errorNetwork')
                : t(language, 'notFoundText')}
        </p>
        <div className="public-missing__actions">
          {cloudError ? (
            <button type="button" className="btn btn--sm" onClick={() => window.location.reload()}>
              {t(language, 'commonRetry')}
            </button>
          ) : null}
          <Link to="/" className="btn btn--secondary btn--sm">
            {t(language, 'backHome')}
          </Link>
          <Link to="/shablonlar" className="btn btn--ghost btn--sm">
            {t(language, 'publicAllTemplates')}
          </Link>
        </div>
      </div>
    );
  }

  const isDraft = invitation.status !== 'published';
  // A personal link whose token is unknown still opens the public invitation,
  // but says clearly that the guest's name could not be matched.
  const tokenInvalid = Boolean(token) && !guest && (!cloudLoading || Boolean(localInvitation));
  const vintage = usesVintageTvExperience(invitation);
  const openingKind = resolveOpening(invitation);
  // A real 3D scene can follow the timeline's progress; a designed 2D reveal
  // keeps its own short choreography and hands over when it ends.
  const controlled3d = openingKind === 'envelope' || openingKind === 'book';
  const phase = sequence.phase;
  const showIntro = !vintage && (phase === 'idle' || phase === 'cover');
  const showOpener =
    !vintage && (phase === 'cover' || phase === 'opening' || phase === 'hold' || phase === 'handoff');
  const showExperience =
    !vintage && (phase === 'handoff' || phase === 'reveal' || phase === 'read');

  const begin = () => {
    if (begun.current) return;
    begun.current = true;
    markOpened();
    sequence.start();
  };
  const leaveOpening = () => {
    markOpened();
    if (controlled3d) sequence.skip();
    else sequence.finishOpening();
  };

  const language = detectLanguage();
  const names = `${invitation.content.firstName}${
    invitation.content.secondName ? ` ${t(language, 'publicConnector')} ${invitation.content.secondName}` : ''
  }`.trim();
  const shareCover = shareImage(resolveTemplatePhoto(invitation, 'cover'));
  const readableDate = invitation.content.dateISO
    ? formatLongDate(invitation.content.dateISO, language)
    : '';
  const shareDescription =
    [invitation.content.eventTitle, readableDate, invitation.content.venue]
      .filter(Boolean)
      .join(' · ') || invitation.content.message.slice(0, 160);
  const seoTitle = names
    ? `${names} — ${invitation.content.eventTitle || invitation.title}`
    : invitation.content.eventTitle || invitation.title || 'Taklifnoma';
  const canonicalUrl =
    invitation.status === 'published' ? safePublicInvitationUrl(invitation.slug) : null;
  const eventJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: seoTitle,
    startDate: invitation.content.dateISO || undefined,
    description: invitation.content.message.slice(0, 300),
    url: canonicalUrl ?? undefined,
    image: shareCover,
    eventStatus: 'https://schema.org/EventScheduled',
    organizer: { '@type': 'Organization', name: SITE_NAME, url: absoluteUrl('/') },
    location: invitation.content.venue
      ? {
          '@type': 'Place',
          name: invitation.content.venue,
          address: invitation.content.address || undefined,
        }
      : undefined,
  };

  return (
    <div className={`public-page${isDraft ? ' public-page--draft' : ''}`}>
      <Seo
        title={seoTitle}
        description={shareDescription}
        image={shareCover ?? '/images/og-default.jpg'}
        url={canonicalUrl ?? absoluteUrl('/')}
        type="article"
        locale={language}
        noindex={isDraft || preview || Boolean(token)}
        jsonLd={eventJsonLd}
      />

      {tokenInvalid ? (
        <div className="public-token-note" role="status">
          <Icon name="alert" size={14} />
          <span>{t(detectLanguage(), 'publicTokenInvalid')}</span>
          <Link to={`/i/${encodeURIComponent(invitation.slug)}`}>
            {t(detectLanguage(), 'publicTokenGeneral')}
          </Link>
        </div>
      ) : null}

      {vintage ? (
        <ErrorBoundary
          variant="page"
          context="public-vintage-experience"
          resetKeys={[invitation.id]}
          fallback={<StaticCover invitation={invitation} motion={false} reason={t(detectLanguage(), 'publicStaticFallback')} />}
        >
          <VintageTvInvitation
            invitation={invitation}
            guest={guest}
            onRsvp={submitRsvp}
            hasMusic={hasMusic}
            musicPlaying={musicPlaying}
            onToggleMusic={toggleMusic}
            onShare={share}
            shareNote={shareNote}
          />
        </ErrorBoundary>
      ) : null}

      {showIntro ? (
        <CinematicIntro
          key={`${invitation.templateId}:${invitation.id}`}
          invitation={invitation}
          onMusic={startMusic}
          musicPlaying={musicPlaying}
          hasMusic={hasMusic}
          leaving={phase !== 'idle'}
          reduced={reduced}
          onOpen={begin}
        />
      ) : null}

      {showOpener ? (
        <InvitationOpener
          key={`${invitation.templateId}:${openingKind}`}
          invitation={invitation}
          autoStart={!controlled3d}
          progress={controlled3d ? sequence.progress : undefined}
          paused={sequence.paused}
          onTogglePause={sequence.togglePause}
          onOpen={leaveOpening}
        />
      ) : null}

      {!vintage && (phase === 'handoff' || phase === 'reveal') ? (
        <button type="button" className="sequence-skip" onClick={skipSequence}>
          {t(detectLanguage(), 'publicSkip')}
        </button>
      ) : null}

      {showExperience ? (
        <div className="public__enter" style={{ background: invitation.design.palette.paper }}>
          {isDraft ? (
            <div className="public__draft">
              <Icon name="alert" size={14} />
              {t(detectLanguage(), 'draftNotice')}
            </div>
          ) : null}
          <ErrorBoundary
            variant="page"
            context="public-invitation-experience"
            resetKeys={[invitation.id]}
            fallback={<StaticCover invitation={invitation} motion={false} reason={t(detectLanguage(), 'publicStaticFallback')} />}
          >
            <InvitationExperience
              key={`${invitation.templateId}:${invitation.design.layout}`}
              invitation={invitation}
              guest={guest}
              onRsvp={submitRsvp}
              onShare={share}
              shareNote={shareNote}
              musicPlaying={musicPlaying}
              onToggleMusic={toggleMusic}
              hasMusic={hasMusic}
              reveal={sequence.reveal}
              active={phase === 'read'}
              reduced={reduced}
            />
          </ErrorBoundary>
        </div>
      ) : null}
    </div>
  );
}
