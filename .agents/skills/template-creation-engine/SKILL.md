---
name: template-creation-engine
description: Template creation and rendering engine architecture, validation and developer documentation.
---

# Template Creation Engine

## Purpose

Use this skill to add new templates to the Digital Invitation Studio project
correctly, ensuring consistency, validation, and maintainability.

## Architecture

The template system is separated into four independent axes:

### 1. Template Identity
- Unique `id` in kebab-case format.
- `name` — display name in the catalogue.
- `category` — event category (nikoh, fotiha, etc.).
- `createdAt` — ISO date for versioning.

### 2. Layout Structure
- `layout` — LayoutId determining page composition.
- `sections` — SectionConfig array for reading order.
- Maps to `LAYOUT_COMPONENT_NAMES` component.

### 3. Visual Theme
- `palette` — Color composition (paper, ink, accent, muted).
- `font` — DisplayFontId (cormorant, jost, inter).
- `ornament` — Decorative motif family.
- `artDirection` — Human-readable direction label.

### 4. Content & Media
- `photo` — Default photo placement (cover, portrait, secondary).
- `traits` — Keywords for filtering and copy.
- `description` — Short editorial text.
- `threeD` — 3D mode (envelope, book, none).

## Template Configuration Schema

Every template must provide a `TemplateConfig`:

```typescript
{
  identity: { id, name, category, createdAt },
  metadata: { description, traits, featured?, archived? },
  layout: { layout: LayoutId, sections? },
  visual: { palette, font, ornament, artDirection? },
  media: { photo, supportsVideo?, videoTemplateId? },
  animation: { opening, motionLevel, reducedMotionFallback },
  interaction: { threeD, interactive, interactiveFeatures }
}
```

## Adding a New Template

### Step 1: Register in Catalog

Edit `src/lib/templates/catalog.ts`:

```typescript
const nikoh: Template = {
  id: 'my-new-template',
  name: 'My New Template',
  category: 'nikoh',  // or other category
  layout: 'editorial-split',
  palette: { id: 'sage', name: 'Soft Pastel', ... },
  font: 'cormorant',
  photo: 'cover',
  description: 'Description of the template.',
  traits: ['Luxury', 'Modern'],
  threeD: 'envelope',
  createdAt: '2026-01-01T00:00:00.000Z',
};
```

### Step 2: Validate the Template

Run the validation engine:

```bash
bun src/scripts/validate-templates.mjs
```

### Step 3: Verify No Duplicate IDs

```bash
bun -e "
import { TEMPLATES, templateMap } from './src/lib/templates/catalog';
const ids = TEMPLATES.map(t => t.id);
const unique = new Set(ids);
console.log('Duplicate IDs:', ids.length !== unique.size);
"
```

### Step 4: Test Template Rendering

```bash
npm run build
npm run typecheck
```

## Validation Rules

### Required Fields

| Field | Type | Validation |
|-------|------|------------|
| `identity.id` | string | kebab-case, non-empty |
| `identity.name` | string | non-empty |
| `identity.category` | CategoryId | must be valid category |
| `identity.createdAt` | string | ISO date format |
| `layout.layout` | LayoutId | must be in LAYOUT_COMPONENT_NAMES |
| `visual.palette` | Palette | id, paper, ink, ink, line, accent, surface required |
| `visual.font` | DisplayFontId | cormorant, jost, or inter |
| `media.photo` | PhotoKey | cover, portrait, or secondary |
| `animation.opening` | OpeningKind | book, envelope, curtain, floral, garden, plain |
| `animation.motionLevel` | 'full' | 'subtle' | 'none' |
| `interaction.threeD` | ThreeDMode | envelope, book, or none |

### Warning Conditions

- Description empty.
- No traits defined.
- Supports video but no videoTemplateId.
- Layout not photo-compatible with photo placement.

### Error Conditions

- Empty template ID.
- Invalid kebab-case format.
- Unknown LayoutId.
- Unknown DisplayFontId.
- Unknown PhotoKey.
- Unknown OpeningKind.
- Unknown ThreeDMode.

## QA Checklist for New Templates

- [ ] Template ID is unique (no duplicates).
- [ ] Template name is descriptive and non-empty.
- [ ] Template category is valid and consistent.
- [ ] Layout resolves to a registered component.
- [ ] Palette has all required color fields.
- [ ] Font is one of the supported DisplayFontIds.
- [ ] Photo key is valid for the layout.
- [ ] Opening animation is a valid OpeningKind.
- [ ] Motion level is one of: full, subtle, none.
- [ ] threeD mode is valid (envelope, book, none).
- [ ] Description provides useful editorial context.
- [ ] Traits include relevant keywords for filtering.
- [ ] `createdAt` uses ISO date format.
- [ ] Build passes: `npm run build`.
- [ ] Typecheck passes: `npm run typecheck`.
- [ ] Audit scripts pass:
  - `bun scripts/template-identity-audit.mjs`
  - `bun scripts/template-registry-audit.mjs`
  - `bun scripts/video-opening-audit.mjs`
  - `bun scripts/editor-state-audit.mjs`
- [ ] No horizontal overflow at 390px viewport.
- [ ] Tap targets ≥ 44×44px at 390px.
- [ ] Reduced motion respected.
- [ ] Uzbek characters (O‘, G‘) render correctly if used.

## Related Skills

- `product-ux-engineering`: User journey and UX consistency.
- `advanced-typography`: Verify typography hierarchy.
- `creative-art-direction`: Verify direction with content.
- `mobile-visual-engineering`: Test mobile composition.
- `production-product-qa`: Final verification gate.

## Template Recipe System

The engine automatically generates a `TemplateRecipe` for each registered template. The recipe includes:

- `layout` — which layout component renders.
- `variant` — structural variant (a-f cycle).
- `typography` — type treatment (classic, inline, italic, caps, oversized, editorial).
- `photoPlacement` — how photography is placed (auto, circle, inset, full, none).
- `ornament` — ornament family (flourish, botanical, geometric, artdeco, arch, floral, celestial, interlace).
- `ornamentPlacement` — where ornament sits (top, bottom, corners, side, frame, watermark).
- `opening` — opening animation kind.
- `orderShift` — content block rotation.
- `pattern` — background ornament index.
- `signature` — full visual signature (must be unique).
- `structuralSignature` — signature without palette or font (must also be unique).

The recipe is derived from the template's position in its layout group, ensuring every template in the same layout has a unique combination.
