import type { OpeningExperienceId } from './opening-experiences';

/**
 * Explicit, strongly typed video assets and template mapping.
 *
 * Every source, poster, composition and playback mode is written by hand for
 * the asset it belongs to. There is NO hash fallback and NO layout fallback:
 * a template either appears in `VIDEO_TEMPLATE_CONFIGS` or it is image-based.
 */
export type VideoAssetId =
  | 'swanGarden'
  | 'starryNight'
  | 'ivoryBotanical'
  | 'blushEnvelope'
  | 'floralBirds'
  | 'pinkOval'
  | 'ivoryArch'
  | 'gardenPath';

/** How the opening composition frames the film. */
export type VideoComposition = 'full' | 'portrait' | 'arch' | 'envelope' | 'editorial';
/** Scrim strength when copy sits over the film. */
export type VideoOverlay = 'veil' | 'soft' | 'none';
/** Where the invitation typography sits relative to the film. */
export type VideoTypography = 'overlay-center' | 'overlay-bottom' | 'below' | 'editorial-left';
/** `scrub` follows scroll; `ambient` loops quietly while the hero is active. */
export type VideoPlayback = 'scrub' | 'ambient';

export interface VideoAsset {
  id: VideoAssetId;
  name: string;
  /** Desktop rendition. For portrait-only films this is the same file. */
  desktopSrc: string;
  /** Mobile rendition. For portrait-only films this is the same file. */
  mobileSrc: string;
  desktopPoster: string;
  mobilePoster: string;
  desktopRatio: number;
  mobileRatio: number;
  /** Focal point that keeps the subject in frame. */
  desktopPosition: string;
  mobilePosition: string;
  note: string;
}

export const VIDEO_ASSETS: Record<VideoAssetId, VideoAsset> = {
  swanGarden: {
    id: 'swanGarden',
    name: 'Swann Garden',
    desktopSrc: '/media/phones/phone1.mp4',
    mobileSrc: '/media/phones/phone1.mp4',
    desktopPoster: '/posters/swann-garden.jpg',
    mobilePoster: '/posters/swann-garden.jpg',
    desktopRatio: 9 / 16,
    mobileRatio: 9 / 16,
    desktopPosition: 'center 45%',
    mobilePosition: 'center 45%',
    note: 'Arched garden portal with swans gliding on a pond, peach roses and drifting petals.',
  },
  starryNight: {
    id: 'starryNight',
    name: 'Starry Night',
    desktopSrc: '/media/phones/phone2.mp4',
    mobileSrc: '/media/phones/phone2.mp4',
    desktopPoster: '/posters/starry-night.jpg',
    mobilePoster: '/posters/starry-night.jpg',
    desktopRatio: 9 / 16,
    mobileRatio: 9 / 16,
    desktopPosition: 'center 40%',
    mobilePosition: 'center 40%',
    note: 'Deep navy night sky with luminous blue clouds, drifting stars and gold sparkle.',
  },
  ivoryBotanical: {
    id: 'ivoryBotanical',
    name: 'Ivory Botanical',
    desktopSrc: '/media/phones/phone3.mp4',
    mobileSrc: '/media/phones/phone3.mp4',
    desktopPoster: '/posters/ivory-botanical.jpg',
    mobilePoster: '/posters/ivory-botanical.jpg',
    desktopRatio: 9 / 16,
    mobileRatio: 9 / 16,
    desktopPosition: 'center 50%',
    mobilePosition: 'center 50%',
    note: 'Ivory watercolor paper with gold wash, white roses and green leaves painted in around a blank centre.',
  },
  blushEnvelope: {
    id: 'blushEnvelope',
    name: 'Blush Envelope',
    desktopSrc: '/media/phones/phone4.mp4',
    mobileSrc: '/media/phones/phone4.mp4',
    desktopPoster: '/posters/blush-envelope.jpg',
    mobilePoster: '/posters/blush-envelope.jpg',
    desktopRatio: 9 / 16,
    mobileRatio: 9 / 16,
    desktopPosition: 'center 50%',
    mobilePosition: 'center 50%',
    note: 'Blush double doors with embossed floral relief and a gold heart wax seal opening onto paper petals.',
  },
  floralBirds: {
    id: 'floralBirds',
    name: 'Floral Birds',
    desktopSrc: '/media/phones/phone5.mp4',
    mobileSrc: '/media/phones/phone5.mp4',
    desktopPoster: '/posters/floral-birds.jpg',
    mobilePoster: '/posters/floral-birds.jpg',
    desktopRatio: 728 / 1404,
    mobileRatio: 728 / 1404,
    desktopPosition: 'center 45%',
    mobilePosition: 'center 45%',
    note: 'Blush and white floral frame with two small pink birds moving around a blank centre.',
  },
  pinkOval: {
    id: 'pinkOval',
    name: 'Pink Oval',
    desktopSrc: '/media/phones/phone6.mp4',
    mobileSrc: '/media/phones/phone6.mp4',
    desktopPoster: '/posters/pink-oval.jpg',
    mobilePoster: '/posters/pink-oval.jpg',
    desktopRatio: 740 / 1360,
    mobileRatio: 740 / 1360,
    desktopPosition: 'center 50%',
    mobilePosition: 'center 50%',
    note: 'Peach-pink envelope with wax seal opening into a blank oval frame with pink watercolor flowers.',
  },
  ivoryArch: {
    id: 'ivoryArch',
    name: 'Ivory Arch',
    desktopSrc: '/media/phones/phone7.mp4',
    mobileSrc: '/media/phones/phone7.mp4',
    desktopPoster: '/posters/ivory-arch.jpg',
    mobilePoster: '/posters/ivory-arch.jpg',
    desktopRatio: 9 / 16,
    mobileRatio: 9 / 16,
    desktopPosition: 'center 42%',
    mobilePosition: 'center 42%',
    note: 'Ivory minimalist arch frame with gold and beige watercolor leaves around a blank arch.',
  },
  gardenPath: {
    id: 'gardenPath',
    name: 'Garden Path',
    desktopSrc: '/media/intro-desktop.mp4',
    mobileSrc: '/media/intro-mobile.mp4',
    desktopPoster: '/posters/garden-path-desktop.jpg',
    mobilePoster: '/posters/garden-path-mobile.jpg',
    desktopRatio: 16 / 9,
    mobileRatio: 9 / 16,
    desktopPosition: 'center 58%',
    mobilePosition: 'center 45%',
    note: 'Curtained garden path: daytime rendition on desktop, moonlit rendition on mobile. Two different films, not one take.',
  },
};

export interface TemplateVideoConfig {
  templateId: string;
  videoId: VideoAssetId;
  /** Opening experience paired with this template. */
  openingExperience: OpeningExperienceId;
  composition: VideoComposition;
  overlay: VideoOverlay;
  typography: VideoTypography;
  playback: VideoPlayback;
  fallback: 'poster';
  /**
   * Reserved for a template that intentionally wants a second scroll film in
   * addition to the opening film. None of the current templates do, so the
   * same video is never rendered twice on a page.
   */
  scrollFilm?: boolean;
}

function cfg(
  templateId: string,
  videoId: VideoAssetId,
  openingExperience: OpeningExperienceId,
  composition: VideoComposition,
  overlay: VideoOverlay,
  typography: VideoTypography,
  playback: VideoPlayback,
): TemplateVideoConfig {
  return {
    templateId,
    videoId,
    openingExperience,
    composition,
    overlay,
    typography,
    playback,
    fallback: 'poster',
  };
}

const CONFIG_LIST: TemplateVideoConfig[] = [
  // 1 — Swann Garden (legacy + family variations)
  cfg('video-wedding-1', 'swanGarden', 'botanical', 'arch', 'soft', 'below', 'ambient'),
  cfg('video-wedding-1-garden', 'swanGarden', 'botanical', 'arch', 'soft', 'below', 'ambient'),
  cfg('video-wedding-1-arch', 'swanGarden', 'floral', 'arch', 'soft', 'below', 'ambient'),
  // 2 — Starry Night
  cfg('video-wedding-2', 'starryNight', 'cinematic', 'full', 'veil', 'overlay-center', 'scrub'),
  cfg('video-wedding-2-overlay', 'starryNight', 'glass', 'full', 'veil', 'overlay-center', 'scrub'),
  cfg('video-wedding-2-letterpress', 'starryNight', 'royal', 'full', 'veil', 'overlay-center', 'scrub'),
  // 3 — Ivory Botanical
  cfg('video-wedding-3', 'ivoryBotanical', 'botanical', 'portrait', 'soft', 'below', 'ambient'),
  cfg('video-wedding-3-minimal', 'ivoryBotanical', 'minimal', 'portrait', 'none', 'below', 'ambient'),
  cfg('video-wedding-3-timeline', 'ivoryBotanical', 'editorial', 'portrait', 'soft', 'below', 'ambient'),
  // 4 — Blush Envelope
  cfg('video-wedding-4', 'blushEnvelope', 'envelope', 'envelope', 'none', 'below', 'ambient'),
  cfg('video-wedding-4-card', 'blushEnvelope', 'vintage', 'envelope', 'none', 'below', 'ambient'),
  cfg('video-wedding-4-collage', 'blushEnvelope', 'floral', 'envelope', 'soft', 'below', 'ambient'),
  // 5 — Floral Birds
  cfg('video-wedding-5', 'floralBirds', 'floral', 'arch', 'soft', 'overlay-bottom', 'ambient'),
  cfg('video-wedding-5-grid', 'floralBirds', 'editorial', 'arch', 'soft', 'below', 'ambient'),
  cfg('video-wedding-5-arch', 'floralBirds', 'floral', 'arch', 'soft', 'overlay-bottom', 'ambient'),
  // 6 — Pink Oval
  cfg('video-wedding-6', 'pinkOval', 'vintage', 'portrait', 'soft', 'below', 'ambient'),
  cfg('video-wedding-6-index', 'pinkOval', 'minimal', 'portrait', 'none', 'below', 'ambient'),
  cfg('video-wedding-6-ticket', 'pinkOval', 'glass', 'portrait', 'soft', 'below', 'ambient'),
  // 7 — Ivory Arch
  cfg('video-wedding-7', 'ivoryArch', 'minimal', 'arch', 'none', 'below', 'ambient'),
  cfg('video-wedding-7-spine', 'ivoryArch', 'editorial', 'arch', 'none', 'below', 'ambient'),
  cfg('video-wedding-7-band', 'ivoryArch', 'botanical', 'arch', 'soft', 'below', 'ambient'),
  // Cinematic collection — the garden-path pair (desktop day / mobile night)
  cfg('cinematic-1', 'gardenPath', 'cinematic', 'full', 'veil', 'overlay-center', 'scrub'),
  cfg('cinematic-2', 'gardenPath', 'cinematic', 'editorial', 'veil', 'editorial-left', 'scrub'),
  cfg('cinematic-3', 'gardenPath', 'cinematic', 'full', 'veil', 'overlay-center', 'scrub'),
  // Cinematic Wedding new variants
  cfg('cinematic-new-1', 'starryNight', 'royal', 'full', 'veil', 'overlay-center', 'scrub'),
  cfg('cinematic-new-2', 'gardenPath', 'cinematic', 'editorial', 'veil', 'editorial-left', 'scrub'),
];

export const VIDEO_TEMPLATE_CONFIGS: Readonly<Record<string, TemplateVideoConfig>> =
  Object.freeze(
    CONFIG_LIST.reduce<Record<string, TemplateVideoConfig>>((map, item) => {
      map[item.templateId] = item;
      return map;
    }, {}),
  );

export const VIDEO_TEMPLATE_IDS: readonly string[] = Object.freeze(
  CONFIG_LIST.map((item) => item.templateId),
);

export function resolveVideoTemplateConfig(templateId: string): TemplateVideoConfig | undefined {
  return VIDEO_TEMPLATE_CONFIGS[templateId];
}
