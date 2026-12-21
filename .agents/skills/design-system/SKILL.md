---
name: design-system
description: Design system governance, typography and font engine for Digital Invitation Studio. Covers design tokens, font registry, font loading, Uzbek typography, typography scale, template typography, font pairing, typography controls, text layout, presets, theming, component consistency, validation, accessibility, visual regression, responsive typography, and performance.
---

# Design System Governance, Typography & Font Engine

## Purpose

Use this skill to understand and maintain the design system for Digital Invitation Studio. Covers design tokens, font registry, font loading, Uzbek typography, typography scale, template typography, font pairing, typography controls, text layout, presets, theming, component consistency, validation, accessibility, visual regression, responsive typography, and performance.

## When to use

- Adding design system features.
- Debugging typography issues.
- Improving font loading.
- Before production release.

## Design Tokens

### Categories

- Typography, colors, spacing, layout, borders, radius, shadows, motion, breakpoints, z-index, media.

### Usage

- Centralized configuration.
- Template-specific overrides.
- Platform UI and invitation styling separate.

## Font Registry

### Fonts

- Cormorant Garamond (serif, OFL, preload).
- Playfair Display (serif, OFL, preload).
- Inter (sans-serif, OFL, preload).
- Lato (sans-serif, OFL, lazy).
- Montserrat (sans-serif, OFL, lazy).
- Open Sans (sans-serif, OFL, lazy).

### Categories

- Serif, sans-serif, display, editorial, handwriting, calligraphic, monospace.

### Uzbek Support

- Check latin-ext charset.
- Check Cyrillic charset.
- Validate Uzbek characters.

## Typography Scale

### Roles

- display, hero, h1, h2, h3, sectionTitle, bodyLarge, body, bodySmall, caption, label, metadata.

### Responsive

- Mobile: 0.75x.
- Tablet: 0.875x.
- Desktop: 1x.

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

## Common Mistakes

- Loading all fonts on every page.
- Arbitrary font sizes.
- Ignoring Uzbek characters.
- Breaking template identity.
- Using gradients.

## Validation Checklist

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

## Related Files

- `src/lib/design-system.ts`
- `src/lib/design-tokens.ts`