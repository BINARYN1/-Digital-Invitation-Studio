/**
 * Content Composition for Digital Invitation Studio.
 *
 * Different content compositions for different template visual identities.
 * Each composition follows the template's visual identity.
 */

export type CompositionStyle =
  | 'editorial'
  | 'minimal'
  | 'traditional'
  | 'luxury'
  | 'cinematic'
  | 'botanical'
  | 'architectural'
  | 'vintage';

export interface CompositionConfig {
  style: CompositionStyle;
  label: string;
  description: string;
  titlePosition: 'top' | 'center' | 'bottom';
  namePosition: 'top' | 'center' | 'bottom';
  datePosition: 'top' | 'center' | 'bottom';
  messagePosition: 'top' | 'center' | 'bottom';
  alignment: 'left' | 'center' | 'right';
  spacing: 'tight' | 'normal' | 'airy';
  ornament: 'none' | 'subtle' | 'prominent';
}

export const COMPOSITION_CONFIGS: Record<CompositionStyle, CompositionConfig> = {
  editorial: {
    style: 'editorial',
    label: 'Editorial',
    description: 'Magazine-style layout with asymmetric composition',
    titlePosition: 'top',
    namePosition: 'center',
    datePosition: 'bottom',
    messagePosition: 'bottom',
    alignment: 'left',
    spacing: 'normal',
    ornament: 'subtle',
  },
  minimal: {
    style: 'minimal',
    label: 'Minimal',
    description: 'Clean, spacious layout with minimal elements',
    titlePosition: 'center',
    namePosition: 'center',
    datePosition: 'center',
    messagePosition: 'center',
    alignment: 'center',
    spacing: 'airy',
    ornament: 'none',
  },
  traditional: {
    style: 'traditional',
    label: 'Traditional',
    description: 'Classic centered layout with ornamental elements',
    titlePosition: 'top',
    namePosition: 'center',
    datePosition: 'center',
    messagePosition: 'bottom',
    alignment: 'center',
    spacing: 'normal',
    ornament: 'prominent',
  },
  luxury: {
    style: 'luxury',
    label: 'Luxury',
    description: 'Elegant layout with refined typography and spacing',
    titlePosition: 'top',
    namePosition: 'center',
    datePosition: 'center',
    messagePosition: 'bottom',
    alignment: 'center',
    spacing: 'airy',
    ornament: 'subtle',
  },
  cinematic: {
    style: 'cinematic',
    label: 'Cinematic',
    description: 'Full-bleed visual with overlay text',
    titlePosition: 'bottom',
    namePosition: 'center',
    datePosition: 'bottom',
    messagePosition: 'bottom',
    alignment: 'center',
    spacing: 'normal',
    ornament: 'none',
  },
  botanical: {
    style: 'botanical',
    label: 'Botanical',
    description: 'Nature-inspired layout with floral accents',
    titlePosition: 'top',
    namePosition: 'center',
    datePosition: 'center',
    messagePosition: 'bottom',
    alignment: 'center',
    spacing: 'airy',
    ornament: 'prominent',
  },
  architectural: {
    style: 'architectural',
    label: 'Architectural',
    description: 'Structured grid-based layout',
    titlePosition: 'top',
    namePosition: 'top',
    datePosition: 'center',
    messagePosition: 'bottom',
    alignment: 'left',
    spacing: 'tight',
    ornament: 'none',
  },
  vintage: {
    style: 'vintage',
    label: 'Vintage',
    description: 'Classic retro layout with decorative elements',
    titlePosition: 'top',
    namePosition: 'center',
    datePosition: 'center',
    messagePosition: 'bottom',
    alignment: 'center',
    spacing: 'normal',
    ornament: 'prominent',
  },
};

/**
 * Get composition config for a style.
 */
export function getComposition(style: CompositionStyle): CompositionConfig {
  return COMPOSITION_CONFIGS[style];
}

/**
 * Map template category to default composition.
 */
export function getDefaultComposition(category: string): CompositionStyle {
  const categoryMap: Record<string, CompositionStyle> = {
    nikoh: 'traditional',
    fotiha: 'traditional',
    'qiz-uzatish': 'traditional',
    sunnat: 'traditional',
    beshik: 'botanical',
    'tugilgan-kun': 'minimal',
    yubiley: 'luxury',
    bitiruv: 'editorial',
    'nahor-oshi': 'traditional',
    korporativ: 'architectural',
    boshqa: 'minimal',
  };
  return categoryMap[category] ?? 'minimal';
}
