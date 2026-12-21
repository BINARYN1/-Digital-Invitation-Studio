# Material Design Guide

Date: 2026-12-21
Project: Digital Invitation Studio

## 1. Material System Philosophy

Materials must support the template's design concept, not decorate randomly.

### Rules

- Every material must have a purpose: surface, focal point, atmosphere.
- No flat CSS gradients unless an existing feature depends on one.
- No new blur or heavy filter effects.
- Textures must belong to the design, not added decoratively.
- Materials must read correctly at all viewport widths.

## 2. Existing Material Infrastructure

### Three.js Book Scene Materials

The project uses `meshLambertMaterial` with page textures for the 3D book scene.

#### Textures already in place

| Texture | Purpose | Source |
|---------|---------|--------|
| `createCoverTexture` | Book cover | `src/components/three/textures.ts` |
| `createEndpaperTexture` | Endpapers | `src/components/three/textures.ts` |
| `createPageTexture` | Individual pages | `src/components/three/textures.ts` |

#### Material properties

- `meshLambertMaterial` — no gloss, matte finish suitable for paper.
- `color` from `invitation.design.palette.paper` — paper base color.
- `map` — page texture if available.
- `transparent: false` — opaque render.

### Wax Seal

- Added via CSS noise layers (not Three.js).
- `src/components/invitation/waxSeal.tsx` handles the visual.
- No 3D geometry; pure overlay.

## 3. Realistic Material Categories

### Paper Textures

#### Embossed Paper

- Visual: raised surface, light-catching edges.
- Use: luxury-packaging, royal-palace templates.
- Technique: subtle noise overlay, shadow along edges.
- CSS approach: `background-image: noise()`, `box-shadow` for edge highlights.

#### Cotton Paper

- Visual: fine fiber texture, subtle grain.
- Use: templates needing soft, natural feel.
- Technique: small-opacity-noise pattern.
- Avoid: large-scale grain that distracts from typography.

#### Handmade Paper

- Visual: irregular fibers, deckled edges.
- Use: hand-painted, botanical templates.
- Technique: handmade noise pattern, slight offset.

### Fabric Textures

#### Silk

- Visual: subtle sheen, directional light reflection.
- Use: templates needing elegant soft luster.
- Technique: single-color `linear-gradient` at 45°,
  low opacity.
- Rule: never shiny enough to look plastic.

#### Satin

- Visual: smoother than silk, softer sheen.
- Use: similar contexts as silk, softer.
- Technique: analogous gradient, even subtler.

### Special Material Effects

#### Wax Seal

- Already implemented via CSS.
- Redenough to be recognisable but not 3D.
- Brown/beige palette matches template accent.
- CSS `filter: drop-shadow()` for subtle depth.

#### Metallic Foil / Gold Leaf

- Visual: thin metallic strip, light reflection.
- Use: royal-palace, dark-romance, wedding templates.
- Technique: CSS `linear-gradient` with minimal stop,
  `background-clip: text`, `text-fill-color: transparent`.
- Rule: 1–2px wide, never dominate the design.
- Never use actual 3D metal rendering; CSS suffices.

#### Silver Engraving

- Visual: fine light line, slightly recessed look.
- Use: templates needing formal detail.
- Technique: `border` or `outline` with `color: rgba(255,255,255,0.3)`,
  `offset-profile: rounded`.
- Rule: maximum 1px width, always secondary to typography.

#### Transparent Glass / Crystal

- Visual: frosted pane, subtle distortion.
- Use: templates needing light, airy feel.
- Technique: `backdrop-filter: blur(4px)`,
  `background: rgba(255,255,255,0.1)`.
- Rule: do not blur text; apply only to backgrounds.

#### Marble

- Visual: subtle veining, soft color variation.
- Use: sparingly as background accent.
- Technique: `background-image:` with small‑scale
  noise, 2–3 color stops.
- Rule: never compete with text; always background-only.

#### Wood

- Visual: grain pattern, warm mid tones.
- Use: templates needing organic, grounded feel.
- Technique: very small‑scale grain overlay,
  2–3 analogous colors.
- Rule: maximum 15% of element area; never on text.

### Botanical Textures

#### Printed Fabric

- Visual: repeating floral or geometric motif.
- Use: hand-painted, botanical templates.
- Technique: `background-image` with small SVG pattern,
  `background-size: 60px 60px`, low opacity (3–5%).
- Rule: never overpower text; always behind or muted.

#### Layered Paper

- Visual: multiple sheets, subtle offset, shadow between layers.
- Use: luxury-packaging, folded invitation templates.
- Technique: 2–3 `div` elements with decreasing size,
  `box-shadow: 0 1px 0 currentColor` between them.
- Rule: keep total height under 40px; do not affect text flow.

#### Translucent Vellum

- Visual: soft white, slight translucency.
- Use: templates needing light, airy feel.
- Technique: `background: rgba(255,255,255,0.3)`,
  minimal contrast.
- Rule: never on text; backgrounds only.

## 4. Implementation Guidelines

### Do

- Use CSS noise/gradients for paper surface simulation.
- Keep material effects under 15% of element area.
- Test at 390px and 1440px.
- Preserve text readability under all treatments.
- Use `background-clip: text` + `text-fill-color: transparent`
  for foil/gold where appropriate.
- Document which templates use which material.

### Do Not

- Add 3D meshes for effects CSS can handle.
- Create shiny "plastic-looking" surfaces.
- Use `blur` on or near readable text.
- Layer more than 3 material layers on one element.
- Claim a material is "realistic" if it reads as decoration.

## 5. Template‑Specific Material Assignments

| Template Family | Primary Material | Secondary Material | Notes |
|-----------------|------------------|-------------------|-------|
| luxury-packaging | embossed paper | gold foil accent | 2‑layer paper, 1‑px gold strip |
| royal-palace | embossed paper | gold leaf | rich colors, ceremonial |
| dark-romance | matte paper | subtle shadow | no glare, moody |
| four-seasons | cotton paper | botanical texture | seasonal overlays |
| hand-painted | handmade paper | printed fabric | artist feel |
| shapes-editorial | cotton paper | geometric overlay | minimal, structured |
| typography-first | cotton paper | none | type‑focused, white space |
| wax-stationery | wax seal | paper texture | CSS‑only seal |
| royal-palace | gold leaf | velvet ribbon | ceremonial only |
| pressed-flowers | printed fabric | layered paper | flower arch |
| other | none (base paper) | — | default invitation paper |

## 6. Quality Control

For every template using a material:

- Render at 390px and 1440px.
- Verify text remains readable.
- Verify material does not look "plastic" or "artificial".
- Verify material supports, not competes with, the design.
- Check reduced‑motion fallback (material should degrade gracefully).
- Capture screenshot and compare to intended design.
