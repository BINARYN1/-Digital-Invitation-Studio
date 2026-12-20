import type { CinematicConfig, Invitation } from './types';
import { mapLinks } from './experience';

/**
 * The studio's garden-path pair. The desktop and mobile files are two
 * different renditions (day on desktop, moonlit night on mobile), so each has
 * its own poster generated from its real first frame. The legacy WebM in
 * `public/media` is a different film and is not used as a fallback.
 */
export const UNIVERSAL_FILM = {
  desktopSrc: '/media/intro-desktop.mp4',
  mobileSrc: '/media/intro-mobile.mp4',
  poster: '/posters/garden-path-desktop.jpg',
} as const;

export const DEFAULT_CINEMATIC: CinematicConfig = {
  enabled: true,
  ...UNIVERSAL_FILM,
  rsvpLabel: 'Tashrifni tasdiqlash',
};

/**
 * Merges the studio defaults with whatever the host configured. This helper
 * is kept for the legacy cinematic type; the invitation opening itself reads
 * `resolveInvitationVideo`, where only explicitly mapped templates receive a
 * film and `enabled: false` returns the image-based opening.
 */
export function resolveCinematic(invitation: Invitation): CinematicConfig {
  const overrides = invitation.design.cinematic ?? {};
  const venue = invitation.content.venue.trim();
  const address = invitation.content.address.trim();
  const derivedMap = mapLinks(venue, address).google;

  return {
    enabled: overrides.enabled ?? DEFAULT_CINEMATIC.enabled,
    desktopSrc: overrides.desktopSrc?.trim() || UNIVERSAL_FILM.desktopSrc,
    mobileSrc: overrides.mobileSrc?.trim() || UNIVERSAL_FILM.mobileSrc,
    poster: overrides.poster?.trim() || UNIVERSAL_FILM.poster,
    rsvpLabel: overrides.rsvpLabel?.trim() || DEFAULT_CINEMATIC.rsvpLabel,
    mapUrl: overrides.mapUrl?.trim() || (venue || address ? derivedMap : undefined),
  };
}
