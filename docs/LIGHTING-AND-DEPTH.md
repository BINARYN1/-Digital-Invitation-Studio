# Lighting and Depth Guide

Date: 2026-12-21
Project: Digital Invitation Studio

## 1. Lighting Philosophy

Lighting must support the material and scene, not decorate randomly.

### Core Rules

- Light direction matches scene concept (not arbitrary).
- Shadows are subtle; never artificial-looking.
- Directional lighting only; no point lights that compete with design.
- Every light source has a purpose: reveal depth, support material.
- Dark templates are not default; lightness matches design intent.
- Consistency across templates using same family.

## 2. Existing Lighting Infrastructure

### Three.js Book Scene

| Property | Value | Purpose |
|----------|-------|---------|
| `meshLambertMaterial` | matte, no shine | paper-appropriate |
| `light` | implicit from `Canvas` | default Three.js ambient |
| `shadows` | `false` (usually) | performance |
| `ambientColor` | `#ffffff` | white base |

### Envelope Scene

| Property | Value | Purpose |
|----------|-------|---------|
| `MeshStandardMaterial` | for flap, card, seal | basic PBR-lite |
| `light` | directional from top-left | simulates top light |
| `shadows` | `quality.shadows` toggle | performance-aware |
| `ambient` | `0.2` (low) | avoid washout |

### CSS Lighting (existing)

- `background-image: linear-gradient()` for subtle gradient.
- `box-shadow` for raised elements (embossing).
- `filter: drop-shadow()` for cut-out elements.
- Used in `immersive.css`, `opening-film.css`.

## 3. Lighting Categories

### Directional Lighting (primary)

#### Top-Down Light

- Simulates natural light from above.
- Used in: envelope scenes, book pages, luxury packaging.
- Shadow direction: downward, away from light.
- Intensity: 0.5–0.8 (relative).

#### Side Light

- Unilateral illumination, creates stronger contrast.
- Used in: editorial, shapes-editorial where grid emphasizes.
- Shadow falls to opposite side.
- Intensity: 0.3–0.6.

#### Back Light

- Subtle rim light around elements.
- Used in: pressed-flowers, hand-painted to separate foreground.
- Very low intensity: 0.1–0.3.
- Never primary light source.

### Soft Shadows

#### Shadow Parameters

| Property | Typical Value | Notes |
|----------|--------------|-------|
| `softness` | `0.5–1.0` | via `mapSize` or `blurSamples` |
| `opacity` | `0.1–0.3` | low to avoid heaviness |
| `offset` | `2–5px` | from element edge |
| `color` | `rgba(0,0,0,0.15)` | dark but transparent |

#### Usage Rules

- Shadows never darker than 20% of base element color.
- Maximum one soft shadow per element.
- No shadow on text (readability).
- Shadows support material, not replace it.

### Surface Highlights

#### Subtle Highlight

- Single-pixel or 2-pixel white overlay.
- `background-image: linear-gradient(45deg, transparent, rgba(255,255,255,0.03))`.
- Used on: raised paper edges, foil accents.
- Never on body text.
- Opacity: max 5%.

#### Rules

- Only one highlight per element.
- Horizontal or diagonal only (not radial).
- Fade out within 3px from element edge.

## 4. Layered Compositions

### Depth Through Layering

- 2–3 layers create implied depth without lighting.
- Each layer slightly offset (1–3px).
- Shadow between layers: `box-shadow: 0 1px 0 currentColor`.
- Top layer slightly larger or with wider margin.
- Used in: luxury-packaging, folded invitation, pressed-flowers.

### Layer Lighting

- Layers own their subtle shadows.
- No global light source needed if layers provide depth.
- Consistent shadow direction across all layers.
- Shadow color matches `currentColor` or template ink.

## 5. Reflections

### When Reflections Are Appropriate

- Metallic foil: `background-clip: text` + gradient.
- Gold leaf: same technique, different colors.
- Glass/crystal: `backdrop-filter: blur(4px)`.
- Water surface: not used (outside scope).

### Reflection Rules

- Maximum 1 reflective element per template.
- Reflection never > 10% of element area.
- Always subtle; never mirror-like.
- CSS only; no 3D reflection rendering.
- Test at 390px and 1440px.

### CSS Reflection Example

```css
/* Gold foil accent */
.gold-accent {
  background: linear-gradient(135deg, #d4af37, #ffd700);
  background-clip: text;
  -webkit-background-clip: text;
  color: transparent;
  text-shadow: none;
}
```

## 6. Atmospheric Backgrounds

### Subtle Background Lighting

| Background Type | Technique | When Used |
|-----------------|-----------|-----------|
| Soft gradient | `linear-gradient(180deg, #f5f0e8 0%, #e8e4dc 100%)` | light templates, paper base |
| Textured neutral | `background-image: noise(1.5%)` | all templates as base |
| Single color | solid `var(--palette-paper)` | minimal, typography-first |
| Seasonal color | palette-appropriate | four-seasons, seasonal |

### Rules

- Background never competes with foreground content.
- Maximum 2 colors in gradient.
- Noise opacity ≤ 2%.
- Gradients run full viewport, no repeats.
- Background respects `color-scheme` (light/dark).

### Background-by-Family

| Family | Background | Rationale |
|--------|-----------|-----------|
| luxury-packaging | subtle gradient + emboss | rich but not loud |
| dark-romance | deep color, minimal light | mood over detail |
| four-seasons | seasonal gradient | supports theme |
| hand-painted | soft texture | artistic base |
| royal-palace | deep color + gold accent | ceremonial |
| wax-stationery | paper texture only | focus on seal |
| editorial | neutral gradient | clean layout |
| other | base paper color | default |

## 7. Template‑Specific Lighting Assignments

| Template Family | Primary Light | Shadow Style | Highlight | Background |
|-----------------|--------------|-------------|-----------|-----------|
| luxury-packaging | top-down soft | emboss shadow | foil accent | subtle gradient |
| uzbek-heritage | directional from entry | light paper shadow | none | solid paper color |
| dark-romance | single side, low | very soft | none | deep matte color |
| four-seasons | seasonal color cast | light layer shadow | none | seasonal gradient |
| hand-painted | soft diffuse | barely visible | none | paper texture |
| shapes-editorial | grid-aligned | subtle grid shadow | none | neutral gradient |
| typography-first | front, even | none | none | paper color |
| wax-stationery | top-down, focused | seal shadow | none | paper base |
| royal-palace | top-down + rim | emboss + gold | gold foil | deep color |
| pressed-flowers | soft diffuse | light petal shadow | none | floral gradient |
| other | base paper | minimal | none | paper color |

## 8. Quality Control

For every template using lighting:

- [ ] Light direction matches design concept.
- [ ] Shadows are subtle, never heavy.
- [ ] No shadow on readable text.
- [ ] Highlights are single, subtle, fade within 3px.
- [ ] Background does not compete with foreground.
- [ ] Test at 390px and 1440px.
- [ ] Reduced-motion: lighting degrades gracefully (no animation).
- [ ] Screenshot matches intended design.
- [ ] No artificial-looking shiny surfaces.
- [ ] Lighting supports material, not decorative.

## 9. Common Lighting Mistakes

- Using point lights that create moving shadows on scroll.
- Shadow opacity > 20% (looks artificial).
- Multiple shadows on same element.
- Reflections that compete with text.
- Gradients with more than 2 color stops on backgrounds.
- Lighting that changes on every viewport resize.
- Forgetting reduced-motion fallback (lighting animation continues).
- Backdrop-filter blur on text (readability loss).
- Rim lighting brighter than primary light.
