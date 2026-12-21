---
name: realistic-material-design
description: Apply the Material Design Guide to ensure materials support template concepts.
---

# Realistic Material Design

## Purpose

Use this skill to apply realistic material treatments that support the template's
design concept, never as random decoration.

## When to Use

- Adding or changing material treatment for a template.
- Verifying material implementation matches the Material Design Guide.
- Reviewing material consistency across similar templates.
- Debugging material that looks "plastic" or "artificial."

## Core Principles

- Materials must have a purpose: surface, focal point, atmosphere.
- No flat CSS gradients unless an existing feature depends on one.
- No new blur or heavy filter effects.
- Textures must belong to the design, not added decoratively.
- Materials must read correctly at all viewport widths (390px and 1440px).
- Every material supports the template's design concept, not decorative.

## Material Categories & Implementation

### Paper Textures

#### Embossed Paper

- **Visual**: raised surface, light-catching edges.
- **Use**: luxury-packaging, royal-palace templates.
- **Technique**: subtle noise overlay, shadow along edges.
- **CSS**: `background-image: noise()`, `box-shadow` for edge highlights.
- **Rule**: under 15% of element area.

#### Cotton Paper

- **Visual**: fine fiber texture, subtle grain.
- **Use**: templates needing soft, natural feel.
- **Technique**: small-opacity-noise pattern.
- **Rule**: do not distract from typography.

#### Handmade Paper

- **Visual**: irregular fibers, deckled edges.
- **Use**: hand-painted, botanical templates.
- **Technique**: handmade noise pattern, slight offset.

### Fabric Textures

#### Silk

- **Visual**: subtle sheen, directional light reflection.
- **Use**: templates needing elegant soft luster.
- **Technique**: single-color `linear-gradient` at 45°, low opacity.
- **Rule**: never shiny enough to look plastic.

#### Satin

- **Visual**: smoother than silk, softer sheen.
- **Use**: similar contexts as silk, softer.
- **Technique**: analogous gradient, even subtler.

### Special Materials

#### Wax Seal

- **Already implemented** via CSS noise layers (not Three.js).
- **Rule**: brown/beige palette matches template accent.
- **CSS**: `filter: drop-shadow()` for subtle depth.

#### Metallic Foil / Gold Leaf

- **Visual**: thin metallic strip, light reflection.
- **Use**: royal-palace, dark-romance, wedding templates.
- **Technique**: CSS `linear-gradient` with minimal stop,
  `background-clip: text`, `text-fill-color: transparent`.
- **Rule**: 1–2px wide, never dominate the design.
- **Never use**: actual 3D metal rendering; CSS suffices.

#### Silver Engraving

- **Visual**: fine light line, slightly recessed look.
- **Use**: templates needing formal detail.
- **Technique**: `border` or `outline` with `color: rgba(255,255,255,0.3)`,
  `offset-profile: rounded`.
- **Rule**: maximum 1px width, always secondary to typography.

#### Transparent Glass / Crystal

- **Visual**: frosted pane, subtle distortion.
- **Use**: templates needing light, airy feel.
- **Technique**: `backdrop-filter: blur(4px)`,
  `background: rgba(255,255,255,0.1)`.
- **Rule**: do not blur text; apply only to backgrounds.

#### Marble

- **Visual**: subtle veining, soft color variation.
- **Use**: sparingly as background accent.
- **Technique**: `background-image:` with small-scale noise, 2–3 color stops.
- **Rule**: never compete with text; always background-only.

#### Wood

- **Visual**: grain pattern, warm mid tones.
- **Use**: templates needing organic, grounded feel.
- **Technique**: very small-scale grain overlay, 2–3 analogous colors.
- **Rule**: maximum 15% of element area; never on text.

#### Translucent Vellum

- **Visual**: soft white, slight translucency.
- **Use**: templates needing light, airy feel.
- **Technique**: `background: rgba(255,255,255,0.3)`, minimal contrast.
- **Rule**: never on text; backgrounds only.

### Implementation Rules

#### Do

- Use CSS noise/gradients for paper surface simulation.
- Keep material effects under 15% of element area.
- Test at 390px and 1440px.
- Preserve text readability under all treatments.
- Use `background-clip: text` + `text-fill-color: transparent`
  for foil/gold where appropriate.
- Document which templates use which material.

#### Do Not

- Add 3D meshes for effects CSS can handle.
- Create shiny "plastic-looking" surfaces.
- Use `blur` on or near readable text.
- Layer more than 3 material layers on one element.
- Claim a material is "realistic" if it reads as decoration.

## Quality Check

For every template using a material:

- [ ] Render at 390px and 1440px.
- [ ] Text remains readable.
- [ ] Material does not look "plastic" or "artificial".
- [ ] Material supports, not competes with, the design.
- [ ] Reduced-motion fallback works (material degrades gracefully).
- [ ] Screenshot captured and compared to intended design.
- [ ] Material has a purpose, not decorative.
- [ ] Material belongs to template's design concept.

## Common Mistakes

- Adding 3D meshes for effects CSS can handle.
- Creating shiny "plastic-looking" surfaces.
- Using `blur` on or near readable text.
- Layering more than 3 material layers on one element.
- Claiming a material is "realistic" if it reads as decoration.
- Using material that competes with text readability.
- Not testing at both viewport widths.
- Forgetting reduced-motion fallback.

## Related Skills

- `creative-art-direction`: Verify direction assignment.
- `advanced-typography`: Verify typography with materials.
- `mobile-visual-engineering`: Test at 390px and 1440px.
- `visual-composition-qa`: Final verification gate.
