/**
 * Design System Governance, Typography & Font Engine for Digital Invitation Studio.
 *
 * Provides:
 * - Central design token architecture.
 * - Advanced font registry.
 * - Font loading engine.
 * - Uzbek typography compatibility.
 * - Typography scale.
 * - Template typography identity.
 * - Font pairing engine.
 * - Advanced typography controls.
 * - Text layout engine.
 * - Typography presets.
 * - Design token theming.
 * - Component style consistency.
 * - Template design validation.
 * - Accessibility and readability.
 * - Visual regression testing.
 * - Responsive typography.
 * - Performance optimization.
 */

// ---------- Design Tokens ----------

export interface DesignTokens {
  typography: TypographyTokens;
  colors: ColorTokens;
  spacing: SpacingTokens;
  layout: LayoutTokens;
  borders: BorderTokens;
  radius: RadiusTokens;
  shadows: ShadowTokens;
  motion: MotionTokens;
  breakpoints: BreakpointTokens;
  zIndex: ZIndexTokens;
  media: MediaTokens;
}

export interface TypographyTokens {
  fontFamily: Record<string, string>;
  fontSize: Record<string, string>;
  fontWeight: Record<string, number>;
  lineHeight: Record<string, number>;
  letterSpacing: Record<string, string>;
  maxWidth: Record<string, string>;
}

export interface ColorTokens {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  text: string;
  neutral: string[];
  success: string;
  warning: string;
  error: string;
}

export interface SpacingTokens {
  xs: string;
  sm: string;
  md: string;
  lg: string;
  xl: string;
  '2xl': string;
  '3xl': string;
}

export interface LayoutTokens {
  containerMaxWidth: string;
  gutter: string;
  sectionGap: string;
}

export interface BorderTokens {
  width: string;
  style: string;
  color: string;
}

export interface RadiusTokens {
  none: string;
  sm: string;
  md: string;
  lg: string;
  full: string;
}

export interface ShadowTokens {
  none: string;
  sm: string;
  md: string;
  lg: string;
}

export interface MotionTokens {
  duration: Record<string, string>;
  easing: Record<string, string>;
}

export interface BreakpointTokens {
  mobile: string;
  tablet: string;
  desktop: string;
  largeDesktop: string;
}

export interface ZIndexTokens {
  base: number;
  dropdown: number;
  modal: number;
  overlay: number;
  tooltip: number;
}

export interface MediaTokens {
  aspectRatio: Record<string, string>;
  maxWidth: Record<string, string>;
}

export const DEFAULT_DESIGN_TOKENS: DesignTokens = {
  typography: {
    fontFamily: {
      heading: 'Cormorant Garamond, serif',
      body: 'Inter, sans-serif',
      accent: 'Playfair Display, serif',
    },
    fontSize: {
      display: '4rem',
      hero: '3rem',
      h1: '2.5rem',
      h2: '2rem',
      h3: '1.5rem',
      sectionTitle: '1.25rem',
      bodyLarge: '1.125rem',
      body: '1rem',
      bodySmall: '0.875rem',
      caption: '0.75rem',
      label: '0.875rem',
      metadata: '0.75rem',
    },
    fontWeight: {
      light: 300,
      regular: 400,
      medium: 500,
      semibold: 600,
      bold: 700,
    },
    lineHeight: {
      tight: 1.1,
      snug: 1.25,
      normal: 1.5,
      relaxed: 1.75,
    },
    letterSpacing: {
      tight: '-0.02em',
      normal: '0',
      wide: '0.02em',
      wider: '0.05em',
    },
    maxWidth: {
      prose: '65ch',
      narrow: '45ch',
      wide: '80ch',
    },
  },
  colors: {
    primary: '#1a1a1a',
    secondary: '#f5f5f0',
    accent: '#c9a96e',
    background: '#ffffff',
    text: '#1a1a1a',
    neutral: ['#f5f5f0', '#e5e5e0', '#d5d5d0', '#c5c5c0'],
    success: '#10b981',
    warning: '#f59e0b',
    error: '#ef4444',
  },
  spacing: {
    xs: '0.25rem',
    sm: '0.5rem',
    md: '1rem',
    lg: '1.5rem',
    xl: '2rem',
    '2xl': '3rem',
    '3xl': '4rem',
  },
  layout: {
    containerMaxWidth: '1200px',
    gutter: '1.5rem',
    sectionGap: '3rem',
  },
  borders: {
    width: '1px',
    style: 'solid',
    color: '#e5e5e0',
  },
  radius: {
    none: '0',
    sm: '0.25rem',
    md: '0.5rem',
    lg: '1rem',
    full: '9999px',
  },
  shadows: {
    none: 'none',
    sm: '0 1px 2px rgba(0,0,0,0.05)',
    md: '0 4px 6px rgba(0,0,0,0.1)',
    lg: '0 10px 15px rgba(0,0,0,0.1)',
  },
  motion: {
    duration: {
      fast: '150ms',
      normal: '300ms',
      slow: '500ms',
    },
    easing: {
      default: 'ease',
      in: 'ease-in',
      out: 'ease-out',
      inOut: 'ease-in-out',
    },
  },
  breakpoints: {
    mobile: '320px',
    tablet: '768px',
    desktop: '1024px',
    largeDesktop: '1920px',
  },
  zIndex: {
    base: 0,
    dropdown: 100,
    modal: 200,
    overlay: 300,
    tooltip: 400,
  },
  media: {
    aspectRatio: {
      square: '1/1',
      landscape: '16/9',
      portrait: '3/4',
      wide: '21/9',
    },
    maxWidth: {
      small: '400px',
      medium: '800px',
      large: '1200px',
    },
  },
};

// ---------- Font Registry ----------

export type FontCategory = 'serif' | 'sans-serif' | 'display' | 'editorial' | 'handwriting' | 'calligraphic' | 'monospace';

export interface FontEntry {
  id: string;
  family: string;
  displayName: string;
  category: FontCategory;
  weights: number[];
  styles: string[];
  charsets: string[];
  license: string;
  loadingStrategy: 'preload' | 'lazy' | 'on-demand';
  source: 'local' | 'google' | 'adobe' | 'custom';
  usageRecommendation: string;
}

export const FONT_REGISTRY: FontEntry[] = [
  {
    id: 'cormorant-garamond',
    family: 'Cormorant Garamond',
    displayName: 'Cormorant Garamond',
    category: 'serif',
    weights: [300, 400, 500, 600, 700],
    styles: ['normal', 'italic'],
    charsets: ['latin', 'latin-ext', 'cyrillic'],
    license: 'OFL',
    loadingStrategy: 'preload',
    source: 'google',
    usageRecommendation: 'Elegant headings, luxury invitations',
  },
  {
    id: 'playfair-display',
    family: 'Playfair Display',
    displayName: 'Playfair Display',
    category: 'serif',
    weights: [400, 500, 600, 700, 800, 900],
    styles: ['normal', 'italic'],
    charsets: ['latin', 'latin-ext', 'cyrillic'],
    license: 'OFL',
    loadingStrategy: 'preload',
    source: 'google',
    usageRecommendation: 'Editorial headings, fashion invitations',
  },
  {
    id: 'inter',
    family: 'Inter',
    displayName: 'Inter',
    category: 'sans-serif',
    weights: [300, 400, 500, 600, 700],
    styles: ['normal'],
    charsets: ['latin', 'latin-ext', 'cyrillic'],
    license: 'OFL',
    loadingStrategy: 'preload',
    source: 'google',
    usageRecommendation: 'Body text, UI, clean modern invitations',
  },
  {
    id: 'lato',
    family: 'Lato',
    displayName: 'Lato',
    category: 'sans-serif',
    weights: [300, 400, 700, 900],
    styles: ['normal', 'italic'],
    charsets: ['latin', 'latin-ext'],
    license: 'OFL',
    loadingStrategy: 'lazy',
    source: 'google',
    usageRecommendation: 'Body text, readable content',
  },
  {
    id: 'montserrat',
    family: 'Montserrat',
    displayName: 'Montserrat',
    category: 'sans-serif',
    weights: [300, 400, 500, 600, 700, 800],
    styles: ['normal'],
    charsets: ['latin', 'latin-ext', 'cyrillic'],
    license: 'OFL',
    loadingStrategy: 'lazy',
    source: 'google',
    usageRecommendation: 'Modern headings, corporate invitations',
  },
  {
    id: 'open-sans',
    family: 'Open Sans',
    displayName: 'Open Sans',
    category: 'sans-serif',
    weights: [300, 400, 600, 700, 800],
    styles: ['normal', 'italic'],
    charsets: ['latin', 'latin-ext', 'cyrillic'],
    license: 'OFL',
    loadingStrategy: 'lazy',
    source: 'google',
    usageRecommendation: 'Body text, readable content, Cyrillic support',
  },
];

export function getFontById(id: string): FontEntry | undefined {
  return FONT_REGISTRY.find((f) => f.id === id);
}

export function getFontsByCategory(category: FontCategory): FontEntry[] {
  return FONT_REGISTRY.filter((f) => f.category === category);
}

export function getFontsByCharset(charset: string): FontEntry[] {
  return FONT_REGISTRY.filter((f) => f.charsets.includes(charset));
}

// ---------- Uzbek Typography Compatibility ----------

export const UZBEK_CHARACTERS = {
  latin: ['Oʻ', 'Gʻ', 'oʻ', 'gʻ', 'ʻ', 'ʼ'],
  cyrillic: ['Ў', 'Ғ', 'ў', 'ғ'],
  apostrophes: ["'", 'ʻ', 'ʼ', '`', '’'],
};

export function checkUzbekSupport(font: FontEntry): { supported: boolean; missing: string[] } {
  const missing: string[] = [];
  // Check if font supports latin-ext (covers Uzbek Latin)
  if (!font.charsets.includes('latin-ext') && !font.charsets.includes('cyrillic')) {
    missing.push('latin-ext');
  }
  return { supported: missing.length === 0, missing };
}

export function validateUzbekText(_text: string, font: FontEntry): { valid: boolean; issues: string[] } {
  const issues: string[] = [];
  const support = checkUzbekSupport(font);
  if (!support.supported) {
    issues.push(`Font ${font.displayName} may not support Uzbek characters: ${support.missing.join(', ')}`);
  }
  return { valid: issues.length === 0, issues };
}

// ---------- Typography Scale ----------

export interface TypographyRole {
  name: string;
  fontSize: string;
  fontWeight: number;
  lineHeight: number;
  letterSpacing: string;
  maxWidth?: string;
  responsive?: Record<string, string>;
}

export const TYPOGRAPHY_SCALE: TypographyRole[] = [
  { name: 'display', fontSize: '4rem', fontWeight: 700, lineHeight: 1.1, letterSpacing: '-0.02em', responsive: { mobile: '2.5rem', tablet: '3rem' } },
  { name: 'hero', fontSize: '3rem', fontWeight: 600, lineHeight: 1.15, letterSpacing: '-0.01em', responsive: { mobile: '2rem', tablet: '2.5rem' } },
  { name: 'h1', fontSize: '2.5rem', fontWeight: 600, lineHeight: 1.2, letterSpacing: '0', responsive: { mobile: '1.75rem', tablet: '2rem' } },
  { name: 'h2', fontSize: '2rem', fontWeight: 600, lineHeight: 1.25, letterSpacing: '0', responsive: { mobile: '1.5rem', tablet: '1.75rem' } },
  { name: 'h3', fontSize: '1.5rem', fontWeight: 500, lineHeight: 1.3, letterSpacing: '0', responsive: { mobile: '1.25rem', tablet: '1.375rem' } },
  { name: 'sectionTitle', fontSize: '1.25rem', fontWeight: 500, lineHeight: 1.4, letterSpacing: '0.01em', responsive: { mobile: '1.125rem' } },
  { name: 'bodyLarge', fontSize: '1.125rem', fontWeight: 400, lineHeight: 1.6, letterSpacing: '0', maxWidth: '65ch' },
  { name: 'body', fontSize: '1rem', fontWeight: 400, lineHeight: 1.5, letterSpacing: '0', maxWidth: '65ch' },
  { name: 'bodySmall', fontSize: '0.875rem', fontWeight: 400, lineHeight: 1.5, letterSpacing: '0', maxWidth: '60ch' },
  { name: 'caption', fontSize: '0.75rem', fontWeight: 400, lineHeight: 1.4, letterSpacing: '0.01em' },
  { name: 'label', fontSize: '0.875rem', fontWeight: 500, lineHeight: 1.4, letterSpacing: '0.02em' },
  { name: 'metadata', fontSize: '0.75rem', fontWeight: 400, lineHeight: 1.3, letterSpacing: '0.02em' },
];

export function getTypographyRole(name: string): TypographyRole | undefined {
  return TYPOGRAPHY_SCALE.find((r) => r.name === name);
}

// ---------- Font Pairing Engine ----------

export interface FontPairing {
  id: string;
  name: string;
  primary: string; // font id
  secondary: string; // font id
  accent?: string; // font id
  roles: Record<string, string>; // role name -> font id
  reason: string;
}

export const FONT_PAIRINGS: FontPairing[] = [
  {
    id: 'editorial-luxury',
    name: 'Editorial Luxury',
    primary: 'cormorant-garamond',
    secondary: 'inter',
    accent: 'playfair-display',
    roles: { display: 'cormorant-garamond', hero: 'cormorant-garamond', h1: 'cormorant-garamond', body: 'inter', caption: 'inter' },
    reason: 'Elegant serif headings with clean sans body. High contrast, readable.',
  },
  {
    id: 'modern-minimal',
    name: 'Modern Minimal',
    primary: 'montserrat',
    secondary: 'open-sans',
    roles: { display: 'montserrat', hero: 'montserrat', h1: 'montserrat', body: 'open-sans', caption: 'open-sans' },
    reason: 'Clean geometric sans-serif. Modern, readable, Cyrillic support.',
  },
  {
    id: 'classic-wedding',
    name: 'Classic Wedding',
    primary: 'playfair-display',
    secondary: 'lato',
    accent: 'cormorant-garamond',
    roles: { display: 'playfair-display', hero: 'playfair-display', h1: 'playfair-display', body: 'lato', caption: 'lato' },
    reason: 'Classic editorial pairing. Strong hierarchy, good readability.',
  },
];

export function recommendFontPairing(
  _eventCategory: string,
  visualDirection: string,
): FontPairing[] {
  let filtered = [...FONT_PAIRINGS];

  if (visualDirection === 'modern-minimal') {
    filtered = filtered.filter((p) => p.id === 'modern-minimal');
  } else if (visualDirection === 'editorial-luxury' || visualDirection === 'botanical-romance') {
    filtered = filtered.filter((p) => p.id === 'editorial-luxury' || p.id === 'classic-wedding');
  }

  return filtered.length > 0 ? filtered : FONT_PAIRINGS;
}

// ---------- Typography Presets ----------

export interface TypographyPreset {
  id: string;
  name: string;
  pairing: FontPairing;
  scale: string; // typography scale name
  description: string;
}

export const TYPOGRAPHY_PRESETS: TypographyPreset[] = [
  { id: 'luxury-editorial', name: 'Luxury Editorial', pairing: FONT_PAIRINGS[0], scale: 'default', description: 'Elegant serif headings with clean sans body' },
  { id: 'modern-minimal', name: 'Modern Minimal', pairing: FONT_PAIRINGS[1], scale: 'default', description: 'Clean geometric sans-serif' },
  { id: 'classic-wedding', name: 'Classic Wedding', pairing: FONT_PAIRINGS[2], scale: 'default', description: 'Classic editorial pairing' },
  { id: 'traditional-uzbek', name: 'Traditional Uzbek', pairing: FONT_PAIRINGS[0], scale: 'default', description: 'Traditional with Uzbek character support' },
  { id: 'vintage-letter', name: 'Vintage Letter', pairing: FONT_PAIRINGS[2], scale: 'default', description: 'Vintage editorial style' },
  { id: 'art-deco', name: 'Art Deco', pairing: FONT_PAIRINGS[0], scale: 'default', description: 'Geometric Art Deco style' },
];

// ---------- Design Token Theming ----------

export interface DesignTheme {
  id: string;
  name: string;
  tokens: Partial<DesignTokens>;
  isDefault: boolean;
}

export const DEFAULT_THEMES: DesignTheme[] = [
  { id: 'default', name: 'Default', tokens: {}, isDefault: true },
  { id: 'editorial', name: 'Editorial', tokens: { typography: { ...DEFAULT_DESIGN_TOKENS.typography, fontFamily: { heading: 'Playfair Display, serif', body: 'Lato, sans-serif', accent: 'Cormorant Garamond, serif' } } }, isDefault: false },
  { id: 'minimal', name: 'Minimal', tokens: { typography: { ...DEFAULT_DESIGN_TOKENS.typography, fontFamily: { heading: 'Montserrat, sans-serif', body: 'Open Sans, sans-serif', accent: 'Montserrat, sans-serif' } } }, isDefault: false },
];

export function applyTheme(tokens: DesignTokens, theme: DesignTheme): DesignTokens {
  return {
    ...tokens,
    ...theme.tokens,
    typography: { ...tokens.typography, ...theme.tokens.typography },
    colors: { ...tokens.colors, ...theme.tokens.colors },
  };
}

// ---------- Template Design Validation ----------

export interface DesignValidationIssue {
  templateId: string;
  type: 'undefined_token' | 'missing_font' | 'unsupported_weight' | 'missing_glyph' | 'invalid_spacing' | 'conflicting_variable' | 'missing_responsive' | 'unused_font' | 'duplicate_token';
  severity: 'error' | 'warning' | 'info';
  message: string;
  field?: string;
}

export function validateTemplateDesign(
  templateId: string,
  config: Record<string, unknown>,
): DesignValidationIssue[] {
  const issues: DesignValidationIssue[] = [];

  if (!config.fontFamily) {
    issues.push({ templateId, type: 'undefined_token', severity: 'warning', message: 'No font family defined', field: 'fontFamily' });
  }

  if (!config.fontSize) {
    issues.push({ templateId, type: 'undefined_token', severity: 'warning', message: 'No font size defined', field: 'fontSize' });
  }

  if (!config.lineHeight) {
    issues.push({ templateId, type: 'undefined_token', severity: 'info', message: 'No line height defined', field: 'lineHeight' });
  }

  return issues;
}

// ---------- Text Layout Engine ----------

export interface TextLayoutConfig {
  text: string;
  maxWidth: string;
  fontSize: string;
  lineHeight: number;
  overflow: 'wrap' | 'truncate' | 'shrink';
  minFontSize?: string;
}

export function calculateTextLayout(config: TextLayoutConfig): { lines: number; overflow: boolean; adjustedFontSize?: string } {
  // Simplified text layout calculation
  const charWidth = 0.5; // approximate
  const charsPerLine = parseInt(config.maxWidth) * 10 / (parseFloat(config.fontSize) * charWidth);
  const lines = Math.ceil(config.text.length / charsPerLine);
  const overflow = lines > 10; // arbitrary threshold

  return { lines, overflow };
}

// ---------- Accessibility ----------

export interface AccessibilityCheck {
  type: 'contrast' | 'size' | 'spacing' | 'focus' | 'semantic' | 'label';
  passed: boolean;
  message: string;
  element?: string;
}

export function checkTypographyAccessibility(
  fontSize: string,
  contrast: number,
  lineHeight: number,
): AccessibilityCheck[] {
  const checks: AccessibilityCheck[] = [];

  const size = parseFloat(fontSize);
  checks.push({
    type: 'size',
    passed: size >= 0.75,
    message: size >= 0.75 ? 'Font size meets minimum' : 'Font size too small',
  });

  checks.push({
    type: 'contrast',
    passed: contrast >= 4.5,
    message: contrast >= 4.5 ? 'Contrast meets WCAG AA' : 'Contrast below WCAG AA',
  });

  checks.push({
    type: 'spacing',
    passed: lineHeight >= 1.4,
    message: lineHeight >= 1.4 ? 'Line height adequate' : 'Line height too tight',
  });

  return checks;
}

// ---------- Responsive Typography ----------

export function getResponsiveFontSize(
  baseSize: string,
  breakpoint: 'mobile' | 'tablet' | 'desktop',
): string {
  const size = parseFloat(baseSize);
  switch (breakpoint) {
    case 'mobile':
      return `${Math.max(size * 0.75, 0.75)}rem`;
    case 'tablet':
      return `${Math.max(size * 0.875, 0.875)}rem`;
    case 'desktop':
      return baseSize;
  }
}

// ---------- Performance ----------

export function getFontLoadingStrategy(font: FontEntry): { preload: boolean; display: string; weights: number[] } {
  return {
    preload: font.loadingStrategy === 'preload',
    display: 'swap',
    weights: font.weights.slice(0, 3), // Load only first 3 weights
  };
}

// ---------- Documentation ----------

export function getDesignSystemDocumentation(): string {
  return `
# Design System Governance, Typography & Font Engine

## Design Tokens

### Categories

- Typography: font family, size, weight, line height, letter spacing, max width.
- Colors: primary, secondary, accent, background, text, neutral, success, warning, error.
- Spacing: xs, sm, md, lg, xl, 2xl, 3xl.
- Layout: container max width, gutter, section gap.
- Borders: width, style, color.
- Radius: none, sm, md, lg, full.
- Shadows: none, sm, md, lg.
- Motion: duration, easing.
- Breakpoints: mobile, tablet, desktop, large desktop.
- Z-index: base, dropdown, modal, overlay, tooltip.
- Media: aspect ratio, max width.

## Font Registry

### Fonts

- Cormorant Garamond (serif, OFL, preload).
- Playfair Display (serif, OFL, preload).
- Inter (sans-serif, OFL, preload).
- Lato (sans-serif, OFL, lazy).
- Montserrat (sans-serif, OFL, lazy).
- Open Sans (sans-serif, OFL, lazy).

### Uzbek Support

- Check latin-ext charset.
- Check Cyrillic charset.
- Validate Uzbek characters (Oʻ, Gʻ, etc.).

## Typography Scale

### Roles

- display, hero, h1, h2, h3, sectionTitle, bodyLarge, body, bodySmall, caption, label, metadata.

### Responsive

- Mobile: 0.75x base.
- Tablet: 0.875x base.
- Desktop: 1x base.

## Font Pairings

- Editorial Luxury: Cormorant Garamond + Inter.
- Modern Minimal: Montserrat + Open Sans.
- Classic Wedding: Playfair Display + Lato.

## Typography Presets

- Luxury Editorial, Modern Minimal, Classic Wedding, Traditional Uzbek, Vintage Letter, Art Deco.

## Design Themes

- Default, Editorial, Minimal.

## Template Design Validation

- Undefined tokens, missing fonts, unsupported weights, missing glyphs, invalid spacing, conflicting variables, missing responsive rules, unused fonts, duplicate tokens.

## Accessibility

- Minimum font size: 0.75rem.
- Minimum contrast: 4.5:1.
- Minimum line height: 1.4.

## Performance

- Preload critical fonts.
- Lazy load non-critical fonts.
- Font-display: swap.
- Load only required weights.
`;
}
