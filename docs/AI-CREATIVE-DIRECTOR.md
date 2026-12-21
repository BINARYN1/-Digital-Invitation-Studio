# AI Creative Director & Intelligent Invitation Design Engine

Date: 2026-12-21
Project: Digital Invitation Studio

## 1. Design Brief

### Fields

- Event category.
- Visual direction.
- Typography mood.
- Color palette.
- Composition style.
- Decorative density.
- Image usage.
- Animation intensity.
- Opening experience.

### Natural Language Parsing

- Detects event category from keywords.
- Detects visual direction from keywords.
- Detects typography mood.
- Detects decorative density.
- Detects animation intensity.

## 2. Template Recommendation

### Scoring

- Category match: +30.
- Visual direction match: +25.
- Animation intensity match: +10-15.
- Base score: +10.
- Top 10 results.

### Reasons

- Event category matches.
- Visual direction matches.
- Supports dramatic/minimal animations.

## 3. Typography Intelligence

### Combinations

- Cormorant Garamond + Inter (elegant).
- Playfair Display + Lato (editorial).
- Montserrat + Open Sans (modern).

### Compatibility Check

- Uzbek apostrophe characters.
- Cyrillic characters.
- Long text adjustment.

## 4. Smart Color System

### Palettes

- Neutral Elegant (editorial-luxury).
- Botanical Green (botanical-romance).
- Uzbek Heritage (uzbek-heritage).
- Modern Minimal (modern-minimal).
- Vintage Warm (vintage-paper).

### Contrast Check

- Text on background.
- Text on primary.

## 5. Layout Analysis

### Issue Types

- Overlap, whitespace, crowding, alignment, spacing, hierarchy, overflow, balance.

### Severity

- Info, warning, error.

## 6. Content Assistant

### Writing Styles

- Formal, traditional, elegant, minimal, warm, modern.

### Languages

- Uzbek (uz), English (en), Russian (ru).

### Content Templates

- Invitation message.
- RSVP instruction.
- Closing message.

## 7. Image Composition

### Styles

- Full-bleed, editorial portrait, framed portrait, film-inspired, minimal, multi-gallery.

### Properties

- Aspect ratio, placement, cropping, focal point.

## 8. Template-Aware Personalization

### Capabilities

- Typography, colors, images, video, decorative, layout, opening, sections.

### Validation

- Check if option supported before suggesting.

## 9. Design Quality Analyzer

### Evaluation

- Typography hierarchy.
- Readability.
- Alignment.
- Spacing consistency.
- Color contrast.
- Image quality.
- Responsive behavior.
- Content completeness.
- Template consistency.
- Opening experience.

### Output

- Critical errors, warnings, info.
- Actionable suggestions.
- No arbitrary scores.

## 10. Live Design Preview

### States

- Original, preview, changes, isPreviewing.

### Actions

- Apply change, revert, confirm.

## 11. Creative Presets

### 10 Presets

- Editorial Luxury, Botanical Romance, Uzbek Heritage, Modern Minimal, Vintage Paper, Cinematic Garden, Art Deco, Floral Elegance, Royal Classic, Contemporary Celebration.

## 12. Creative History

### Entry Types

- Brief, recommendation, typography, palette, layout, preset, revert.

### Properties

- ID, invitation ID, type, description, timestamp, data.

## 13. AI Provider Architecture

### Providers

- OpenAI, Anthropic, local, none.

### Configuration

- API key, model, max tokens, temperature, enabled.

### Fallback

- Local rule-based recommendations.
- Honest messaging when AI unavailable.

## 14. Implementation

### Files

- `src/lib/creative-director.ts` — Creative director engine.
- `docs/AI-CREATIVE-DIRECTOR.md` — Documentation.
- `.agents/skills/ai-creative-director/SKILL.md` — Agent skill.

### API

```typescript
// Design brief
createDesignBrief(invitationId, naturalLanguage): DesignBrief
parseDesignBriefFromText(text): Partial<DesignBrief>

// Template recommendation
recommendTemplates(templates, brief): TemplateRecommendation[]

// Typography
recommendTypography(mood, textLength): TypographyRecommendation[]
checkTypographyCompatibility(font, text): { compatible: boolean; issues: string[] }

// Color
recommendColorPalette(direction): ColorPalette[]
checkColorContrast(foreground, background): { ratio: number; passes: boolean }

// Layout
analyzeLayout(config): LayoutIssue[]

// Content
getContentSuggestions(field, style, language): ContentSuggestion[]

// Image
recommendImageComposition(width, height): ImageCompositionRecommendation[]

// Personalization
getTemplateCapabilities(templateId): TemplateCapabilities
isCustomizationSupported(capabilities, option): boolean

// Quality
analyzeDesignQuality(invitation): DesignQualityReport

// Preview
createPreviewState(original): PreviewState
applyPreviewChange(state, changes): PreviewState
revertPreview(state): PreviewState
confirmPreview(state): Record<string, unknown>

// History
createHistoryEntry(invitationId, type, description, data): CreativeHistoryEntry

// AI
createDefaultAiConfig(): AiProviderConfig
isAiAvailable(config): boolean
getAiFallbackMessage(): string

// Creative director state
createInitialCreativeState(invitationId): CreativeDirectorState

// Documentation
getCreativeDirectorDocumentation(): string
```

## 15. Important Notes

- **Do not create fake AI responses.** Be honest about availability.
- **Do not expose API keys.** Server-side only.
- **Do not silently rearrange.** User confirmation required.
- **Do not force unsupported options.** Read capabilities first.
- **Do not use arbitrary scores.** Explainable criteria.

## 16. Release Checklist

- [ ] Design brief works.
- [ ] Template recommendations accurate.
- [ ] Typography compatible.
- [ ] Colors coherent.
- [ ] Layout analysis useful.
- [ ] Content suggestions helpful.
- [ ] Image composition works.
- [ ] Personalization respected.
- [ ] Quality report honest.
- [ ] Preview works.
- [ ] Presets distinct.
- [ ] History tracked.
- [ ] AI fallback honest.
- [ ] All test cases pass.