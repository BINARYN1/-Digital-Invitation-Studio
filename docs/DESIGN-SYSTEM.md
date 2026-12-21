# Design System Governance, Typography & Font Engine

Date: 2026-12-21
Project: Digital Invitation Studio

## 1. Design Tokens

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

## 2. Font Registry

### Fonts

| Font | Category | License | Strategy | Source |
|------|----------|---------|----------|--------|
| Cormorant Garamond | serif | OFL | preload | Google |
| Playfair Display | serif | OFL | preload | Google |
| Inter | sans-serif | OFL | preload | Google |
| Lato | sans-serif | OFL | lazy | Google |
| Montserrat | sans-serif | OFL | lazy | Google |
| Open Sans | sans-serif | OFL | lazy | Google |

### Uzbek Support

- Check latin-ext charset.
- Check Cyrillic charset.
- Validate Uzbek characters (Oʻ, Gʻ, etc.).

## 3. Typography Scale

### Roles

| Role | Size | Weight | Line Height | Letter Spacing |
|------|------|--------|-------------|----------------|
| display | 4rem | 700 | 1.1 | -0.02em |
| hero | 3rem | 600 | 1.15 | -0.01em |
| h1 | 2.5rem | 600 | 1.2 | 0 |
| h2 | 2rem | 600 | 1.25 | 0 |
| h3 | 1.5rem | 500 | 1.3 | 0 |
| sectionTitle | 1.25rem | 500 | 1.4 | 0.01em |
| bodyLarge | 1.125rem | 400 | 1.6 | 0 |
| body | 1rem | 400 | 1.5 | 0 |
| bodySmall | 0.875rem | 400 | 1.5 | 0 |
| caption | 0.75rem | 400 | 1.4 | 0.01em |
| label | 0.875rem | 500 | 1.4 | 0.02em |
| metadata | 0.75rem | 400 | 1.3 | 0.02em |

### Responsive

- Mobile: 0.75x base.
- Tablet: 0.875x base.
- Desktop: 1x base.

## 4. Font Pairings

| Pairing | Primary | Secondary | Accent | Reason |
|---------|---------|-----------|--------|--------|
| Editorial Luxury | Cormorant Garamond | Inter | Playfair Display | Elegant serif + clean sans |
| Modern Minimal | Montserrat | Open Sans | — | Clean geometric sans |
| Classic Wedding | Playfair Display | Lato | Cormorant Garamond | Classic editorial |

## 5. Typography Presets

- Luxury Editorial, Modern Minimal, Classic Wedding, Traditional Uzbek, Vintage Letter, Art Deco.

## 6. Design Themes

- Default, Editorial, Minimal.

## 7. Template Design Validation

### Issue Types

- undefined_token, missing_font, unsupported_weight, missing_glyph, invalid_spacing, conflicting_variable, missing_responsive, unused_font, duplicate_token.

## 8. Accessibility

- Minimum font size: 0.75rem.
- Minimum contrast: 4.5:1.
- Minimum line height: 1.4.

## 9. Performance

- Preload critical fonts.
- Lazy load non-critical fonts.
- Font-display: swap.
- Load only required weights (first 3).

## 10. Implementation

### Files

- `src/lib/design-system.ts` — Design system engine.
- `docs/DESIGN-SYSTEM.md` — Documentation.
- `.agents/skills/design-system/SKILL.md` — Agent skill.

### API

```typescript
// Design tokens
DEFAULT_DESIGN_TOKENS: DesignTokens

// Font registry
getFontById(id): FontEntry | undefined
getFontsByCategory(category): FontEntry[]
getFontsByCharset(charset): FontEntry[]

// Uzbek support
checkUzbekSupport(font): { supported: boolean; missing: string[] }
validateUzbekText(text, font): { valid: boolean; issues: string[] }

// Typography scale
getTypographyRole(name): TypographyRole | undefined

// Font pairing
recommendFontPairing(eventCategory, visualDirection): FontPairing[]

// Theme
applyTheme(tokens, theme): DesignTokens

// Validation
validateTemplateDesign(templateId, config): DesignValidationIssue[]

// Text layout
calculateTextLayout(config): { lines: number; overflow: boolean; adjustedFontSize?: string }

// Accessibility
checkTypographyAccessibility(fontSize, contrast, lineHeight): AccessibilityCheck[]

// Responsive
getResponsiveFontSize(baseSize, breakpoint): string

// Performance
getFontLoadingStrategy(font): { preload: boolean; display: string; weights: number[] }

// Documentation
getDesignSystemDocumentation(): string
```

## 11. Important Notes

- **Do not load all fonts on every page.** Load only required fonts.
- **Do not use arbitrary font sizes.** Use typography scale.
- **Do not ignore Uzbek characters.** Validate support.
- **Do not break template identity.** Preserve original typography.
- **Do not use gradients.** Flat colors only.

## 12. Release Checklist

- [ ] Design tokens consistent.
- [ ] Font registry complete.
- [ ] Font loading optimized.
- [ ] Uzbek characters render.
- [ ] Typography scale applied.
- [ ] Font pairings work.
- [ ] Presets distinct.
- [ ] Themes work.
- [ ] Validation detects issues.
- [ ] Accessibility passes.
- [ ] Responsive works.
- [ ] Performance optimized.
- [ ] All test cases pass.