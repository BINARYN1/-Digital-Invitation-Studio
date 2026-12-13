import type { CinematicConfig, Invitation } from './types';
import { mapLinks } from './experience';

/**
 * The universal invitation film that ships with the studio: one 16:9 desktop
 * rendition and one 9:16 portrait rendition, cut from the same take so the
 * guest sees the same story on any device.
 */
export const UNIVERSAL_FILM = {
  desktopSrc: '/media/intro-desktop.mp4',
  mobileSrc: '/media/intro-mobile.mp4',
  poster: '/images/cinematic/scene-couple.jpg',
} as const;

export const DEFAULT_CINEMATIC: CinematicConfig = {
  enabled: true,
  ...UNIVERSAL_FILM,
  rsvpLabel: 'Tashrifni tasdiqlash',
};

/**
 * Merges the studio defaults with whatever the host configured. An invitation
 * that never touched the cinematic block still opens with the universal film,
 * and an explicit `enabled: false` returns to the plain editorial cover.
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
