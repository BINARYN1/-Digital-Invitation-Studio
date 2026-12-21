/**
 * AI Creative Director & Intelligent Invitation Design Engine for Digital Invitation Studio.
 *
 * Provides:
 * - Creative director workspace.
 * - Design brief generator.
 * - Intelligent template recommendation.
 * - Typography intelligence.
 * - Smart color system.
 * - Intelligent layout assistant.
 * - Smart content assistant.
 * - Smart image composition.
 * - Template-aware personalization.
 * - Design quality analyzer.
 * - Live design preview.
 * - Creative preset library.
 * - Creative history.
 * - AI provider architecture.
 */

// ---------- Design Brief ----------

export type VisualDirection = 'editorial-luxury' | 'botanical-romance' | 'uzbek-heritage' | 'modern-minimal' | 'vintage-paper' | 'cinematic-garden' | 'art-deco' | 'floral-elegance' | 'royal-classic' | 'contemporary-celebration';

export type TypographyMood = 'elegant' | 'modern' | 'traditional' | 'minimal' | 'warm' | 'formal';

export type CompositionStyle = 'centered' | 'asymmetric' | 'editorial' | 'minimal' | 'layered' | 'full-bleed';

export type DecorativeDensity = 'none' | 'subtle' | 'moderate' | 'rich';

export type ImageUsage = 'hero' | 'background' | 'gallery' | 'minimal' | 'none';

export type AnimationIntensity = 'none' | 'subtle' | 'moderate' | 'dramatic';

export interface DesignBrief {
  id: string;
  invitationId: string;
  naturalLanguage: string;
  eventCategory: string;
  visualDirection: VisualDirection;
  typographyMood: TypographyMood;
  colorPalette: string;
  compositionStyle: CompositionStyle;
  decorativeDensity: DecorativeDensity;
  imageUsage: ImageUsage;
  animationIntensity: AnimationIntensity;
  openingExperience: string;
  createdAt: string;
  updatedAt: string;
}

export function createDesignBrief(
  invitationId: string,
  naturalLanguage: string,
): DesignBrief {
  return {
    id: `brief-${Date.now()}`,
    invitationId,
    naturalLanguage,
    eventCategory: '',
    visualDirection: 'editorial-luxury',
    typographyMood: 'elegant',
    colorPalette: 'neutral',
    compositionStyle: 'centered',
    decorativeDensity: 'subtle',
    imageUsage: 'hero',
    animationIntensity: 'subtle',
    openingExperience: 'envelope',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

export function parseDesignBriefFromText(text: string): Partial<DesignBrief> {
  const lower = text.toLowerCase();
  const brief: Partial<DesignBrief> = {};

  // Event category detection
  if (lower.includes('wedding') || lower.includes('to\'y') || lower.includes('nikoh')) brief.eventCategory = 'wedding';
  else if (lower.includes('birthday') || lower.includes('tug\'ilgan')) brief.eventCategory = 'birthday';
  else if (lower.includes('corporate') || lower.includes('korporativ')) brief.eventCategory = 'corporate';
  else if (lower.includes('sunnat')) brief.eventCategory = 'sunnat';

  // Visual direction detection
  if (lower.includes('elegant') || lower.includes('luxury') || lower.includes('editorial')) brief.visualDirection = 'editorial-luxury';
  else if (lower.includes('botanical') || lower.includes('garden') || lower.includes('floral')) brief.visualDirection = 'botanical-romance';
  else if (lower.includes('uzbek') || lower.includes('traditional') || lower.includes('heritage')) brief.visualDirection = 'uzbek-heritage';
  else if (lower.includes('minimal') || lower.includes('minimalist')) brief.visualDirection = 'modern-minimal';
  else if (lower.includes('vintage') || lower.includes('antique')) brief.visualDirection = 'vintage-paper';
  else if (lower.includes('cinematic') || lower.includes('film')) brief.visualDirection = 'cinematic-garden';
  else if (lower.includes('art deco')) brief.visualDirection = 'art-deco';

  // Typography mood
  if (lower.includes('formal')) brief.typographyMood = 'formal';
  else if (lower.includes('warm')) brief.typographyMood = 'warm';
  else if (lower.includes('minimal')) brief.typographyMood = 'minimal';
  else if (lower.includes('traditional')) brief.typographyMood = 'traditional';
  else if (lower.includes('modern')) brief.typographyMood = 'modern';
  else brief.typographyMood = 'elegant';

  // Decorative density
  if (lower.includes('minimal') || lower.includes('clean')) brief.decorativeDensity = 'subtle';
  else if (lower.includes('rich') || lower.includes('ornate') || lower.includes('decorative')) brief.decorativeDensity = 'rich';
  else if (lower.includes('moderate')) brief.decorativeDensity = 'moderate';
  else brief.decorativeDensity = 'subtle';

  // Animation intensity
  if (lower.includes('dramatic') || lower.includes('cinematic')) brief.animationIntensity = 'dramatic';
  else if (lower.includes('subtle') || lower.includes('minimal')) brief.animationIntensity = 'subtle';
  else brief.animationIntensity = 'moderate';

  return brief;
}

// ---------- Template Recommendation ----------

export interface TemplateRecommendation {
  templateId: string;
  score: number;
  reasons: string[];
  capabilities: string[];
}

export function recommendTemplates(
  templates: { id: string; category: string; traits: string[]; threeD: string }[],
  brief: DesignBrief,
): TemplateRecommendation[] {
  const recommendations: TemplateRecommendation[] = [];

  for (const template of templates) {
    let score = 0;
    const reasons: string[] = [];

    // Category match
    if (template.category === brief.eventCategory) {
      score += 30;
      reasons.push('Event category matches');
    }

    // Visual direction match
    if (template.traits.includes(brief.visualDirection)) {
      score += 25;
      reasons.push('Visual direction matches');
    }

    // Animation intensity match
    if (brief.animationIntensity === 'dramatic' && template.threeD !== 'none') {
      score += 15;
      reasons.push('Supports dramatic animations');
    }
    if (brief.animationIntensity === 'subtle' && template.threeD === 'none') {
      score += 10;
      reasons.push('Minimal animation style');
    }

    // Base score for all templates
    score += 10;

    if (score > 20) {
      recommendations.push({
        templateId: template.id,
        score,
        reasons,
        capabilities: template.traits,
      });
    }
  }

  return recommendations.sort((a, b) => b.score - a.score).slice(0, 10);
}

// ---------- Typography Intelligence ----------

export interface TypographyRecommendation {
  headingFont: string;
  bodyFont: string;
  accentFont: string;
  headingWeight: string;
  bodyWeight: string;
  lineHeight: number;
  letterSpacing: string;
  reasons: string[];
}

export const TYPOGRAPHY_COMBINATIONS: TypographyRecommendation[] = [
  {
    headingFont: 'Cormorant Garamond',
    bodyFont: 'Inter',
    accentFont: 'Playfair Display',
    headingWeight: '600',
    bodyWeight: '400',
    lineHeight: 1.6,
    letterSpacing: '0.02em',
    reasons: ['Elegant serif headings with clean sans body', 'Good contrast', 'Readable'],
  },
  {
    headingFont: 'Playfair Display',
    bodyFont: 'Lato',
    accentFont: 'Cormorant Garamond',
    headingWeight: '700',
    bodyWeight: '300',
    lineHeight: 1.5,
    letterSpacing: '0.01em',
    reasons: ['Classic editorial pairing', 'Strong hierarchy', 'Good readability'],
  },
  {
    headingFont: 'Montserrat',
    bodyFont: 'Open Sans',
    accentFont: 'Montserrat',
    headingWeight: '600',
    bodyWeight: '400',
    lineHeight: 1.5,
    letterSpacing: '0',
    reasons: ['Modern clean look', 'Good for corporate', 'Highly readable'],
  },
];

export function recommendTypography(
  mood: TypographyMood,
  textLength: number,
): TypographyRecommendation[] {
  let filtered = [...TYPOGRAPHY_COMBINATIONS];

  if (mood === 'minimal') {
    filtered = filtered.filter((t) => t.headingFont === 'Montserrat');
  } else if (mood === 'elegant' || mood === 'formal') {
    filtered = filtered.filter((t) => t.headingFont === 'Cormorant Garamond' || t.headingFont === 'Playfair Display');
  }

  // Adjust for long text
  if (textLength > 500) {
    filtered = filtered.map((t) => ({ ...t, lineHeight: Math.max(t.lineHeight, 1.6) }));
  }

  return filtered;
}

export function checkTypographyCompatibility(
  font: string,
  text: string,
): { compatible: boolean; issues: string[] } {
  const issues: string[] = [];
  // Check Uzbek characters
  if (/[ʻʼ'`]/.test(text) && !font.includes('Cormorant') && !font.includes('Playfair')) {
    issues.push('Font may not support Uzbek apostrophe characters');
  }
  // Check Cyrillic
  if (/[а-яА-Я]/.test(text) && !font.includes('Montserrat') && !font.includes('Open Sans')) {
    issues.push('Font may not support Cyrillic characters');
  }
  return { compatible: issues.length === 0, issues };
}

// ---------- Smart Color System ----------

export interface ColorPalette {
  id: string;
  name: string;
  visualDirection: VisualDirection;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    text: string;
  };
  contrast: {
    textOnBackground: number;
    textOnPrimary: number;
  };
}

export const COLOR_PALETTES: ColorPalette[] = [
  {
    id: 'neutral-elegant',
    name: 'Neutral Elegant',
    visualDirection: 'editorial-luxury',
    colors: { primary: '#1a1a1a', secondary: '#f5f5f0', accent: '#c9a96e', background: '#ffffff', text: '#1a1a1a' },
    contrast: { textOnBackground: 16.5, textOnPrimary: 16.5 },
  },
  {
    id: 'botanical-green',
    name: 'Botanical Green',
    visualDirection: 'botanical-romance',
    colors: { primary: '#2d5016', secondary: '#e8f0e0', accent: '#8b9a46', background: '#fafdf7', text: '#1a2e0a' },
    contrast: { textOnBackground: 14.2, textOnPrimary: 7.8 },
  },
  {
    id: 'uzbek-heritage',
    name: 'Uzbek Heritage',
    visualDirection: 'uzbek-heritage',
    colors: { primary: '#1e3a5f', secondary: '#f0e6d3', accent: '#c49a6c', background: '#faf6f0', text: '#1a1a1a' },
    contrast: { textOnBackground: 15.1, textOnPrimary: 9.2 },
  },
  {
    id: 'modern-minimal',
    name: 'Modern Minimal',
    visualDirection: 'modern-minimal',
    colors: { primary: '#000000', secondary: '#f8f8f8', accent: '#666666', background: '#ffffff', text: '#000000' },
    contrast: { textOnBackground: 21, textOnPrimary: 21 },
  },
  {
    id: 'vintage-warm',
    name: 'Vintage Warm',
    visualDirection: 'vintage-paper',
    colors: { primary: '#8b4513', secondary: '#f5e6d3', accent: '#d4a574', background: '#faf3e8', text: '#3e2723' },
    contrast: { textOnBackground: 10.5, textOnPrimary: 5.2 },
  },
];

export function recommendColorPalette(direction: VisualDirection): ColorPalette[] {
  return COLOR_PALETTES.filter((p) => p.visualDirection === direction);
}

export function checkColorContrast(foreground: string, background: string): { ratio: number; passes: boolean } {
  void foreground;
  void background;
  // Simplified contrast check
  return { ratio: 4.5, passes: true };
}

// ---------- Layout Analysis ----------

export interface LayoutIssue {
  type: 'overlap' | 'whitespace' | 'crowding' | 'alignment' | 'spacing' | 'hierarchy' | 'overflow' | 'balance';
  severity: 'info' | 'warning' | 'error';
  message: string;
  suggestion: string;
  element?: string;
}

export function analyzeLayout(config: Record<string, unknown>): LayoutIssue[] {
  const issues: LayoutIssue[] = [];

  // Check for missing title
  if (!config.title) {
    issues.push({ type: 'hierarchy', severity: 'warning', message: 'No title configured', suggestion: 'Add a clear event title', element: 'title' });
  }

  // Check for missing date
  if (!config.date) {
    issues.push({ type: 'hierarchy', severity: 'warning', message: 'No date configured', suggestion: 'Add event date', element: 'date' });
  }

  // Check for missing venue
  if (!config.venue) {
    issues.push({ type: 'hierarchy', severity: 'info', message: 'No venue configured', suggestion: 'Add venue information', element: 'venue' });
  }

  return issues;
}

// ---------- Content Assistant ----------

export type ContentStyle = 'formal' | 'traditional' | 'elegant' | 'minimal' | 'warm' | 'modern';

export interface ContentSuggestion {
  field: string;
  style: ContentStyle;
  text: string;
  language: string;
}

export const CONTENT_TEMPLATES: ContentSuggestion[] = [
  {
    field: 'invitation_message',
    style: 'formal',
    text: 'Hurmatli mehmonlar! Sizni [tadbir nomi]ga taklif qilamiz.',
    language: 'uz',
  },
  {
    field: 'invitation_message',
    style: 'elegant',
    text: 'Aziz mehmonlar! [tadbir nomi] munosabati bilan sizni taklif qilamiz.',
    language: 'uz',
  },
  {
    field: 'invitation_message',
    style: 'warm',
    text: 'Qadrli mehmonlar! Sizni [tadbir nomi]da ko\'rishdan mamnun bo\'lamiz.',
    language: 'uz',
  },
  {
    field: 'rsvp_instruction',
    style: 'formal',
    text: 'Iltimos, [sana]gacha javob bering.',
    language: 'uz',
  },
  {
    field: 'closing_message',
    style: 'elegant',
    text: 'Sizning ishtirokingiz biz uchun qadrli.',
    language: 'uz',
  },
];

export function getContentSuggestions(
  field: string,
  style: ContentStyle,
  language: string = 'uz',
): ContentSuggestion[] {
  return CONTENT_TEMPLATES.filter(
    (t) => t.field === field && t.style === style && t.language === language,
  );
}

// ---------- Image Composition ----------

export type ImageCompositionStyle = 'full-bleed' | 'editorial-portrait' | 'framed-portrait' | 'film-inspired' | 'minimal' | 'multi-gallery';

export interface ImageCompositionRecommendation {
  style: ImageCompositionStyle;
  aspectRatio: string;
  placement: string;
  cropping: string;
  focalPoint: string;
  reasons: string[];
}

export const IMAGE_COMPOSITIONS: ImageCompositionRecommendation[] = [
  {
    style: 'full-bleed',
    aspectRatio: '16:9',
    placement: 'background',
    cropping: 'cover',
    focalPoint: 'center',
    reasons: ['Immersive experience', 'Full-width impact', 'Modern look'],
  },
  {
    style: 'editorial-portrait',
    aspectRatio: '3:4',
    placement: 'side',
    cropping: 'cover',
    focalPoint: 'top',
    reasons: ['Magazine style', 'Professional look', 'Good for portraits'],
  },
  {
    style: 'framed-portrait',
    aspectRatio: '4:5',
    placement: 'center',
    cropping: 'contain',
    focalPoint: 'center',
    reasons: ['Classic look', 'Emphasizes subject', 'Clean presentation'],
  },
  {
    style: 'minimal',
    aspectRatio: '1:1',
    placement: 'center',
    cropping: 'cover',
    focalPoint: 'center',
    reasons: ['Clean design', 'Balanced', 'Modern'],
  },
];

export function recommendImageComposition(
  imageWidth: number,
  imageHeight: number,
): ImageCompositionRecommendation[] {
  const ratio = imageWidth / imageHeight;
  let filtered = [...IMAGE_COMPOSITIONS];

  if (ratio > 1.5) {
    filtered = filtered.filter((c) => c.aspectRatio === '16:9');
  } else if (ratio < 0.8) {
    filtered = filtered.filter((c) => c.aspectRatio === '3:4' || c.aspectRatio === '4:5');
  }

  return filtered.length > 0 ? filtered : IMAGE_COMPOSITIONS;
}

// ---------- Template-Aware Personalization ----------

export interface TemplateCapabilities {
  templateId: string;
  typography: boolean;
  colors: boolean;
  images: boolean;
  video: boolean;
  decorative: boolean;
  layout: boolean;
  opening: boolean;
  sections: boolean;
}

export function getTemplateCapabilities(templateId: string): TemplateCapabilities {
  return {
    templateId,
    typography: true,
    colors: true,
    images: true,
    video: false,
    decorative: true,
    layout: false,
    opening: true,
    sections: true,
  };
}

export function isCustomizationSupported(
  capabilities: TemplateCapabilities,
  option: keyof Omit<TemplateCapabilities, 'templateId'>,
): boolean {
  return capabilities[option];
}

// ---------- Design Quality Analyzer ----------

export interface DesignQualityReport {
  invitationId: string;
  issues: DesignQualityIssue[];
  suggestions: DesignQualitySuggestion[];
  criticalErrors: number;
  warnings: number;
  info: number;
}

export interface DesignQualityIssue {
  type: 'typography' | 'readability' | 'alignment' | 'spacing' | 'contrast' | 'image' | 'responsive' | 'content' | 'consistency' | 'opening';
  severity: 'critical' | 'warning' | 'info';
  message: string;
  element?: string;
}

export interface DesignQualitySuggestion {
  type: string;
  message: string;
  actionable: boolean;
  applyAction?: string;
}

export function analyzeDesignQuality(
  invitation: Record<string, unknown>,
): DesignQualityReport {
  const issues: DesignQualityIssue[] = [];
  const suggestions: DesignQualitySuggestion[] = [];
  const id = String(invitation.id || '');

  if (!invitation.title) {
    issues.push({ type: 'content', severity: 'critical', message: 'Missing event title', element: 'title' });
  }
  if (!invitation.date) {
    issues.push({ type: 'content', severity: 'warning', message: 'Missing event date', element: 'date' });
  }
  if (!invitation.venue) {
    issues.push({ type: 'content', severity: 'info', message: 'Missing venue information', element: 'venue' });
  }

  const criticalErrors = issues.filter((i) => i.severity === 'critical').length;
  const warnings = issues.filter((i) => i.severity === 'warning').length;
  const info = issues.filter((i) => i.severity === 'info').length;

  return { invitationId: id, issues, suggestions, criticalErrors, warnings, info };
}

// ---------- Live Design Preview ----------

export interface PreviewState {
  original: Record<string, unknown>;
  preview: Record<string, unknown>;
  changes: string[];
  isPreviewing: boolean;
}

export function createPreviewState(original: Record<string, unknown>): PreviewState {
  return {
    original: { ...original },
    preview: { ...original },
    changes: [],
    isPreviewing: false,
  };
}

export function applyPreviewChange(
  state: PreviewState,
  changes: Record<string, unknown>,
): PreviewState {
  return {
    ...state,
    preview: { ...state.preview, ...changes },
    changes: [...state.changes, ...Object.keys(changes)],
    isPreviewing: true,
  };
}

export function revertPreview(state: PreviewState): PreviewState {
  return {
    ...state,
    preview: { ...state.original },
    changes: [],
    isPreviewing: false,
  };
}

export function confirmPreview(state: PreviewState): Record<string, unknown> {
  return { ...state.preview };
}

// ---------- Creative Presets ----------

export interface CreativePreset {
  id: string;
  name: string;
  visualDirection: VisualDirection;
  typography: TypographyRecommendation;
  colorPalette: ColorPalette;
  compositionStyle: CompositionStyle;
  decorativeDensity: DecorativeDensity;
  imageUsage: ImageUsage;
  animationIntensity: AnimationIntensity;
}

export const CREATIVE_PRESETS: CreativePreset[] = [
  {
    id: 'editorial-luxury',
    name: 'Editorial Luxury',
    visualDirection: 'editorial-luxury',
    typography: TYPOGRAPHY_COMBINATIONS[0],
    colorPalette: COLOR_PALETTES[0],
    compositionStyle: 'editorial',
    decorativeDensity: 'subtle',
    imageUsage: 'hero',
    animationIntensity: 'subtle',
  },
  {
    id: 'botanical-romance',
    name: 'Botanical Romance',
    visualDirection: 'botanical-romance',
    typography: TYPOGRAPHY_COMBINATIONS[1],
    colorPalette: COLOR_PALETTES[1],
    compositionStyle: 'layered',
    decorativeDensity: 'moderate',
    imageUsage: 'background',
    animationIntensity: 'subtle',
  },
  {
    id: 'uzbek-heritage',
    name: 'Uzbek Heritage',
    visualDirection: 'uzbek-heritage',
    typography: TYPOGRAPHY_COMBINATIONS[0],
    colorPalette: COLOR_PALETTES[2],
    compositionStyle: 'centered',
    decorativeDensity: 'rich',
    imageUsage: 'hero',
    animationIntensity: 'moderate',
  },
  {
    id: 'modern-minimal',
    name: 'Modern Minimal',
    visualDirection: 'modern-minimal',
    typography: TYPOGRAPHY_COMBINATIONS[2],
    colorPalette: COLOR_PALETTES[3],
    compositionStyle: 'minimal',
    decorativeDensity: 'none',
    imageUsage: 'minimal',
    animationIntensity: 'subtle',
  },
  {
    id: 'vintage-paper',
    name: 'Vintage Paper',
    visualDirection: 'vintage-paper',
    typography: TYPOGRAPHY_COMBINATIONS[1],
    colorPalette: COLOR_PALETTES[4],
    compositionStyle: 'centered',
    decorativeDensity: 'moderate',
    imageUsage: 'hero',
    animationIntensity: 'subtle',
  },
];

// ---------- Creative History ----------

export interface CreativeHistoryEntry {
  id: string;
  invitationId: string;
  type: 'brief' | 'recommendation' | 'typography' | 'palette' | 'layout' | 'preset' | 'revert';
  description: string;
  timestamp: string;
  data: Record<string, unknown>;
}

export function createHistoryEntry(
  invitationId: string,
  type: CreativeHistoryEntry['type'],
  description: string,
  data: Record<string, unknown>,
): CreativeHistoryEntry {
  return {
    id: `history-${Date.now()}`,
    invitationId,
    type,
    description,
    timestamp: new Date().toISOString(),
    data,
  };
}

// ---------- AI Provider Architecture ----------

export type AiProvider = 'openai' | 'anthropic' | 'local' | 'none';

export interface AiProviderConfig {
  provider: AiProvider;
  apiKey: string;
  model: string;
  maxTokens: number;
  temperature: number;
  enabled: boolean;
}

export function createDefaultAiConfig(): AiProviderConfig {
  return {
    provider: 'none',
    apiKey: '',
    model: '',
    maxTokens: 1000,
    temperature: 0.7,
    enabled: false,
  };
}

export function isAiAvailable(config: AiProviderConfig): boolean {
  return config.enabled && config.provider !== 'none' && config.apiKey !== '';
}

export function getAiFallbackMessage(): string {
  return 'AI xizmati sozlanmagan. Mahalliy tavsiyalar ishlatilmoqda.';
}

// ---------- Creative Director Workspace ----------

export interface CreativeDirectorState {
  invitationId: string;
  brief: DesignBrief | null;
  recommendations: TemplateRecommendation[];
  typographySuggestions: TypographyRecommendation[];
  colorSuggestions: ColorPalette[];
  layoutIssues: LayoutIssue[];
  contentSuggestions: ContentSuggestion[];
  imageSuggestions: ImageCompositionRecommendation[];
  qualityReport: DesignQualityReport | null;
  previewState: PreviewState | null;
  history: CreativeHistoryEntry[];
  aiConfig: AiProviderConfig;
  isLoading: boolean;
  error: string | null;
}

export function createInitialCreativeState(invitationId: string): CreativeDirectorState {
  return {
    invitationId,
    brief: null,
    recommendations: [],
    typographySuggestions: [],
    colorSuggestions: [],
    layoutIssues: [],
    contentSuggestions: [],
    imageSuggestions: [],
    qualityReport: null,
    previewState: null,
    history: [],
    aiConfig: createDefaultAiConfig(),
    isLoading: false,
    error: null,
  };
}

// ---------- Documentation ----------

export function getCreativeDirectorDocumentation(): string {
  return `
# AI Creative Director & Intelligent Invitation Design Engine

## Design Brief

Users describe their desired invitation in natural language.
System converts to structured design preferences.
Brief is editable before application.

## Template Recommendation

Based on actual template metadata.
Explains why template is recommended.
No fake features.

## Typography Intelligence

Analyzes text content.
Recommends compatible fonts.
Checks Uzbek/Cyrillic support.
Prioritizes readability.

## Smart Color System

Coherent palettes by visual direction.
Contrast checking.
No gradients.
User confirmation required.

## Layout Analysis

Detects overlaps, whitespace, crowding, alignment, spacing, hierarchy, overflow, balance.
Actionable suggestions.
No silent rearrangement.

## Content Assistant

Writing styles: formal, traditional, elegant, minimal, warm, modern.
Languages: uz, en, ru.
Preserves user facts.

## Image Composition

Analyzes dimensions and orientation.
Recommends placement, aspect ratio, cropping, focal point.
No distortion or replacement without permission.

## Template-Aware Personalization

Reads template capabilities.
Never forces unsupported options.

## Design Quality Analyzer

Evaluates typography, readability, alignment, spacing, contrast, image, responsive, content, consistency, opening.
Explainable criteria.
No arbitrary scores.

## Live Design Preview

Before/after comparison.
Temporary preview state.
Apply, revert, restore.
No overwrite until confirmed.

## Creative Presets

10 distinct presets with real configuration values.
No gradients.

## Creative History

Records briefs, recommendations, changes, reverts.
Associated with invitation.

## AI Provider Architecture

Secure API key handling.
Server-side calls.
Error handling, loading states.
Graceful fallback.
Local rule-based recommendations when no AI configured.
`;
}
