---
name: design-token-theme
description: Design token and theme management system for Digital Invitation Studio. Covers token architecture, template themes, editor integration, and strict visual rules.
---

# Design Token & Theme Management System

## Purpose

Use this skill to verify and improve the design token architecture for Digital Invitation Studio. Covers reusable tokens, template themes, editor integration, and strict visual rules.

## When to use

- Improving design consistency.
- Before a production release.
- When adding new visual themes.
- When migrating components to tokens.
- When reviewing visual rules (no gradients, flat layers).

## Token Categories

| Category | Tokens | Description |
|----------|--------|-------------|
| Colors | paper, ink, accent, gold, green, red, warning, etc. | 28 color tokens |
| Typography | fontDisplay, fontUI, weight, text size, leading, tracking | 34 typography tokens |
| Spacing | space1-10 | 10 spacing tokens (4px base) |
| Frame | pageMax, contentNarrow, gutter, navH | 5 frame tokens |
| Radius | card, control, badge, pill, circle | 5 radius tokens |
| Shadows | xs, sm, card, lift, sheet, modal, focus | 7 shadow tokens |
| Motion | ease, easeOut, easeSoft, fast, base | 5 motion tokens |
| Layers | nav, overlay, modal, toast | 4 layer tokens |

## Template Themes

### How Templates Define Themes

Every template can define its own visual theme by overriding specific tokens:

```typescript
const templateTheme = createTemplateTheme(LIGHT_THEME, template.id, {
  colors: { accent: '#custom-color' },
  typography: { fontDisplay: "'Custom Font', serif" },
});
```

### Rules

- Template themes override only specific tokens.
- Global application is not broken by template themes.
- Template themes are applied via CSS variables on the template container.

## Editor Integration

### Theme Configuration

```typescript
const editorConfig: EditorThemeConfig = {
  themeName: 'light',
  overrides: { colors: { accent: '#custom' } },
};
const theme = applyEditorTheme(editorConfig);
```

### CSS Variables

- All tokens are exposed as CSS variables (`--paper`, `--ink`, etc.).
- Editor can override variables via inline styles.
- Template themes apply variables to their container element.

## Strict Visual Rules

### No Gradients

- All color values must be solid colors.
- `containsGradient()` function detects gradient usage.
- `validateTheme()` checks all color and shadow tokens.

### Flat Layers

- No blur filters.
- One soft shadow maximum.
- Hairline borders for separation.

### No Generic Styling

- Every component reads tokens from `tokens.css`.
- No raw palette values in feature files.
- Use closest token available.

## Migration Guide

### How to Migrate a Component

1. Replace raw color values with token variables.
2. Replace raw font sizes with `--text-*` tokens.
3. Replace raw spacing with `--space-*` tokens.
4. Replace raw shadows with `--shadow-*` tokens.
5. Replace raw radius with `--radius-*` tokens.
6. Replace raw z-index with `--z-*` tokens.

### Migration Checklist

- [ ] Colors migrated to tokens.
- [ ] Typography migrated to tokens.
- [ ] Spacing migrated to tokens.
- [ ] Borders migrated to tokens.
- [ ] Radius migrated to tokens.
- [ ] Shadows migrated to tokens.
- [ ] Motion migrated to tokens.
- [ ] Z-index migrated to tokens.
- [ ] No gradients introduced.
- [ ] No raw values in feature files.

## Implementation Files

- `src/lib/design-tokens.ts` — Design token types, themes, utilities.
- `src/styles/tokens.css` — CSS variable definitions.

## Related Skills

- `responsive-quality-assurance`: Responsive design with tokens.
- `premium-ui-ux-designer`: UI design with token system.
- `template-rendering-qa`: Template rendering with themes.
- `production-product-qa`: Design system verification.
- `production-release-engineering`: Design token deployment.

## Important Notes

- **Do not use gradients.** Strict visual rule.
- **Do not break the global application** with template themes.
- **Do not change intended appearance** during migration.
- **Do not use generic styling.** Use specific tokens.
- **Do not claim design system is complete** unless verified.

## Release Checklist

- [ ] Token types defined.
- [ ] Light and dark themes created.
- [ ] Template theme creation works.
- [ ] Editor theme configuration works.
- [ ] CSS variables generated from tokens.
- [ ] Gradient detection works.
- [ ] Theme validation works.
- [ ] Documentation complete.
- [ ] Migration guide provided.