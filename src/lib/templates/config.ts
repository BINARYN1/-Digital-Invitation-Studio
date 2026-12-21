import type {
  CategoryId,
  DesignStyleId,
  DisplayFontId,
  LayoutId,
  OpeningKind,
  Palette,
  PhotoKey,
  SectionConfig,
  Template,
  ThreeDMode,
} from '../types';
import { LAYOUT_COMPONENT_NAMES } from './identity';

/**
 * Template Configuration Schema.
 *
 * A scalable, strongly-typed template configuration that separates:
 * - Template identity (id, name, category)
 * - Template metadata (description, traits, featured, archived)
 * - Layout structure (layout, sections)
 * - Visual theme (palette, font, style, ornament)
 * - Content configuration (sections, default content)
 * - Media configuration (photo, video, poster)
 * - Animation configuration (opening, motion)
 * - Interaction behavior (threeD, interactive traits)
 */

export interface TemplateIdentity {
  /** Unique template identifier. Must be kebab-case. */
  id: string;
  /** Display name shown in catalogue. */
  name: string;
  /** Event category this template belongs to. */
  category: CategoryId;
  /** ISO date string. */
  createdAt: string;
}

export interface TemplateMetadata {
  /** Short editorial description. */
  description: string;
  /** Distinctive traits for filtering and copy. */
  traits: string[];
  /** Curated pick: shown in featured rail. */
  featured?: boolean;
  /** Admin can hide from catalogue without deleting. */
  archived?: boolean;
  /** Design movement. */
  style?: DesignStyleId;
}

export interface TemplateLayout {
  /** Layout component that renders the page. */
  layout: LayoutId;
  /** Override sections (defaults to layout-based order). */
  sections?: SectionConfig[];
}

export interface TemplateVisualTheme {
  /** Color palette. */
  palette: Palette;
  /** Display font. */
  font: DisplayFontId;
  /** Show decorative motif where layout supports it. */
  ornament: boolean;
  /** Art direction label. */
  artDirection?: string;
}

export interface TemplateMediaConfig {
  /** Default imagery shipped with the template. */
  photo: PhotoKey;
  /** Whether template supports video hero. */
  supportsVideo: boolean;
  /** Video template ID if applicable. */
  videoTemplateId?: string;
  /** Poster image path. */
  posterPath?: string;
}

export interface TemplateAnimationConfig {
  /** Opening animation kind. */
  opening: OpeningKind;
  /** Motion level. */
  motionLevel: 'full' | 'subtle' | 'none';
  /** Reduced motion fallback. */
  reducedMotionFallback: 'static' | 'simple';
}

export interface TemplateInteractionConfig {
  /** 3D presentation mode. */
  threeD: ThreeDMode;
  /** Whether template is interactive. */
  interactive: boolean;
  /** Interactive features supported. */
  interactiveFeatures: string[];
}

export interface TemplateConfig {
  identity: TemplateIdentity;
  metadata: TemplateMetadata;
  layout: TemplateLayout;
  visual: TemplateVisualTheme;
  media: TemplateMediaConfig;
  animation: TemplateAnimationConfig;
  interaction: TemplateInteractionConfig;
}

/**
 * Validation result for a template configuration.
 */
export interface TemplateValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

/**
 * Validates a template configuration.
 */
export function validateTemplateConfig(config: TemplateConfig): TemplateValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  // Identity validation
  if (!config.identity.id || config.identity.id.trim() === '') {
    errors.push('Template ID is required.');
  } else if (!/^[a-z0-9][a-z0-9-]*$/.test(config.identity.id)) {
    errors.push(`Template ID "${config.identity.id}" must be kebab-case (lowercase letters, numbers, hyphens).`);
  }

  if (!config.identity.name || config.identity.name.trim() === '') {
    errors.push('Template name is required.');
  }

  if (!config.identity.category) {
    errors.push('Template category is required.');
  }

  if (!config.identity.createdAt) {
    errors.push('Template createdAt date is required.');
  } else if (!/^\d{4}-\d{2}-\d{2}T/.test(config.identity.createdAt)) {
    errors.push(`Template createdAt "${config.identity.createdAt}" must be ISO date format.`);
  }

  // Layout validation
  if (!config.layout.layout) {
    errors.push('Template layout is required.');
  } else if (!(config.layout.layout in LAYOUT_COMPONENT_NAMES)) {
    errors.push(`Template layout "${config.layout.layout}" is not a valid LayoutId.`);
  }

  // Visual theme validation
  if (!config.visual.palette) {
    errors.push('Template palette is required.');
  } else {
    if (!config.visual.palette.id) errors.push('Palette ID is required.');
    if (!config.visual.palette.paper) errors.push('Palette paper color is required.');
    if (!config.visual.palette.ink) errors.push('Palette ink color is required.');
  }

  if (!config.visual.font) {
    errors.push('Template font is required.');
  } else if (!['cormorant', 'jost', 'inter'].includes(config.visual.font)) {
    errors.push(`Template font "${config.visual.font}" is not a valid DisplayFontId.`);
  }

  // Media validation
  if (!config.media.photo) {
    errors.push('Template photo key is required.');
  } else if (!['cover', 'portrait', 'secondary'].includes(config.media.photo)) {
    errors.push(`Template photo "${config.media.photo}" is not a valid PhotoKey.`);
  }

  // Animation validation
  if (!config.animation.opening) {
    errors.push('Template opening animation is required.');
  } else {
    const validOpenings = ['book', 'envelope', 'curtain', 'floral', 'garden', 'plain'];
    if (!validOpenings.includes(config.animation.opening)) {
      errors.push(`Template opening "${config.animation.opening}" is not a valid OpeningKind.`);
    }
  }

  if (!['full', 'subtle', 'none'].includes(config.animation.motionLevel)) {
    errors.push(`Template motion level "${config.animation.motionLevel}" is not valid.`);
  }

  // Interaction validation
  if (!['envelope', 'book', 'none'].includes(config.interaction.threeD)) {
    errors.push(`Template threeD "${config.interaction.threeD}" is not a valid ThreeDMode.`);
  }

  // Metadata validation
  if (!config.metadata.description || config.metadata.description.trim() === '') {
    warnings.push('Template description is empty.');
  }

  if (!config.metadata.traits || config.metadata.traits.length === 0) {
    warnings.push('Template has no traits.');
  }

  // Warnings for missing optional but recommended fields
  if (!config.visual.artDirection) {
    warnings.push('Template art direction is not set.');
  }

  if (config.media.supportsVideo && !config.media.videoTemplateId) {
    warnings.push('Template supports video but has no videoTemplateId.');
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

/**
 * Converts a TemplateConfig to a Template (legacy format).
 */
export function configToTemplate(config: TemplateConfig): Template {
  return {
    id: config.identity.id,
    name: config.identity.name,
    category: config.identity.category,
    layout: config.layout.layout,
    palette: config.visual.palette,
    font: config.visual.font,
    photo: config.media.photo,
    description: config.metadata.description,
    traits: config.metadata.traits,
    threeD: config.interaction.threeD,
    style: config.metadata.style,
    featured: config.metadata.featured,
    createdAt: config.identity.createdAt,
    archived: config.metadata.archived,
  };
}

/**
 * Converts a Template (legacy format) to a TemplateConfig.
 */
export function templateToConfig(template: Template): TemplateConfig {
  return {
    identity: {
      id: template.id,
      name: template.name,
      category: template.category,
      createdAt: template.createdAt,
    },
    metadata: {
      description: template.description,
      traits: template.traits,
      featured: template.featured,
      archived: template.archived,
      style: template.style,
    },
    layout: {
      layout: template.layout,
    },
    visual: {
      palette: template.palette,
      font: template.font,
      ornament: true,
      artDirection: template.palette.id,
    },
    media: {
      photo: template.photo,
      supportsVideo: false,
    },
    animation: {
      opening: 'plain',
      motionLevel: 'full',
      reducedMotionFallback: 'static',
    },
    interaction: {
      threeD: template.threeD,
      interactive: false,
      interactiveFeatures: [],
    },
  };
}
