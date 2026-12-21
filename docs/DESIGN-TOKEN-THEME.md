# Design Token & Theme Management System

Date: 2026-12-21
Project: Digital Invitation Studio

## 1. Audit

### Existing Token System

The project already has a comprehensive token system in `src/styles/tokens.css`:

- **Colors**: 28 color tokens (paper, ink, accent, gold, green, red, warning, etc.)
- **Typography**: 34 typography tokens (fonts, weights, sizes, leading, tracking)
- **Spacing**: 10 spacing tokens (4px base scale)
- **Frame**: 5 frame tokens (pageMax, contentNarrow, gutter, navH, navHCompact)
- **Radius**: 5 radius tokens (card, control, badge, pill, circle)
- **Shadows**: 7 shadow tokens (xs, sm, card, lift, sheet, modal, focus)
- **Motion**: 5 motion tokens (ease, easeOut, easeSoft, fast, base)
- **Layers**: 4 layer tokens (nav, overlay, modal, toast)

### Dark Theme

Dark theme is implemented via `:root[data-theme='dark']` with inverted warm pair.

### Responsive Breakpoints

Breakpoints are defined in `tokens.css` via media queries (1020px, 860px, 640px, 420px).

## 2. Tokens

### TypeScript Token Types

All tokens are defined as TypeScript interfaces in `src/lib/design-tokens.ts`:

- `ColorTokens` — 28 color tokens
- `TypographyTokens` — 34 typography tokens
- `SpacingTokens` — 10 spacing tokens
- `FrameTokens` — 5 frame tokens
- `RadiusTokens` — 5 radius tokens
- `ShadowTokens` — 7 shadow tokens
- `MotionTokens` — 5 motion tokens
- `LayerTokens` — 4 layer tokens

### Complete Theme

`DesignTheme` interface combines all token categories into a single theme object.

## 3. Template Themes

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

## 4. Consistency

### Shared Components

All shared components use tokens from `tokens.css`:
- Colors: `var(--paper)`, `var(--ink)`, `var(--accent)`, etc.
- Typography: `var(--font-display)`, `var(--text-base)`, etc.
- Spacing: `var(--space-1)` through `var(--space-10)`.
- Shadows: `var(--shadow-xs)` through `var(--shadow-modal)`.
- Motion: `var(--ease)`, `var(--fast)`, `var(--base)`.

### No Raw Values

Feature files should not declare raw palette values. Use the closest token.

## 5. Editor Integration

### Theme Configuration

```typescript
const editorConfig: EditorThemeConfig = {
  themeName: 'light',
  overrides: { colors: { accent: '#custom' } },
};
const theme = applyEditorTheme(editorConfig);
```

### CSS Variables

- All tokens are exposed as CSS variables.
- Editor can override variables via inline styles.
- Template themes apply variables to their container element.

## 6. Strict Visual Rules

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

## 7. Migration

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

## 8. Implementation Files

- `src/lib/design-tokens.ts` — Design token types, themes, utilities.
- `src/styles/tokens.css` — CSS variable definitions.

## 9. API

```typescript
// Get theme by name
getTheme(name: string): DesignTheme

// List available themes
listThemes(): string[]

// Create template theme
createTemplateTheme(base: DesignTheme, templateId: string, overrides: Partial<DesignTheme>): TemplateTheme

// Get CSS variables from theme
getThemeCSSVariables(theme: DesignTheme): Record<string, string>

// Validate theme (no gradients)
validateTheme(theme: DesignTheme): { valid: boolean; issues: string[] }

// Apply editor theme
applyEditorTheme(config: EditorThemeConfig): DesignTheme
```

## 10. Important Notes

- **Do not use gradients.** Strict visual rule.
- **Do not break the global application** with template themes.
- **Do not change intended appearance** during migration.
- **Do not use generic styling.** Use specific tokens.
- **Do not claim design system is complete** unless verified.

## 11. Release Checklist

- [ ] Token types defined.
- [ ] Light and dark themes created.
- [ ] Template theme creation works.
- [ ] Editor theme configuration works.
- [ ] CSS variables generated from tokens.
- [ ] Gradient detection works.
- [ ] Theme validation works.
- [ ] Documentation complete.
- [ ] Migration guide provided.