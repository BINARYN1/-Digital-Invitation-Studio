/**
 * Typography Studio for Digital Invitation Studio.
 *
 * Controlled typography system for invitation content.
 * Supports heading, body, and name typography with sensible defaults.
 * Prevents arbitrary user settings from destroying layout.
 */

export type FontFamily = 'cormorant' | 'jost' | 'inter' | 'serif' | 'sans-serif';

export type FontWeight = 300 | 400 | 500 | 600 | 700;

export type TextAlign = 'left' | 'center' | 'right';

export type TextScale = 'compact' | 'base' | 'large';

export interface TypographyConfig {
  headingFont: FontFamily;
  bodyFont: FontFamily;
  namesFont: FontFamily;
  headingSize: TextScale;
  bodySize: TextScale;
  namesSize: TextScale;
  headingWeight: FontWeight;
  bodyWeight: FontWeight;
  namesWeight: FontWeight;
  letterSpacing: number; // -0.05 to 0.2
  lineHeight: number; // 1.0 to 2.0
  textAlign: TextAlign;
  textTransform?: 'none' | 'uppercase' | 'capitalize';
}

export const DEFAULT_TYPOGRAPHY: TypographyConfig = {
  headingFont: 'cormorant',
  bodyFont: 'jost',
  namesFont: 'cormorant',
  headingSize: 'base',
  bodySize: 'base',
  namesSize: 'base',
  headingWeight: 600,
  bodyWeight: 400,
  namesWeight: 500,
  letterSpacing: 0,
  lineHeight: 1.5,
  textAlign: 'center',
  textTransform: 'none',
};

/**
 * Typography presets by composition style.
 */
export const TYPOGRAPHY_PRESETS: Record<string, Partial<TypographyConfig>> = {
  editorial: {
    headingFont: 'cormorant',
    bodyFont: 'jost',
    namesFont: 'cormorant',
    headingSize: 'large',
    bodySize: 'base',
    namesSize: 'large',
    headingWeight: 600,
    bodyWeight: 400,
    namesWeight: 400,
    letterSpacing: 0.02,
    lineHeight: 1.4,
    textAlign: 'left',
    textTransform: 'none',
  },
  minimal: {
    headingFont: 'jost',
    bodyFont: 'inter',
    namesFont: 'jost',
    headingSize: 'base',
    bodySize: 'base',
    namesSize: 'base',
    headingWeight: 500,
    bodyWeight: 400,
    namesWeight: 500,
    letterSpacing: 0.05,
    lineHeight: 1.6,
    textAlign: 'center',
    textTransform: 'uppercase',
  },
  traditional: {
    headingFont: 'cormorant',
    bodyFont: 'jost',
    namesFont: 'cormorant',
    headingSize: 'large',
    bodySize: 'base',
    namesSize: 'large',
    headingWeight: 700,
    bodyWeight: 400,
    namesWeight: 600,
    letterSpacing: 0.01,
    lineHeight: 1.5,
    textAlign: 'center',
    textTransform: 'none',
  },
  luxury: {
    headingFont: 'cormorant',
    bodyFont: 'jost',
    namesFont: 'cormorant',
    headingSize: 'large',
    bodySize: 'base',
    namesSize: 'large',
    headingWeight: 400,
    bodyWeight: 300,
    namesWeight: 400,
    letterSpacing: 0.1,
    lineHeight: 1.3,
    textAlign: 'center',
    textTransform: 'uppercase',
  },
  cinematic: {
    headingFont: 'cormorant',
    bodyFont: 'jost',
    namesFont: 'cormorant',
    headingSize: 'large',
    bodySize: 'base',
    namesSize: 'large',
    headingWeight: 500,
    bodyWeight: 400,
    namesWeight: 400,
    letterSpacing: 0.03,
    lineHeight: 1.4,
    textAlign: 'center',
    textTransform: 'none',
  },
  botanical: {
    headingFont: 'cormorant',
    bodyFont: 'jost',
    namesFont: 'cormorant',
    headingSize: 'base',
    bodySize: 'base',
    namesSize: 'base',
    headingWeight: 500,
    bodyWeight: 400,
    namesWeight: 500,
    letterSpacing: 0.02,
    lineHeight: 1.6,
    textAlign: 'center',
    textTransform: 'none',
  },
  architectural: {
    headingFont: 'jost',
    bodyFont: 'inter',
    namesFont: 'jost',
    headingSize: 'base',
    bodySize: 'base',
    namesSize: 'base',
    headingWeight: 600,
    bodyWeight: 400,
    namesWeight: 600,
    letterSpacing: 0.08,
    lineHeight: 1.3,
    textAlign: 'left',
    textTransform: 'uppercase',
  },
  vintage: {
    headingFont: 'cormorant',
    bodyFont: 'jost',
    namesFont: 'cormorant',
    headingSize: 'large',
    bodySize: 'base',
    namesSize: 'large',
    headingWeight: 700,
    bodyWeight: 400,
    namesWeight: 600,
    letterSpacing: 0.04,
    lineHeight: 1.5,
    textAlign: 'center',
    textTransform: 'none',
  },
};

/**
 * Merge typography config with preset.
 */
export function applyTypographyPreset(
  base: TypographyConfig,
  presetName: string,
): TypographyConfig {
  const preset = TYPOGRAPHY_PRESETS[presetName];
  if (!preset) return base;
  return { ...base, ...preset };
}

/**
 * Clamp typography values to safe ranges.
 */
export function clampTypography(config: TypographyConfig): TypographyConfig {
  return {
    ...config,
    letterSpacing: Math.max(-0.05, Math.min(0.2, config.letterSpacing)),
    lineHeight: Math.max(1.0, Math.min(2.0, config.lineHeight)),
  };
}

/**
 * Get CSS variables for typography.
 */
export function getTypographyCSS(config: TypographyConfig): Record<string, string> {
  const fontMap: Record<FontFamily, string> = {
    cormorant: "'Cormorant Garamond', serif",
    jost: "'Jost', sans-serif",
    inter: "'Inter', sans-serif",
    serif: 'serif',
    'sans-serif': 'sans-serif',
  };

  const sizeMap: Record<TextScale, string> = {
    compact: '0.875rem',
    base: '1rem',
    large: '1.25rem',
  };

  return {
    '--heading-font': fontMap[config.headingFont],
    '--body-font': fontMap[config.bodyFont],
    '--names-font': fontMap[config.namesFont],
    '--heading-size': sizeMap[config.headingSize],
    '--body-size': sizeMap[config.bodySize],
    '--names-size': sizeMap[config.namesSize],
    '--heading-weight': String(config.headingWeight),
    '--body-weight': String(config.bodyWeight),
    '--names-weight': String(config.namesWeight),
    '--letter-spacing': `${config.letterSpacing}em`,
    '--line-height': String(config.lineHeight),
    '--text-align': config.textAlign,
    '--text-transform': config.textTransform ?? 'none',
  };
}

/**
 * Validate Uzbek character rendering.
 * Ensures text contains valid Uzbek characters.
 */
export function validateUzbekText(text: string): { valid: boolean; issues: string[] } {
  const issues: string[] = [];
  const validChars = /^[\u0000-\u007F\u0400-\u04FF\u02BB\u2018\u2019\u201C\u201D\u00AB\u00BB\u2013\u2014]+$/;

  if (!validChars.test(text)) {
    issues.push('Text contains unsupported characters');
  }

  // Check for common Uzbek apostrophe issues
  if (text.includes("'") && !text.includes('\u02BB')) {
    issues.push('Consider using Uzbek apostrophe (ʻ) instead of straight apostrophe');
  }

  return {
    valid: issues.length === 0,
    issues,
  };
}
