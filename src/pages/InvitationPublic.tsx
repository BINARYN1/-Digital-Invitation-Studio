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
import { Seo } from '../components/Seo';
import { musicEngine, getTrack } from '../lib/music';
import { publicInvitationUrl } from '../lib/qr';
import { resolveRsvpTransport } from '../lib/rsvp';
import { visitorId } from '../lib/visitor';
import { isSupabaseConfigured } from '../lib/supabase';
import { resolveOpening } from '../lib/openings';
import { resolveTemplatePhoto } from '../lib/invitation';
import { absoluteUrl, shareImage, SITE_NAME } from '../lib/site';
import { detectLanguage, t } from '../lib/i18n';
import { useCinematicSequence } from '../lib/cinematic-sequence';
import { useReducedMotion } from '../hooks/useEnvironment';
import { fetchGuestByToken, fetchPublicInvitation, insertRsvp, insertView } from '../lib/remote';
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
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [shareNote, setShareNote] = useState<string | null>(null);
  const [remoteInvitation, setRemoteInvitation] = useState<Invitation | null>(null);
  const [remoteGuest, setRemoteGuest] = useState<Guest | null>(null);
  const [cloudLoading, setCloudLoading] = useState(isSupabaseConfigured);
  const [cloudError, setCloudError] = useState(false);

  // A guest on another device has no local copy: read the published row.
  useEffect(() => {
    if (!isSupabaseConfigured || !slug) {
      setCloudLoading(false);
      return;
    }
    let active = true;
    setCloudLoading(true);
    fetchPublicInvitation(slug)
      .then((value) => {
        if (active) setRemoteInvitation(value);
      })
      .catch(() => {
        if (!active) return;
        setRemoteInvitation(null);
        setCloudError(true);
      })
      .finally(() => {
        if (active) setCloudLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  const loaded = localInvitation ?? remoteInvitation ?? undefined;
  // A private draft is not a public page. It opens only with `?preview=1`,
  // which the editor adds to its own preview links.
  const invitation = loaded && (loaded.status === 'published' || preview) ? loaded : undefined;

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
      .catch(() => undefined);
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
    if (invitation.remoteId) {
      void insertView(invitation.remoteId, {
        device: deviceClass(),
        guestId: null,
        viewerKey: visitorId(),
      }).catch(() => undefined);
    }
  }, [invitation, guest?.id, recordView]);

  useEffect(() => () => musicEngine.pause(), []);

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

  // The page stays at the film until the last reveal has landed.
  useEffect(() => {
    if (sequence.phase === 'read') return;
    window.scrollTo(0, 0);
  }, [sequence.phase]);

  const startMusic = useCallback(() => {
    if (!invitation || !invitation.music.enabled || !invitation.music.trackId) return;
    void musicEngine
      .play(invitation.music.trackId, invitation.music.volume)
      .then((ok) => setMusicPlaying(ok));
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
    const url = publicInvitationUrl(invitation.slug);
    try {
      if (navigator.share) {
        await navigator.share({ title: invitation.title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setShareNote(t(language, 'shareCopied'));
      window.setTimeout(() => setShareNote(null), 2400);
    } catch {
      setShareNote(t(language, 'shareCopied'));
      window.setTimeout(() => setShareNote(null), 2400);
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

  const submitRsvp = async (input: RsvpInput) => {
    if (!invitation) return;
    // Hosted invitation: the answer belongs on the server, so the host sees it
    // on any device. The local copy (if this device is the host) keeps its own
    // record through the existing transport.
    if (invitation.remoteId) {
      await insertRsvp(invitation.remoteId, {
        guestId: guest?.id ?? null,
        name: input.name,
        answer: input.answer,
        seats: input.seats,
        message: input.message,
      });
    }
    if (localInvitation) {
      await rsvpTransport.submit({ invitationId: localInvitation.id, ...input });
    }
  };

  if (!invitation && cloudLoading) {
    return (
      <div className="public-missing" role="status" aria-live="polite">
        <Seo title="Yuklanmoqda — Taklifnoma Studio" />
        <span className="spinner" />
        <p className="lede">Taklifnoma yuklanmoqda…</p>
      </div>
    );
  }

  if (!invitation) {
    const language = detectLanguage();
    return (
      <div className="public-missing">
        <Seo title={t(language, 'notFoundTitle')} noindex />
        <span className="monogram-lg">TS</span>
        <h1 className="display display--md">
          {cloudError ? t(language, 'errorLoad') : t(language, 'notFoundTitle')}
        </h1>
        <p className="lede">
          {cloudError ? t(language, 'errorNetwork') : t(language, 'notFoundText')}
        </p>
        {cloudError ? (
          <button type="button" className="btn btn--sm" onClick={() => window.location.reload()}>
            {t(language, 'backHome')}
          </button>
        ) : null}
        <Link to="/" className="btn btn--secondary btn--sm">
          {t(language, 'backHome')}
        </Link>
      </div>
    );
  }

  const isDraft = invitation.status !== 'published';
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

  const names = `${invitation.content.firstName}${
    invitation.content.secondName ? ` va ${invitation.content.secondName}` : ''
  }`;
  const shareCover = shareImage(resolveTemplatePhoto(invitation, 'cover'));
  const shareDescription =
    [invitation.content.eventTitle, invitation.content.dateISO, invitation.content.venue]
      .filter(Boolean)
      .join(' · ') || invitation.content.message.slice(0, 160);
  const eventJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: `${names} — ${invitation.content.eventTitle}`,
    startDate: invitation.content.dateISO || undefined,
    description: invitation.content.message.slice(0, 300),
    url: absoluteUrl(`/i/${invitation.slug}`),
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
        title={`${names} — ${invitation.content.eventTitle}`}
        description={shareDescription}
        image={shareCover ?? '/images/og-default.jpg'}
        url={absoluteUrl(`/i/${invitation.slug}`)}
        type="article"
        locale={detectLanguage()}
        noindex={isDraft}
        jsonLd={eventJsonLd}
      />

      {vintage ? (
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
      ) : null}

      {showIntro ? (
        <CinematicIntro
          invitation={invitation}
          onMusic={startMusic}
          musicPlaying={musicPlaying}
          hasMusic={hasMusic}
          leaving={phase !== 'idle'}
          onOpen={begin}
        />
      ) : null}

      {showOpener ? (
        <InvitationOpener
          invitation={invitation}
          autoStart={!controlled3d}
          progress={controlled3d ? sequence.progress : undefined}
          paused={sequence.paused}
          onTogglePause={sequence.togglePause}
          onOpen={leaveOpening}
        />
      ) : null}

      {showExperience ? (
        <div className="public__enter" style={{ background: invitation.design.palette.paper }}>
          {isDraft ? (
            <div className="public__draft">
              <Icon name="alert" size={14} />
              Bu taklifnoma hali nashr etilmagan — ko&apos;rinish faqat sinov uchun.
            </div>
          ) : null}
          <InvitationExperience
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
        </div>
      ) : null}
    </div>
  );
}
