import type { Invitation, LayoutId } from './types';
import type { OpeningExperienceId } from './opening-experiences';
import { resolveOpeningExperience } from './opening-experiences';
import {
  VIDEO_ASSETS,
  VIDEO_TEMPLATE_CONFIGS,
  VIDEO_TEMPLATE_IDS,
  resolveVideoTemplateConfig,
  type TemplateVideoConfig,
  type VideoAsset,
  type VideoAssetId,
  type VideoComposition,
  type VideoOverlay,
  type VideoPlayback,
  type VideoTypography,
} from './video-mapping';
import { resolveTemplatePhoto } from './invitation';

export {
  VIDEO_ASSETS,
  VIDEO_TEMPLATE_CONFIGS,
  VIDEO_TEMPLATE_IDS,
  resolveVideoTemplateConfig,
};
export type {
  TemplateVideoConfig,
  VideoAsset,
  VideoAssetId,
  VideoComposition,
  VideoOverlay,
  VideoPlayback,
  VideoTypography,
};

export type VideoSourceKind = 'template' | 'custom' | 'none';

export interface ResolvedVideo {
  /** True only when this invitation really has a film for its opening hero. */
  hasVideo: boolean;
  source: VideoSourceKind;
  /** Asset id, `custom` for host overrides, or null for image-based templates. */
  videoId: VideoAssetId | 'custom' | null;
  videoName: string;
  desktopSrc: string;
  mobileSrc: string;
  desktopPoster: string;
  mobilePoster: string;
  /** Portrait poster used in narrow cards and as image fallback. */
  cardPoster: string;
  /** Template cover photo, always available as a last-resort fallback. */
  fallbackPoster: string;
  composition: VideoComposition;
  overlay: VideoOverlay;
  typography: VideoTypography;
  playback: VideoPlayback | 'still';
  desktopPosition: string;
  mobilePosition: string;
  openingExperience: OpeningExperienceId;
  /** True when the template itself (not a host upload) owns this film. */
  templateFilm: boolean;
}

const IMAGE_COMPOSITION: Record<LayoutId, VideoComposition> = {
  'photo-overlay': 'full',
  'night-gold': 'full',
  'editorial-split': 'editorial',
  'minimal-type': 'editorial',
  'index-list': 'editorial',
  'vertical-spine': 'editorial',
  'duotone-band': 'editorial',
  'program-timeline': 'portrait',
  'classic-frame': 'portrait',
  'floral-arch': 'arch',
  'letterpress': 'envelope',
  'grid-poster': 'portrait',
  'card-qr': 'envelope',
  'ribbon': 'portrait',
  'mosaic-collage': 'portrait',
  'ticket-stub': 'portrait',
};

function customVideo(invitation: Invitation): string {
  const cinematic = invitation.design.cinematic;
  return cinematic?.mobileSrc?.trim() || cinematic?.desktopSrc?.trim() || '';
}

function customPoster(invitation: Invitation): string {
  return invitation.design.cinematic?.poster?.trim() || '';
}

/**
 * The single video resolver for the whole application: gallery card, template
 * detail, editor preview, public opening, hero and published invitation all
 * call this function and receive the same answer.
 *
 * Rules:
 * 1. `cinematic.enabled === false` → no film (image-based opening).
 * 2. A host-uploaded opening film (`design.film.src`) or explicit cinematic
 *    source overrides the template film, in the opening hero — never as a
 *    second section at the bottom.
 * 3. A template listed in `VIDEO_TEMPLATE_CONFIGS` uses its explicit film.
 * 4. Every other template is image-based. No hash, no layout fallback.
 */
export function resolveInvitationVideo(invitation: Invitation): ResolvedVideo {
  const design = invitation.design;
  const fallbackPoster = resolveTemplatePhoto(invitation, 'cover');
  const config = resolveVideoTemplateConfig(invitation.templateId);
  const configAsset = config ? VIDEO_ASSETS[config.videoId] : undefined;
  const experience = config?.openingExperience ?? resolveOpeningExperience(invitation).id;

  const base: ResolvedVideo = {
    hasVideo: false,
    source: 'none',
    videoId: null,
    videoName: '',
    desktopSrc: '',
    mobileSrc: '',
    desktopPoster: fallbackPoster,
    mobilePoster: fallbackPoster,
    cardPoster: fallbackPoster,
    fallbackPoster,
    composition: IMAGE_COMPOSITION[design.layout] ?? 'portrait',
    overlay: 'soft',
    typography: 'below',
    playback: 'still',
    desktopPosition: 'center',
    mobilePosition: 'center',
    openingExperience: experience,
    templateFilm: false,
  };

  if (design.cinematic?.enabled === false) return base;

  const filmSrc = design.film?.src?.trim() ?? '';
  const cinematicSrc = customVideo(invitation);
  const overridePoster = customPoster(invitation) || fallbackPoster;

  // Host-provided opening film. It takes the hero slot and replaces the
  // template film; the generic bottom film block is suppressed.
  if (filmSrc || cinematicSrc) {
    const desktop = filmSrc || design.cinematic?.desktopSrc?.trim() || cinematicSrc;
    const mobile = filmSrc || design.cinematic?.mobileSrc?.trim() || cinematicSrc;
    const poster = overridePoster || configAsset?.desktopPoster || fallbackPoster;
    const composition = config?.composition ?? 'portrait';
    return {
      ...base,
      hasVideo: true,
      source: 'custom',
      videoId: 'custom',
      videoName: design.film?.caption?.trim() || 'Custom film',
      desktopSrc: desktop,
      mobileSrc: mobile,
      desktopPoster: overridePoster || configAsset?.desktopPoster || fallbackPoster,
      mobilePoster: overridePoster || configAsset?.mobilePoster || poster,
      cardPoster: overridePoster || configAsset?.mobilePoster || poster,
      composition,
      overlay: config?.overlay ?? 'soft',
      typography: config?.typography ?? 'below',
      playback: 'ambient',
      desktopPosition: configAsset?.desktopPosition ?? 'center',
      mobilePosition: configAsset?.mobilePosition ?? 'center',
      openingExperience: experience,
      templateFilm: false,
    };
  }

  if (!config || !configAsset) return base;

  return {
    ...base,
    hasVideo: true,
    source: 'template',
    videoId: config.videoId,
    videoName: configAsset.name,
    desktopSrc: configAsset.desktopSrc,
    mobileSrc: configAsset.mobileSrc,
    desktopPoster: configAsset.desktopPoster,
    mobilePoster: configAsset.mobilePoster,
    cardPoster: configAsset.mobilePoster,
    composition: config.composition,
    overlay: config.overlay,
    typography: config.typography,
    playback: config.playback,
    desktopPosition: configAsset.desktopPosition,
    mobilePosition: configAsset.mobilePosition,
    openingExperience: config.openingExperience,
    templateFilm: true,
  };
}

/**
 * Rendering rule for the optional bottom `ScrollFilm` block.
 *
 * The goal is one video location per invitation: if the host uploaded a film
 * (`design.film.src`), `resolveInvitationVideo` already placed it in the opening
 * hero, so it must not be mounted again at the bottom. A separate scroll film
 * is kept only for a template whose explicit config sets `scrollFilm: true`
 * and whose hero is not already playing a film.
 */
export function resolveScrollFilm(
  invitation: Invitation,
  visual: ResolvedVideo = resolveInvitationVideo(invitation),
): string | null {
  const src = invitation.design.film?.src?.trim() ?? '';
  if (!src) return null;
  const config = resolveVideoTemplateConfig(invitation.templateId);
  if (config?.scrollFilm !== true) return null;
  if (visual.hasVideo) return null;
  return src;
}
