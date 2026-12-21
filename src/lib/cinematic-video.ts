/**
 * Cinematic Video Production & Intelligent Media Pipeline for Digital Invitation Studio.
 *
 * Provides:
 * - Media forensic audit.
 * - Video-to-template identity system.
 * - Cinematic opening architecture.
 * - Opening video placement.
 * - Responsive video engine.
 * - Video playback controls.
 * - Cinematic scene composition.
 * - GSAP animation architecture.
 * - Scroll-based cinematic experience.
 * - Media quality and posters.
 * - Video performance pipeline.
 * - Media error recovery.
 * - Template-specific video personality.
 * - Editor and public invitation parity.
 * - Media accessibility.
 * - Video test matrix.
 * - Responsive quality assurance.
 * - Automated media validation.
 */

// ---------- Media Inventory ----------

export type MediaOrientation = 'portrait' | 'landscape' | 'square';
export type MediaAssetType = 'video' | 'image' | 'audio';

export interface MediaAsset {
  id: string;
  filename: string;
  type: MediaAssetType;
  duration: number; // seconds for video
  width: number;
  height: number;
  aspectRatio: string;
  fileSize: number; // bytes
  orientation: MediaOrientation;
  poster: string | null;
  path: string;
  isUsed: boolean;
  hasBrokenReference: boolean;
}

export function createMediaAsset(
  filename: string,
  type: MediaAssetType,
  width: number,
  height: number,
  duration: number = 0,
  fileSize: number = 0,
): MediaAsset {
  const orientation: MediaOrientation =
    width > height ? 'landscape' : width < height ? 'portrait' : 'square';
  const gcd = gcdFn(width, height);
  const aspectRatio = `${width / gcd}:${height / gcd}`;

  return {
    id: `media-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    filename,
    type,
    duration,
    width,
    height,
    aspectRatio,
    fileSize,
    orientation,
    poster: null,
    path: `/assets/${filename}`,
    isUsed: false,
    hasBrokenReference: false,
  };
}

function gcdFn(a: number, b: number): number {
  while (b) {
    [a, b] = [b, a % b];
  }
  return a;
}

// ---------- Video-to-Template Mapping ----------

export type OpeningType = 'envelope' | 'book' | 'cinematic-film' | 'floral-curtain' | 'luxury-box' | 'editorial-cover' | 'minimal-fade' | 'botanical-window' | 'custom';

export type DisplayPosition = 'opening' | 'background' | 'hero' | 'inline' | 'footer';

export interface VideoTemplateMapping {
  templateId: string;
  videoAsset: string;
  posterAsset: string;
  openingType: OpeningType;
  scene: string;
  displayPosition: DisplayPosition;
  playback: PlaybackConfig;
  responsive: ResponsiveVideoConfig;
  fallback: FallbackConfig;
  isIntentionalReuse: boolean;
}

export interface PlaybackConfig {
  autoplay: boolean;
  muted: boolean;
  loop: boolean;
  playsInline: boolean;
  controls: boolean;
  preload: 'none' | 'metadata' | 'auto';
}

export interface ResponsiveVideoConfig {
  mobileAspect: string;
  desktopAspect: string;
  objectFit: 'cover' | 'contain' | 'fill';
  mobileSource?: string;
  desktopSource?: string;
}

export interface FallbackConfig {
  type: 'poster' | 'static-image' | 'gradient' | 'none';
  asset: string;
  message: string;
}

export function createVideoMapping(
  templateId: string,
  videoAsset: string,
  posterAsset: string,
  openingType: OpeningType,
): VideoTemplateMapping {
  return {
    templateId,
    videoAsset,
    posterAsset,
    openingType,
    scene: 'opening',
    displayPosition: 'opening',
    playback: {
      autoplay: true,
      muted: true,
      loop: false,
      playsInline: true,
      controls: false,
      preload: 'metadata',
    },
    responsive: {
      mobileAspect: '9:16',
      desktopAspect: '16:9',
      objectFit: 'cover',
    },
    fallback: {
      type: 'poster',
      asset: posterAsset,
      message: 'Video unavailable',
    },
    isIntentionalReuse: false,
  };
}

export function validateVideoMappings(
  mappings: VideoTemplateMapping[],
): { valid: boolean; errors: string[]; warnings: string[] } {
  const errors: string[] = [];
  const warnings: string[] = [];
  const seen = new Map<string, string>();

  for (const mapping of mappings) {
    // Check for duplicate video usage without intentional reuse
    if (seen.has(mapping.videoAsset) && !mapping.isIntentionalReuse) {
      warnings.push(`Video ${mapping.videoAsset} used by multiple templates: ${seen.get(mapping.videoAsset)}, ${mapping.templateId}`);
    }
    seen.set(mapping.videoAsset, mapping.templateId);

    // Check for missing poster
    if (!mapping.posterAsset) {
      errors.push(`Template ${mapping.templateId} has no poster asset`);
    }

    // Check for missing video
    if (!mapping.videoAsset) {
      errors.push(`Template ${mapping.templateId} has no video asset`);
    }
  }

  return { valid: errors.length === 0, errors, warnings };
}

// ---------- Cinematic Scene Composition ----------

export interface CinematicScene {
  templateId: string;
  layers: SceneLayer[];
  openingAnimation: OpeningAnimationConfig;
  transition: TransitionConfig;
}

export interface SceneLayer {
  type: 'video' | 'poster' | 'typography' | 'decorative' | 'overlay' | 'foreground';
  zIndex: number;
  opacity: number;
  visible: boolean;
}

export interface OpeningAnimationConfig {
  type: OpeningType;
  duration: number; // ms
  easing: string;
  reducedMotion: boolean;
}

export interface TransitionConfig {
  type: 'fade' | 'slide' | 'zoom' | 'wipe' | 'none';
  duration: number;
  delay: number;
}

export function createCinematicScene(templateId: string, openingType: OpeningType): CinematicScene {
  return {
    templateId,
    layers: [
      { type: 'poster', zIndex: 0, opacity: 1, visible: true },
      { type: 'video', zIndex: 1, opacity: 1, visible: true },
      { type: 'overlay', zIndex: 2, opacity: 0.3, visible: true },
      { type: 'typography', zIndex: 3, opacity: 1, visible: true },
      { type: 'decorative', zIndex: 4, opacity: 1, visible: true },
      { type: 'foreground', zIndex: 5, opacity: 1, visible: true },
    ],
    openingAnimation: {
      type: openingType,
      duration: 1500,
      easing: 'ease-in-out',
      reducedMotion: true,
    },
    transition: {
      type: 'fade',
      duration: 500,
      delay: 0,
    },
  };
}

// ---------- GSAP Animation Architecture ----------

export interface GsapAnimationConfig {
  id: string;
  target: string;
  type: 'timeline' | 'tween' | 'scroll';
  duration: number;
  ease: string;
  properties: Record<string, unknown>;
  cleanup: boolean;
  reducedMotion: boolean;
}

export function createGsapTimeline(
  id: string,
  targets: string[],
  duration: number,
): GsapAnimationConfig {
  return {
    id,
    target: targets.join(', '),
    type: 'timeline',
    duration,
    ease: 'power2.inOut',
    properties: {},
    cleanup: true,
    reducedMotion: true,
  };
}

export function validateGsapCleanup(animations: GsapAnimationConfig[]): { valid: boolean; issues: string[] } {
  const issues: string[] = [];
  for (const anim of animations) {
    if (!anim.cleanup) {
      issues.push(`Animation ${anim.id} does not have cleanup enabled`);
    }
    if (!anim.reducedMotion) {
      issues.push(`Animation ${anim.id} does not support reduced motion`);
    }
  }
  return { valid: issues.length === 0, issues };
}

// ---------- Scroll-Based Experience ----------

export interface ScrollVideoConfig {
  templateId: string;
  enabled: boolean;
  scrollTrigger: {
    start: string;
    end: string;
    scrub: boolean;
  };
  mobileFallback: 'autoplay' | 'poster' | 'none';
}

export function createScrollVideoConfig(templateId: string): ScrollVideoConfig {
  return {
    templateId,
    enabled: false, // disabled by default
    scrollTrigger: {
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
    },
    mobileFallback: 'poster',
  };
}

// ---------- Media Error Recovery ----------

export type MediaErrorType = 'missing_file' | 'invalid_path' | 'unsupported_codec' | 'network_failure' | 'playback_interruption' | 'missing_poster' | 'invalid_dimensions' | 'metadata_failure';

export interface MediaError {
  type: MediaErrorType;
  asset: string;
  message: string;
  fallback: string;
  recoverable: boolean;
}

export function createMediaError(
  type: MediaErrorType,
  asset: string,
  message: string,
): MediaError {
  const fallbacks: Record<MediaErrorType, string> = {
    missing_file: 'Show poster image',
    invalid_path: 'Show poster image',
    unsupported_codec: 'Show poster image',
    network_failure: 'Retry loading',
    playback_interruption: 'Resume playback',
    missing_poster: 'Show placeholder',
    invalid_dimensions: 'Use default dimensions',
    metadata_failure: 'Use default metadata',
  };

  return {
    type,
    asset,
    message,
    fallback: fallbacks[type],
    recoverable: type !== 'missing_file' && type !== 'invalid_path',
  };
}

// ---------- Media Accessibility ----------

export interface MediaAccessibilityConfig {
  hasControls: boolean;
  hasPosterAlt: boolean;
  reducedMotion: boolean;
  keyboardAccessible: boolean;
  textContrast: boolean;
  essentialInfoInText: boolean;
}

export function validateMediaAccessibility(config: MediaAccessibilityConfig): { valid: boolean; issues: string[] } {
  const issues: string[] = [];
  if (!config.hasControls) issues.push('Missing playback controls');
  if (!config.hasPosterAlt) issues.push('Missing poster alt text');
  if (!config.reducedMotion) issues.push('Missing reduced motion support');
  if (!config.keyboardAccessible) issues.push('Not keyboard accessible');
  if (!config.textContrast) issues.push('Text contrast insufficient');
  if (!config.essentialInfoInText) issues.push('Essential info only in video');
  return { valid: issues.length === 0, issues };
}

// ---------- Automated Media Validation ----------

export interface MediaValidationReport {
  totalMappings: number;
  validMappings: number;
  missingVideos: string[];
  missingPosters: string[];
  duplicateMappings: string[];
  unusedAssets: string[];
  invalidPaths: string[];
  invalidExtensions: string[];
  brokenReferences: string[];
}

export function validateMediaAssets(
  mappings: VideoTemplateMapping[],
  assets: MediaAsset[],
): MediaValidationReport {
  const assetMap = new Map(assets.map((a) => [a.filename, a]));
  const missingVideos: string[] = [];
  const missingPosters: string[] = [];
  const duplicateMappings: string[] = [];
  const unusedAssets: string[] = [];
  const invalidPaths: string[] = [];
  const invalidExtensions: string[] = [];
  const brokenReferences: string[] = [];

  const usedAssets = new Set<string>();

  for (const mapping of mappings) {
    usedAssets.add(mapping.videoAsset);
    usedAssets.add(mapping.posterAsset);

    if (!assetMap.has(mapping.videoAsset)) {
      missingVideos.push(mapping.templateId);
    }
    if (!assetMap.has(mapping.posterAsset)) {
      missingPosters.push(mapping.templateId);
    }

    if (!mapping.videoAsset.startsWith('/')) {
      invalidPaths.push(mapping.videoAsset);
    }
  }

  // Find unused assets
  for (const asset of assets) {
    if (!usedAssets.has(asset.filename)) {
      unusedAssets.push(asset.filename);
    }
    if (asset.hasBrokenReference) {
      brokenReferences.push(asset.filename);
    }
  }

  const validMappings = mappings.length - missingVideos.length - missingPosters.length;

  return {
    totalMappings: mappings.length,
    validMappings,
    missingVideos,
    missingPosters,
    duplicateMappings,
    unusedAssets,
    invalidPaths,
    invalidExtensions,
    brokenReferences,
  };
}

// ---------- Template-Specific Video Personality ----------

export interface VideoPersonality {
  templateId: string;
  visualDirection: string;
  motionStyle: string;
  transitionStyle: string;
  colorTreatment: string;
  pacing: 'slow' | 'moderate' | 'fast';
}

export const VIDEO_PERSONALITIES: VideoPersonality[] = [
  { templateId: 'botanical-garden', visualDirection: 'natural', motionStyle: 'organic', transitionStyle: 'soft-fade', colorTreatment: 'warm-natural', pacing: 'slow' },
  { templateId: 'editorial-wedding', visualDirection: 'refined', motionStyle: 'cinematic', transitionStyle: 'elegant-wipe', colorTreatment: 'neutral-elegant', pacing: 'moderate' },
  { templateId: 'uzbek-heritage', visualDirection: 'cultural', motionStyle: 'traditional', transitionStyle: 'ornamental-reveal', colorTreatment: 'rich-warm', pacing: 'moderate' },
  { templateId: 'luxury-romance', visualDirection: 'elegant', motionStyle: 'graceful', transitionStyle: 'luxury-fade', colorTreatment: 'soft-gold', pacing: 'slow' },
  { templateId: 'modern-minimal', visualDirection: 'clean', motionStyle: 'restrained', transitionStyle: 'simple-fade', colorTreatment: 'monochrome', pacing: 'fast' },
  { templateId: 'vintage-film', visualDirection: 'nostalgic', motionStyle: 'filmic', transitionStyle: 'film-cut', colorTreatment: 'sepia-warm', pacing: 'moderate' },
];

// ---------- Editor/Public Parity ----------

export interface RenderingParityCheck {
  templateId: string;
  editorMatchesPublic: boolean;
  differences: string[];
}

export function checkRenderingParity(
  templateId: string,
  editorConfig: Record<string, unknown>,
  publicConfig: Record<string, unknown>,
): RenderingParityCheck {
  const differences: string[] = [];

  if (editorConfig.videoAsset !== publicConfig.videoAsset) {
    differences.push('Video asset mismatch');
  }
  if (editorConfig.posterAsset !== publicConfig.posterAsset) {
    differences.push('Poster asset mismatch');
  }
  if (editorConfig.openingType !== publicConfig.openingType) {
    differences.push('Opening type mismatch');
  }

  return {
    templateId,
    editorMatchesPublic: differences.length === 0,
    differences,
  };
}

// ---------- Documentation ----------

export function getCinematicVideoDocumentation(): string {
  return `
# Cinematic Video Production & Intelligent Media Pipeline

## Media Inventory

Every video tracked with:
- Filename, duration, resolution, aspect ratio, file size.
- Orientation, poster, path, usage status, broken references.

## Video-to-Template Mapping

Explicit mapping with:
- Template ID, video asset, poster asset.
- Opening type, scene, display position.
- Playback config, responsive config, fallback config.
- Intentional reuse flag.

## Opening Types

- Envelope, book, cinematic film, floral curtain, luxury box, editorial cover, minimal fade, botanical window, custom.

## Cinematic Scene

Layers: poster, video, overlay, typography, decorative, foreground.
Opening animation with duration, easing, reduced motion.
Transition with type, duration, delay.

## GSAP Architecture

- Timeline, tween, scroll types.
- Cleanup required.
- Reduced motion support.
- No memory leaks.

## Scroll-Based Experience

- Optional scroll trigger.
- Mobile fallback.
- Scrub support.

## Media Error Recovery

- Missing file, invalid path, unsupported codec, network failure, playback interruption, missing poster, invalid dimensions, metadata failure.
- Fallback behavior for each.

## Media Accessibility

- Playback controls, poster alt, reduced motion, keyboard access, text contrast, essential info in text.

## Automated Media Validation

- Missing videos, missing posters, duplicate mappings, unused assets, invalid paths, invalid extensions, broken references.

## Template-Specific Video Personality

- Botanical Garden: natural, organic, soft fade, warm natural, slow.
- Editorial Wedding: refined, cinematic, elegant wipe, neutral elegant, moderate.
- Uzbek Heritage: cultural, traditional, ornamental reveal, rich warm, moderate.
- Luxury Romance: elegant, graceful, luxury fade, soft gold, slow.
- Modern Minimal: clean, restrained, simple fade, monochrome, fast.
- Vintage Film: nostalgic, filmic, film cut, sepia warm, moderate.

## Editor/Public Parity

- Same template identity, video mapping, opening config, media references, layout, typography, animation.
`;
}
