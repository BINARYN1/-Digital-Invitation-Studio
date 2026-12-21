/**
 * Design Token & Theme Management System for Digital Invitation Studio.
 *
 * A professional design-token architecture that:
 * - Defines reusable tokens for colors, typography, spacing, borders, radius, shadows, animation timing, z-index.
 * - Allows every template to define its own visual theme without breaking the global application.
 * - Keeps shared components consistent.
 * - Integrates with the invitation editor.
 * - Enforces strict visual rules: no gradients, no generic styling, flat layers.
 */

// ---------- Color Tokens ----------

export interface ColorTokens {
  paper: string;
  paper2: string;
  surface: string;
  surface2: string;
  ink: string;
  ink2: string;
  muted: string;
  line: string;
  lineStrong: string;
  accent: string;
  accentInk: string;
  accentSoft: string;
  gold: string;
  goldLine: string;
  green: string;
  greenSoft: string;
  red: string;
  redSoft: string;
  warning: string;
  warningSoft: string;
  inkHover: string;
  accentHover: string;
  onInk: string;
  onAccent: string;
  onDanger: string;
  scrim: string;
  focusColor: string;
  focusHalo: string;
}

// ---------- Typography Tokens ----------

export interface TypographyTokens {
  fontDisplay: string;
  fontUI: string;
  fontGeometric: string;
  fontSerif: string;
  fontSans: string;
  fontLabel: string;
  fontMono: string;
  weightLight: number;
  weightRegular: number;
  weightMedium: number;
  weightSemibold: number;
  text2xs: string;
  textXs: string;
  textSm: string;
  textBase: string;
  textMd: string;
  textLg: string;
  textXl: string;
  textLabel: string;
  textCaption: string;
  textBody: string;
  textBodySm: string;
  textLead: string;
  textQuote: string;
  displaySm: string;
  displayMd: string;
  displayLg: string;
  displayXl: string;
  heading1: string;
  heading2: string;
  heading3: string;
  heading4: string;
  leadingTight: number;
  leadingSnug: number;
  leadingNormal: number;
  leadingRelaxed: number;
  trackingTight: string;
  trackingNormal: string;
  trackingLabel: string;
  trackingWide: string;
}

// ---------- Spacing Tokens ----------

export interface SpacingTokens {
  space1: string;
  space2: string;
  space3: string;
  space4: string;
  space5: string;
  space6: string;
  space7: string;
  space8: string;
  space9: string;
  space10: string;
}

// ---------- Frame Tokens ----------

export interface FrameTokens {
  pageMax: string;
  contentNarrow: string;
  gutter: string;
  navH: string;
  navHCompact: string;
}

// ---------- Radius Tokens ----------

export interface RadiusTokens {
  card: string;
  control: string;
  badge: string;
  pill: string;
  circle: string;
}

// ---------- Shadow Tokens ----------

export interface ShadowTokens {
  xs: string;
  sm: string;
  card: string;
  lift: string;
  sheet: string;
  modal: string;
  focus: string;
}

// ---------- Motion Tokens ----------

export interface MotionTokens {
  ease: string;
  easeOut: string;
  easeSoft: string;
  fast: string;
  base: string;
}

// ---------- Layer Tokens ----------

export interface LayerTokens {
  nav: number;
  overlay: number;
  modal: number;
  toast: number;
}

// ---------- Complete Theme ----------

export interface DesignTheme {
  name: string;
  description: string;
  colors: ColorTokens;
  typography: TypographyTokens;
  spacing: SpacingTokens;
  frame: FrameTokens;
  radius: RadiusTokens;
  shadow: ShadowTokens;
  motion: MotionTokens;
  layer: LayerTokens;
}

// ---------- Default Light Theme ----------

export const LIGHT_THEME: DesignTheme = {
  name: 'light',
  description: 'Default light theme — ivory + warm white surfaces, deep black ink, muted gold accent.',
  colors: {
    paper: '#f5f1e8',
    paper2: '#efe9dc',
    surface: '#fbf8f1',
    surface2: '#eee7d9',
    ink: '#191510',
    ink2: '#4d4438',
    muted: '#6b6255',
    line: '#dfd6c5',
    lineStrong: '#8f8370',
    accent: '#8a6438',
    accentInk: '#6b4c27',
    accentSoft: '#ece1cd',
    gold: '#a9814c',
    goldLine: 'rgba(169, 129, 76, 0.38)',
    green: '#3f5640',
    greenSoft: '#e3e9df',
    red: '#963a2c',
    redSoft: '#f2dfdb',
    warning: '#8a6438',
    warningSoft: '#f2e6d4',
    inkHover: '#2c261f',
    accentHover: '#6b4c27',
    onInk: '#f5f1e8',
    onAccent: '#fffdf8',
    onDanger: '#ffffff',
    scrim: 'rgba(22, 18, 13, 0.62)',
    focusColor: '#8a6438',
    focusHalo: '0 0 0 3px rgba(138, 100, 56, 0.18)',
  },
  typography: {
    fontDisplay: "'Cormorant Garamond', 'Times New Roman', Georgia, serif",
    fontUI: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    fontGeometric: "'Jost', 'Inter', sans-serif",
    fontSerif: "'Cormorant Garamond', 'Times New Roman', Georgia, serif",
    fontSans: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    fontLabel: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    fontMono: 'ui-monospace, SFMono-Regular, Menlo, monospace',
    weightLight: 300,
    weightRegular: 400,
    weightMedium: 500,
    weightSemibold: 600,
    text2xs: '10px',
    textXs: '11px',
    textSm: '12.5px',
    textBase: '15px',
    textMd: '16.5px',
    textLg: '19px',
    textXl: '24px',
    textLabel: '10px',
    textCaption: '11px',
    textBody: '15px',
    textBodySm: '12.5px',
    textLead: '17px',
    textQuote: '20px',
    displaySm: 'clamp(24px, 2.2vw, 31px)',
    displayMd: 'clamp(26px, 2.6vw, 38px)',
    displayLg: 'clamp(36px, 4.4vw, 60px)',
    displayXl: 'clamp(46px, 6.2vw, 88px)',
    heading1: 'clamp(36px, 4.4vw, 60px)',
    heading2: 'clamp(26px, 2.6vw, 38px)',
    heading3: 'clamp(24px, 2.2vw, 31px)',
    heading4: '24px',
    leadingTight: 1.05,
    leadingSnug: 1.25,
    leadingNormal: 1.55,
    leadingRelaxed: 1.65,
    trackingTight: '-0.018em',
    trackingNormal: '0',
    trackingLabel: '0.18em',
    trackingWide: '0.26em',
  },
  spacing: {
    space1: '4px',
    space2: '8px',
    space3: '12px',
    space4: '16px',
    space5: '24px',
    space6: '32px',
    space7: '48px',
    space8: '64px',
    space9: '96px',
    space10: '128px',
  },
  frame: {
    pageMax: '1360px',
    contentNarrow: '720px',
    gutter: '48px',
    navH: '84px',
    navHCompact: '62px',
  },
  radius: {
    card: '0px',
    control: '0px',
    badge: '0px',
    pill: '999px',
    circle: '50%',
  },
  shadow: {
    xs: '0 1px 2px rgba(25, 21, 16, 0.06)',
    sm: '0 8px 20px -16px rgba(25, 21, 16, 0.35)',
    card: '0 1px 0 rgba(25, 21, 16, 0.04), 0 18px 40px -30px rgba(25, 21, 16, 0.42)',
    lift: '0 1px 0 rgba(25, 21, 16, 0.05), 0 30px 60px -34px rgba(25, 21, 16, 0.48)',
    sheet: '0 1px 0 rgba(25, 21, 16, 0.06), 0 44px 96px -52px rgba(25, 21, 16, 0.6)',
    modal: '0 40px 120px -48px rgba(20, 17, 12, 0.6)',
    focus: '0 0 0 3px rgba(138, 100, 56, 0.18)',
  },
  motion: {
    ease: 'cubic-bezier(0.22, 0.61, 0.36, 1)',
    easeOut: 'cubic-bezier(0.16, 1, 0.3, 1)',
    easeSoft: 'cubic-bezier(0.33, 0.8, 0.2, 1)',
    fast: '140ms',
    base: '240ms',
  },
  layer: {
    nav: 40,
    overlay: 60,
    modal: 80,
    toast: 100,
  },
};

// ---------- Dark Theme ----------

export const DARK_THEME: DesignTheme = {
  ...LIGHT_THEME,
  name: 'dark',
  description: 'Dark theme — inverted warm pair, deep backgrounds, light ink.',
  colors: {
    ...LIGHT_THEME.colors,
    paper: '#14110d',
    paper2: '#1a1611',
    surface: '#1e1914',
    surface2: '#28221a',
    ink: '#f1e8da',
    ink2: '#d0c3b1',
    muted: '#9f9281',
    line: '#3a3126',
    lineStrong: '#7a6a55',
    accent: '#d0a065',
    accentInk: '#e6bf8a',
    accentSoft: '#33291d',
    gold: '#d9b277',
    goldLine: 'rgba(217, 178, 119, 0.4)',
    green: '#93b88e',
    greenSoft: '#243024',
    red: '#e37c69',
    redSoft: '#3a211c',
    warning: '#d0a065',
    warningSoft: '#33291d',
    inkHover: '#fff5e6',
    accentHover: '#e6bf8a',
    onAcct: '#14110d',
    onDanger: '#14110d',
    scrim: 'rgba(0, 0, 0, 0.68)',
    focusColor: '#d0a065',
    focusHalo: '0 0 0 3px rgba(208, 160, 101, 0.24)',
  } as ColorTokens,
};

// ---------- Template Theme ----------

export interface TemplateTheme extends DesignTheme {
  /** Template ID this theme belongs to. */
  templateId: string;
  /** Category this theme is optimized for. */
  category?: string;
}

/**
 * Create a template-specific theme by overriding specific tokens.
 * Does not break the global application.
 */
export function createTemplateTheme(
  base: DesignTheme,
  templateId: string,
  overrides: Partial<DesignTheme>,
): TemplateTheme {
  return {
    ...base,
    ...overrides,
    name: `template-${templateId}`,
    description: `Theme for template ${templateId}`,
    templateId,
    colors: { ...base.colors, ...(overrides.colors ?? {}) },
    typography: { ...base.typography, ...(overrides.typography ?? {}) },
    spacing: { ...base.spacing, ...(overrides.spacing ?? {}) },
    frame: { ...base.frame, ...(overrides.frame ?? {}) },
    radius: { ...base.radius, ...(overrides.radius ?? {}) },
    shadow: { ...base.shadow, ...(overrides.shadow ?? {}) },
    motion: { ...base.motion, ...(overrides.motion ?? {}) },
    layer: { ...base.layer, ...(overrides.layer ?? {}) },
  };
}

/**
 * Get CSS variables from a theme.
 */
export function getThemeCSSVariables(theme: DesignTheme): Record<string, string> {
  const vars: Record<string, string> = {};

  // Colors
  for (const [key, value] of Object.entries(theme.colors)) {
    vars[`--${camelToKebab(key)}`] = String(value);
  }

  // Typography
  for (const [key, value] of Object.entries(theme.typography)) {
    vars[`--${camelToKebab(key)}`] = String(value);
  }

  // Spacing
  for (const [key, value] of Object.entries(theme.spacing)) {
    vars[`--${camelToKebab(key)}`] = String(value);
  }

  // Frame
  for (const [key, value] of Object.entries(theme.frame)) {
    vars[`--${camelToKebab(key)}`] = String(value);
  }

  // Radius
  for (const [key, value] of Object.entries(theme.radius)) {
    vars[`--${camelToKebab(key)}`] = String(value);
  }

  // Shadow
  for (const [key, value] of Object.entries(theme.shadow)) {
    vars[`--${camelToKebab(key)}`] = String(value);
  }

  // Motion
  for (const [key, value] of Object.entries(theme.motion)) {
    vars[`--${camelToKebab(key)}`] = String(value);
  }

  // Layer
  for (const [key, value] of Object.entries(theme.layer)) {
    vars[`--${camelToKebab(key)}`] = String(value);
  }

  return vars;
}

/**
 * Convert camelCase to kebab-case.
 */
function camelToKebab(str: string): string {
  return str.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
}

/**
 * Get a theme by name.
 */
export function getTheme(name: string): DesignTheme {
  switch (name) {
    case 'dark':
      return DARK_THEME;
    case 'light':
    default:
      return LIGHT_THEME;
  }
}

/**
 * List available themes.
 */
export function listThemes(): string[] {
  return ['light', 'dark'];
}

// ---------- Strict Visual Rules ----------

/**
 * Check if a value contains a gradient (forbidden).
 */
export function containsGradient(value: string): boolean {
  return /gradient/i.test(value);
}

/**
 * Validate a theme for strict visual rules.
 */
export function validateTheme(theme: DesignTheme): { valid: boolean; issues: string[] } {
  const issues: string[] = [];

  // Check colors for gradients
  for (const [key, value] of Object.entries(theme.colors)) {
    if (containsGradient(value)) {
      issues.push(`Color token "${key}" contains gradient (forbidden)`);
    }
  }

  // Check shadows for gradients
  for (const [key, value] of Object.entries(theme.shadow)) {
    if (containsGradient(value)) {
      issues.push(`Shadow token "${key}" contains gradient (forbidden)`);
    }
  }

  return {
    valid: issues.length === 0,
    issues,
  };
}

/**
 * Editor theme configuration.
 * Compatible with the existing invitation editor.
 */
export interface EditorThemeConfig {
  themeName: string;
  overrides?: Partial<DesignTheme>;
}

/**
 * Apply editor theme overrides.
 */
export function applyEditorTheme(config: EditorThemeConfig): DesignTheme {
  const base = getTheme(config.themeName);
  if (!config.overrides) return base;
  return createTemplateTheme(base, 'editor', config.overrides) as DesignTheme;
}
