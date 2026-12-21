# Template-Specific Creative Directions

Date: 2026-12-21
Project: Digital Invitation Studio

## 1. Creative Direction Overview

The 211 templates span 22 visual styles. Each direction has its own composition,
materials, typography, motion and visual identity. The following directions are
derived from existing template styles and family seeds.

### Direction Mapping

| Direction | Corresponding Style(s) | Template Count |
|-----------|----------------------|----------------|
| Royal Botanical | four-seasons, pressed-flowers, botanical | 12 + 8 + 8 = 28 |
| Contemporary Art Deco | shapes-editorial, royal-palace, dark-romance | 8 + 8 + 8 = 24 |
| Italian Summer | four-seasons, hand-painted, romantic | 12 + 8 + 3 = 23 |
| Parisian Editorial | editorial, shapes-editorial, typography-first | 1 + 8 + 8 = 17 |
| Japanese Paper Art | hand-painted, origami-inspired (custom) | 8 (plus concepts) |
| Celestial Romance | Starry Night family, dark-romance | 2 + 8 = 10 |
| Vintage Film | wax-stationery, dark-romance, vintage family | 8 + 8 + 2 = 18 |
| Architectural Luxury | royal-palace, shapes-editorial, architectural | 8 + 8 + 2 = 18 |
| Silk Garden | hand-painted, pressed-flowers, botanical | 8 + 8 + some = 16+ |
| Crystal Evening | dark-romance, royal-palace, luxury-packaging | 8 + 8 + 8 = 24 |
| Antique Manuscript | dark-romance, vintage, hand-painted | 8 + 8 + 8 = 24 |
| Modern Uzbek Heritage | uzbek-heritage, cultural templates | 8 + some cultural |
| Minimalist Sculpture | typography-first, minimal, four-seasons | 8 + 2 + 12 = 22 |
| Romantic Cinema | cinematic family, dark-romance | 1 + 8 = 9 |
| Fine Art Wedding | luxury-packaging, hand-painted, royal-palace | 8 + 8 + 8 = 24 |
| Mediterranean Garden | four-seasons, pressed-flowers, botanical | varies |
| Embossed Stationery | luxury-packaging, royal-palace, wax-stationery | 8 + 8 + 8 = 24 |
| Black Tie Editorial | dark-romance, editorial, royal-palace | 8 + 1 + 8 = 17 |
| Watercolor Garden | hand-painted, pressed-flowers, botanical | 8 + 8 + some = 16+ |
| Luxury Monochrome | luxury-packaging, royal-palace, dark-romance | 8 + 8 + 8 = 24 |

*Note: Counts are approximate; actual template IDs determine exact numbers.*

## 2. Direction: Royal Botanical

### Visual Identity

- **Emotional atmosphere**: garden in full bloom, natural elegance, timeless.
- **Target event**: garden weddings, outdoor ceremonies, spring/summer events.
- **Main visual idea**: floral composition moving through the invitation, with swans or botanical elements as focal point.
- **Emotional atmosphere**: peaceful, romantic, natural, sophisticated.

### Composition

- Split layout: photography/illustration left, typography right (editorial-split).
- Or: floral arch framing central information (floral-arch).
- Garden path leading eye to names/event.
- Central focal point: bouquet, single flower, or swan pair.

### Materials

- Paper: cotton or handmade texture, slight grain.
- Accents: subtle green foil or embossed leaf motifs.
- Floral elements: watercolor or printed fabric texture.
- Background: soft gradient from light to slightly warmer bottom.

### Typography

- **Heading font**: Cormorant, elegant, slightly condensed.
- **Body font**: Jost, clean, readable.
- **Names**: 40–48px desktop, 32–36px mobile.
- **Event title**: 28–32px, secondary to names.
- **Date/venue**: 14–16px, smaller, ample line height.
- **Letter spacing**: 0.03em for headings, 0.02em for body.
- **Special characters**: O‘, G‘ render correctly in Cormorant.

### Color Palette

- Primary: soft ivory/cream background.
- Secondary: muted greens, sage, olive.
- Accent: one warm color (terracotta or gold) for focal element.
- Neutral: dark gray for text (not pure black).

### Opening Experience

- **Experience**: floral (bloom motion).
- **Scene**: garden path or floral arch.
- **Motion**: petals bloom outward, center reveals names.
- **Duration**: 1.0–1.2 seconds.
- **Ease**: `power3.out`.

### 3D Elements

- Optional: 3D book with garden-themed page textures.
- Or: 2D floral composition with layered paper.
- Mobile: simplified 2D bloom.

### Mobile Composition

- Portrait: central floral element, names above event.
- Swipe to reveal additional details (venue, RSVP).
- Large tap targets for RSVP, music.

### Performance

- Textures: max 1024px, low anisotropy.
- Animations: 2–3 keyframes per template.
- No heavy 3D on mobile.

### Visual Do’s and Don’ts

**Do**

- Use real floral imagery or illustrated elements.
- Keep text readable over or beside floral elements.
- Match color palette to season of event.
- Provide skip button for opening animation.

**Don't**

- Let floral elements obscure names or date.
- Use more than 3 dominant colors.
- Make animation too long (guest skips).
- Use busy patterns that compete with text.

### Template Examples

- `video-wedding-1-garden` (Swann Garden: bouquet avenue)
- `video-wedding-1-arch` (Swann Garden: floral arch)
- `pressed-flowers` (Pressed Flowers: preserved botanical)
- `four-seasons` (Spring variation: cherry blossom)

## 3. Direction: Contemporary Art Deco

### Visual Identity

- **Emotional atmosphere**: geometric luxury, 1920s sophistication, bold.
- **Target event**: formal evening weddings, gala events, black-tie.
- **Main visual idea**: geometric patterns, stepped forms, metallic accents, high contrast.
- **Emotional atmosphere**: glamorous, structured, elegant, vintage-modern.

### Composition

- Symmetrical layout with geometric division.
- Stepped/zigzag borders or accents.
- Central information in rectangular "badge" or cartouche.
- Black and gold (or silver) color dominant.
- Negative space used strategically.

### Materials

- Paper: smooth, almost vellum-like surface.
- Metallic: gold or silver foil accents, geometric.
- Surface: gloss subtle (within limits), not shiny.
- Black as primary, metallic as accent.

### Typography

- **Heading font**: Cormorant, high contrast, Art Deco-friendly cuts.
- **Body font**: Jost, geometric sans-serif weight.
- **Names**: 44–52px desktop, 36–40px mobile — large, bold.
- **Event title**: 32–36px, uppercase or small caps allowed.
- **Date/venue**: 16–18px, structured alignment.
- **Letter spacing**: 0.04em for headings (Art Deco convention).
- **Special characters**: supported; avoid over decorative fonts.

### Color Palette

- Primary: deep black or navy background.
- Secondary: gold (#d4af37) or silver (#c0c0c0) accents.
- Accent: limited to geometric lines or borders.
- Background: solid, not gradient (Art Deco prefers flat rich color).

### Opening Experience

- **Experience**: royal (crown motion) or vintage (paper motion).
- **Scene**: curtain reveal or geometric fan.
- **Motion**: crown rises, geometric layers fan out.
- **Duration**: 1.1–1.3 seconds.
- **Ease**: `power2.inOut`.

### 3D Elements

- Optional: 3D geometric shapes as transition elements.
- Or: 3D envelope with metallic accent.
- Mobile: 2D geometric reveal.

### Mobile Composition

- Single column, geometric sections stack.
- Tap to advance through sections.
- Key info (names, date) prominent at top.

### Performance

- Geometric patterns: CSS, not image-based where possible.
- Metallic foil: `background-clip: text` technique.
- Keep triangle count low if using 3D.

### Visual Do’s and Don’ts

**Do**

- Use true geometric symmetry.
- Keep gold/silver accents limited (1–2 elements).
- Maintain high contrast (black + metallic).
- Provide clear skip pattern.

**Don't**

- Use too many metallic elements (dilutes effect).
- Let geometry obscure text.
- Use gradient backgrounds (Art Deco is flat rich color).
- Forget mobile simplification.

### Template Examples

- `shapes-editorial` (Art Deco geometric layout)
- `royal-palace` (some variants)
- `dark-romance` (geometric dark variants)
- `wax-stationery` (metallic accent versions)

## 4. Direction: Italian Summer

### Visual Identity

- **Emotional atmosphere**: warm sunshine, lemon groves, rustic elegance.
- **Target event**: summer weddings, garden parties, outdoor celebrations.
- **Main visual idea**: warm color palette, olive branches, sunlight textures, relaxed luxury.
- **Emotional atmosphere**: sunny, joyful, relaxed, rustic-chic.

### Composition

- Warm-toned photography or illustration.
- Olive branch or citrus motif as accent.
- Relaxed typography hierarchy.
- Possible split layout or full-bleed hero with central element.

### Materials

- Paper: textured, warm white or cream.
- Natural: olive branch illustrated, possibly foil-acorn.
- Texture: subtle paper grain, not too coarse.
- Light: as if sunlight through leaves.

### Typography

- **Heading font**: Cormorant, warm optical size.
- **Body font**: Jost, regular weight (not too stark).
- **Names**: 36–44px desktop, 30–34px mobile.
- **Event title**: 24–28px, slightly lighter weight.
- **Date/venue**: 14–16px, ample line height.
- **Letter spacing**: 0.025em, relaxed.
- **Special characters**: O‘, G‘ supported.

### Color Palette

- Primary: warm cream or soft white background.
- Secondary: olive green, terracotta, soft yellow accents.
- Accent: one warm color (gold or copper) optional.
- Greens: multiple shades (olive, sage) for variety.

### Opening Experience

- **Experience**: floral or botanical.
- **Scene**: garden bloom or leaf unfurl.
- **Motion**: petals or leaves open center.
- **Duration**: 0.9–1.1 seconds.
- **Ease**: `power2.out` or `bloom`.

### 3D Elements

- Optional: 3D leaves or subtle paper layer.
- Or: no 3D, 2D only.
- Mobile: simplified.

### Mobile Composition

- Central element large, text below.
- Swipe for venue/RSVP details.
- Touch-friendly buttons.

### Performance

- Warm tones: CSS gradients, no heavy texture.
- Animations: simple petal/leaf movement.
- No auto-video on mobile (poster only).

### Visual Do’s and Don’ts

**Do**

- Use warm, inviting color palette.
- Keep natural elements (olive, citrus, leaves).
- Match opening to summer theme.
- Readable text over imagery.

**Don't**

- Use cool color palette (opposite of Italian summer).
- Let natural elements obscure text.
- Make opening too long.
- Use heavy 3D on mobile.

### Template Examples

- `four-seasons` (summer variation)
- `hand-painted` (summer garden theme)
- `pressed-flowers` (summer blooms)
- `romantic` (summer wedding variants)

## 5. Direction: Parisian Editorial

### Visual Identity

- **Emotional atmosphere**: sophisticated city, literary chic, refined.
- **Target event**: city weddings, cultural events, elegant celebrations.
- **Main visual idea**: editorial layout, strong typographic hierarchy, photographic elements.
- **Emotional atmosphere**: intellectual, stylish, curated, elegant.

### Composition

- Editorial grid (like magazine spread).
- Strong typographic hierarchy.
- Photographic element (possibly black-and-white or muted).
- Asymmetric balance, left-weighted or center-focal.
- Minimal ornamentation; type is the design.

### Materials

- Paper: smooth, slightly off-white.
- Ink: high contrast, black or deep charcoal.
- Subtle texture: paper grain at low opacity.
- No heavy decoration; texture supports, not distracts.

### Typography

- **Heading font**: Cormorant, high contrast, editorial optical size.
- **Body font**: Jost, or consider a second serif for variety.
- **Names**: 40–48px desktop, 32–36px mobile.
- **Event title**: 28–32px, italic or oblique allowed.
- **Date/venue**: 14–16px, aligned to grid.
- **Letter spacing**: 0.03em for headings, 0.02em for body.
- **Special characters**: full support.

### Color Palette

- Primary: black or very dark charcoal text on light background.
- Secondary: muted accent (one color, e.g., deep blue or burgundy).
- Background: light cream, off-white, or pure white.
- Accent: limited, always secondary to text.

### Opening Experience

- **Experience**: editorial (type motion) or minimal.
- **Scene**: grid fade or typewriter-style reveal.
- **Motion**: typography enters on grid lines.
- **Duration**: 0.8–1.0 seconds.
- **Ease**: `expo.out` or `type`.

### 3D Elements

- Not typical for this direction.
- If used: subtle 3D page turn, very minimal.
- Mobile: 2D only.

### Mobile Composition

- Single column of typography.
- Grid becomes vertical stack.
- Tap to reveal additional details.

### Performance

- Text-heavy; keep DOM minimal.
- No video unless template has explicit video config.
- Font loading: use `font-display: swap`.

### Visual Do’s and Don’ts

**Do**

- Emphasize typographic hierarchy.
- Use high contrast (black text on light).
- Keep ornamentation minimal.
- Let type be the visual focus.

**Don't**

- Use busy background images.
- Let accent colors compete with text.
- Over-decorate (editorial is clean).
- Forget mobile grid adaptation.

### Template Examples

- `editorial` (Editorial layout)
- `shapes-editorial` (some variants)
- `typography-first` (editorial type focus)
- `dark-romance` (editorial dark variants)

## 6. Direction: Japanese Paper Art

### Visual Identity

- **Emotional atmosphere**: washi paper texture, minimal elegance, crafted.
- **Target event**: intimate weddings, cultural ceremonies, minimal celebrations.
- **Main visual idea**: washi texture, minimalist composition, subtle folding/origami hints.
- **Emotional atmosphere**: calm, crafted, peaceful, mindful.

### Composition

- Dominant washi paper texture (80%+ of visible area).
- Minimal element: single motif (crane, cherry blossom, simple line).
- Asymmetric balance, plenty of white/empty space.
- Possible subtle fold line implied.

### Materials

- Primary: authentic washi paper texture (photographed or high-quality simulate).
- Secondary: minimal ink stroke, thin line.
- Possible: subtle deckled edge at bottom.
- No gloss; matte paper feel.

### Typography

- **Heading font**: Cormorant, but with optical size for small sizes, or a minimal sans.
- **Body font**: Inter, system UI, or very clean sans.
- **Names**: 28–36px desktop, 24–28px mobile — smaller, respecting space.
- **Event title**: 18–22px, minimal.
- **Date/venue**: 12–14px, small but readable.
- **Letter spacing**: 0.02em, tight but readable.
- **Special characters**: O‘, G‘ supported but used sparingly.

### Color Palette

- Primary: natural washi colors: off-white, light gray, light tan.
- Secondary: one muted color: indigo, sage, terracotta (as accent only).
- Accent: very limited, maybe one thin line or small dot.
- No bright or neon colors.

### Opening Experience

- **Experience**: minimal (line motion) or floral (if floral motif present).
- **Scene**: simple shift or subtle fold.
- **Motion**: single line animates, or flower bud opens.
- **Duration**: 0.7–0.9 seconds (keep short, respect space).
- **Ease**: `power2.out`.

### 3D Elements

- Not typical; if used: simple 3D paper fold, very minimal.
- Mobile: absolutely 2D.

### Mobile Composition

- Even more white space.
- Central motif large, text below.
- Tap to reveal, minimal animation.

### Performance

- Texture: one image, optimized (max 800px width).
- Animation: 1–2 keyframes max.
- No 3D.

### Visual Do’s and Don’ts

**Do**

- Embrace white/empty space.
- Use authentic-looking washi texture.
- Keep typography minimal and readable.
- Respect the "less is more" philosophy.

**Don't**

- Fill every area (washi needs breathing room).
- Use bright colors (muted only).
- Over-animate (calm experience).
- Forget mobile space constraints.

### Template Examples

- `hand-painted` (washi-inspired variants)
- `typography-first` (minimal type)
- `four-seasons` (minimal Japanese-influenced)
- Custom concepts (few templates)

## 7. Direction: Celestial Romance

### Visual Identity

- **Emotional atmosphere**: midnight sky, stars, gold dust, wonder.
- **Target event**: evening weddings, romantic celebrations, night events.
- **Main visual idea**: celestial bodies, star field, gold accents, deep midnight.
- **Emotional atmosphere**: wondrous, romantic, dreamy, slightly dramatic.

### Composition

- Night-sky background (deep blue/navy).
- Star field: subtle dispersion, not dense.
- Central motif: perhaps monogram or names in gold.
- Gold dust or scattered small stars around central info.
- Balance: sky not overwhelming, stars guide eye to text.

### Materials

- Paper: dark background, matte finish.
- Metallic: gold leaf, thin strips, limited.
- Star elements: subtle sparkle, not glitter.
- Deep color: navy, midnight blue, or black.

### Typography

- **Heading font**: Cormorant, high contrast, works well in dark.
- **Body font**: Jost, or consider a narrow serif for variety.
- **Names**: 40–48px desktop, 32–36px mobile — gold or light color.
- **Event title**: 28–32px, slightly smaller than names.
- **Date/venue**: 14–16px, light color, good contrast.
- **Letter spacing**: 0.03em for headings, starry-kerning feel.
- **Special characters**: supported.

### Color Palette

- Primary: deep blue or navy background.
- Secondary: gold (#d4af37) for stars, accents, names.
- Accent: very subtle star sparkle (CSS, not image).
- Text: light gray or gold (contrast with dark background).

### Opening Experience

- **Experience**: cinematic or vintage.
- **Scene**: star field reveal or curtain with stars.
- **Motion**: stars drift slowly, or curtain parts to starfield.
- **Duration**: 1.2–1.5 seconds (longer for celestial feel).
- **Ease**: `power3.out` or `cinematic`.

### 3D Elements

- Optional: 3D star field depth (few particles).
- Or: no 3D, 2D starry background.
- Mobile: 2D only, star field CSS.

### Mobile Composition

- Central element (names/date) prominent.
- Star field subtle, not full coverage.
- Tap to advance or skip.

### Performance

- Star field: CSS `background-image` with star PNG/SVG, not canvas.
- Gold: `background-clip: text` technique.
- Keep particle count low (max 50 stars).

### Visual Do’s and Don’ts

**Do**

- Use deep, rich dark background.
- Limit gold to key elements (names, a few accents).
- Keep star field subtle (not dense).
- Provide good contrast for text.

**Don't**

- Use pure black (navy/deeper is more elegant).
- Let gold overwhelm (accent only).
- Dense star field that makes text hard to read.
- Forget contrast check on dark background.

### Template Examples

- `video-wedding-2-overlay` (Starry Night: star overlay)
- `video-wedding-2-letterpress` (Starry Night: gold monogram)
- `dark-romance` (celestial night variants)
- `royal-palace` (some starry night versions)

## 8. Direction: Vintage Film

### Visual Identity

- **Emotional atmosphere**: nostalgic, classic, timeless, retro.
- **Target event**: traditional weddings, heritage celebrations, vintage-theme events.
- **Main visual idea**: film grain, vintage typography, warm tones, subtle distress.
- **Emotional atmosphere**: warm, remembered, classic, personal.

### Composition

- Film grain overlay throughout.
- Warm color palette (sepia, warm white, aged cream).
- Vintage typography details (subscript, ornaments).
- Possible: film strip motif thin border.
- Central information with vintage treatment.

### Materials

- Paper: aged, warm white or cream.
- Ink: warm dark brown or deep charcoal.
- Film grain: subtle, consistent scale.
- Edges: slightly distressed or rounded.

### Typography

- **Heading font**: Cormorant, with vintage-optical size or a transitional serif.
- **Body font**: Jost, or a serif with vintage character.
- **Names**: 36–44px desktop, 30–34px mobile.
- **Event title**: 24–28px, possible small caps.
- **Date/venue**: 14–16px, slight distress treatment allowed.
- **Letter spacing**: 0.03em, generous for readability.
- **Special characters**: O‘, G‘ supported.

### Color Palette

- Primary: warm off-white or cream background.
- Secondary: sepia brown, deep charcoal for text.
- Accent: one warm color (gold, copper) limited.
- No cool tones (keeps vintage feeling).

### Opening Experience

- **Experience**: vintage (paper motion) or minimal.
- **Scene**: film reel reveal or paper texture unfurl.
- **Motion**: paper texture moves, or film reel element animates.
- **Duration**: 1.0–1.2 seconds.
- **Ease**: `power2.out`.

### 3D Elements

- Not typical; if used: simple 3D paper prop, minimal.
- Mobile: 2D only.

### Mobile Composition

- Warm tones maintained.
- Text large enough, contrast OK.
- Simplified vintage elements.

### Performance

- Film grain: CSS `background-image: url(grain.png)`, low opacity.
- Warm tones: CSS, no heavy image where possible.
- Keep it lightweight.

### Visual Do’s and Don’ts

**Do**

- Use warm color palette consistently.
- Subtle film grain (not overwhelming).
- Vintage typography details that enhance, not distract.
- Good contrast for readability.

**Don't**

- Use cool color palette (opposite of vintage).
- Film grain too dense (makes text hard to read).
- Over-distress (readability suffers).
- Forget mobile contrast.

### Template Examples

- `wax-stationery` (vintage seal versions)
- `dark-romance` (vintage film mood)
- `vintage` family templates (if any exist)
- `hand-painted` (vintage watercolor style)

## 9. Direction: Architectural Luxury

### Visual Identity

- **Emotional atmosphere**: structured luxury, precise geometry, refined.
- **Target event**: formal galas, corporate celebrations, high-end events.
- **Main visual idea**: geometric precision, clean lines, understated elegance.
- **Emotional atmosphere**: confident, organized, luxurious-but-not-loud.

### Composition

- Geometric layout, strong grid.
- Clean lines, minimal ornamentation.
- Central information in clean rectangular frame.
- Possible: single architectural element (arch, column, frame).
- Asymmetric but balanced.

### Materials

- Paper: smooth, premium white or crisp black.
- Metallic: very limited, one accent line or dot.
- Surface: clean, no texture (or ultra-subtle).
- Black or crisp white only (no gradients).

### Typography

- **Heading font**: Cormorant, clean cuts, architectural optical size.
- **Body font**: Jost, clean regular, or a geometric sans.
- **Names**: 40–48px desktop, 32–36px mobile.
- **Event title**: 28–32px, clean, possibly uppercase allowed.
- **Date/venue**: 14–16px, aligned to grid.
- **Letter spacing**: 0.03em for headings, 0.02em for body.
- **Special characters**: supported, used rationally.

### Color Palette

- Primary: crisp white or deep black (choose one per template).
- Secondary: single metallic accent (gold or silver, 1px line).
- Accent: limited to geometric line or small shape.
- No more than 2 colors per template (black + gold, or white + silver).

### Opening Experience

- **Experience**: royal or minimal.
- **Scene**: geometric reveal or curtain with clean lines.
- **Motion**: geometric layers shift, or crown minimal.
- **Duration**: 0.9–1.1 seconds.
- **Ease**: `power2.inOut`.

### 3D Elements

- Optional: 3D geometric shape (cube, prism) as transition.
- Or: no 3D.
- Mobile: 2D only.

### Mobile Composition

- Grid becomes vertical stack.
- Key info at top.
- Tap to sections.

### Performance

- Geometric: CSS, not images where possible.
- Metallic: 1px line, `background-clip: text`.
- Keep DOM minimal (grid is conceptual, not many elements).

### Visual Do’s and Don’ts

**Do**

- Use strong geometric structure.
- Keep metallic to 1 accent element.
- Clean lines, minimal ornament.
- High contrast (white-on-black or black-on-white).

**Don't**

- Use more than 2 colors.
- Let geometry obscure text.
- Use texture that distracts from clean feel.
- Forget mobile grid.

### Template Examples

- `shapes-editorial` (architectural grid variants)
- `royal-palace` (minimal geometric)
- `editorial` (some structured variants)
- Custom concepts (few templates)

## 10. Direction: Silk Garden

### Visual Identity

- **Emotional atmosphere**: soft silk, garden luxury, flowing elegance.
- **Target event**: garden weddings, spring/summer events, refined outdoor.
- **Main visual idea**: silk fabric texture flowing like garden elements, soft curves.
- **Emotional atmosphere**: soft, luxurious, natural flow, elegant.

### Composition

- Flowing silk-like curves as primary visual element.
- Garden elements interwoven: vines, leaves, subtle flowers.
- Central information on or beside silk flow.
- Diagonal or organic layout, not grid.

### Materials

- Primary: silk texture (subtle sheen, directional light).
- Secondary: garden elements: leaves, vines, small flowers.
- Texture: silk has directional light reflection (subtle).
- Background: soft color to let silk shine through.

### Typography

- **Heading font**: Cormorant, soft curves optical size, or a rounded serif.
- **Body font**: Jost, clean, readable.
- **Names**: 36–44px desktop, 30–34px mobile.
- **Event title**: 24–28px, possibly italic to echo silk flow.
- **Date/venue**: 14–16px, ample line height.
- **Letter spacing**: 0.025em, relaxed.
- **Special characters**: O‘, G‘ supported.

### Color Palette

- Primary: soft pastel background (pale pink, lavender, light green).
- Secondary: silk sheen color (subtle gold or pearl).
- Accent: garden greens, soft florals.
- No bright or neon colors.

### Opening Experience

- **Experience**: floral or minimal.
- **Scene**: silk unfurl or garden bloom.
- **Motion**: silk curves animate, or flowers bloom.
- **Duration**: 1.0–1.2 seconds.
- **Ease**: `power2.out` or `bloom`.

### 3D Elements

- Optional: subtle 3D fabric drape.
- Or: 2D only.
- Mobile: simplified.

### Mobile Composition

- Central element large, silk flow below.
- Swipe for details.
- Touch targets large.

### Performance

- Silk texture: CSS background, not heavy image.
- Animation: 2–3 keyframes.
- No 3D on mobile.

### Visual Do’s and Don’ts

**Do**

- Use soft pastel palette.
- Let silk texture be subtle sheen.
- Garden elements complement, not overwhelm.
- Readable text over/beside silk.

**Don't**

- Use bright colors (pastels only).
- Let garden elements obscure text.
- Over-animate silk (soft, not frantic).
- Forget contrast.

### Template Examples

- `hand-painted` (silk garden variants)
- `pressed-flowers` (garden themes)
- `four-seasons` (spring/summer)
- Custom concepts (few)

## 11. Direction: Crystal Evening

### Visual Identity

- **Emotional atmosphere**: evening elegance, crystal sparkle, formal night.
- **Target event**: evening weddings, formal galas, black-tie events.
- **Main visual idea**: crystal-like elements, deep rich colors, subtle sparkle.
- **Emotional atmosphere**: formal, sparkling, sophisticated, evening.

### Composition

- Rich deep background (navy, burgundy, or black).
- Crystal-like elements: geometric, faceted, scattered.
- Central information in crystal "frame" or spotlight.
- Subtle sparkle where crystal elements meet light.
- Balance: sparkle supports, not overwhelms.

### Materials

- Paper: deep rich color (navy, burgundy, black).
- "Crystal": CSS faceted effect, `conic-gradient` or subtle glitter.
- Metallic: gold or silver very limited (1–2 elements).
- Surface: matte base, selective shine.

### Typography

- **Heading font**: Cormorant, high contrast, works in dark.
- **Body font**: Jost, or narrow serif for variety.
- **Names**: 40–48px desktop, 32–36px mobile — light color or gold.
- **Event title**: 28–32px, slightly smaller.
- **Date/venue**: 14–16px, good contrast with background.
- **Letter spacing**: 0.03em for heading, 0.02em for body.
- **Special characters**: supported.

### Color Palette

- Primary: deep color (navy #001f3f, burgundy #8b0000, or black).
- Secondary: gold (#d4af37) or silver for crystal accents.
- Accent: very subtle sparkle (CSS only, not overdone).
- Text: light gray or gold contrast with dark.

### Opening Experience

- **Experience**: cinematic or royal.
- **Scene**: crystal reveal or curtain with sparkle.
- **Motion**: crystal elements subtly sparkle on open, or curtain parts.
- **Duration**: 1.2–1.5 seconds.
- **Ease**: `power3.out` or `cinematic`.

### 3D Elements

- Optional: simple 3D crystal facet (plane with refraction).
- Or: 2D only, CSS sparkle.
- Mobile: 2D only.

### Mobile Composition

- Central element prominent.
- Sparkle subtle, not full mobile coverage.
- Tap to advance.

### Performance

- "Crystal": CSS only (`background-image` with subtle gradient, `filter: brightness` on hover).
- Gold: `background-clip: text` max 1–2 elements.
- No real 3D refraction (too heavy).

### Visual Do’s and Don’ts

**Do**

- Use deep rich color palette.
- Limit gold/silver to 1–2 elements.
- Subtle sparkle only (CSS, not animated glitter).
- Good text contrast on dark.

**Don't**

- Use pure black (deeper tones are more elegant).
- Let gold overwrite (accent only).
- Heavy sparkle or glitter (distracts).
- Forget contrast on dark background.

### Template Examples

- `dark-romance` (crystal/evening variants)
- `royal-palace` (evening formal)
- `cinematic` (some sparkle versions)
- Custom concepts (few)

## 12. Direction: Antique Manuscript

### Visual Identity

- **Emotional atmosphere**: historical, handcrafted, ancient wisdom.
- **Target event**: heritage weddings, cultural traditions, antique-themed events.
- **Main visual idea**: aged paper, calligraphic elements, ornamental borders, historical feel.
- **Emotional atmosphere**: timeless, reverent, personal history.

### Composition

- Aged/parchment paper as base.
- Ornamental borders (top/bottom or sides).
- Calligraphic initial or monogram.
- Central information with historical treatment.
- Aged spots or subtle texture for authenticity.

### Materials

- Primary: parchment or aged paper texture.
- Secondary: ink in iron gall or calligraphic style.
- Ornaments: subtle decorative borders, not overwhelming.
- Edges: slightly deckled or aged.

### Typography

- **Heading font**: Cormorant, with optical size for historical feel, or a transitional serif.
- **Body font**: a serif with historical character, or Jost with careful tracking.
- **Names**: 32–40px desktop, 28–32px mobile.
- **Event title**: 20–24px, possible italic or ornamental.
- **Date/venue**: 14–16px, smaller.
- **Letter spacing**: 0.03em, generous.
- **Special characters**: O‘, G‘ supported, historical ligatures if available.

### Color Palette

- Primary: parchment off-white, or light brown.
- Secondary: ink dark brown, or deep green for accents.
- Accent: one historical color (deep red, indigo) very limited.
- No bright or neon.

### Opening Experience

- **Experience**: minimal or vintage.
- **Scene**: aged paper reveal or border unfold.
- **Motion**: border animates open, or initial letter drops.
- **Duration**: 0.9–1.1 seconds.
- **Ease**: `power2.out`.

### 3D Elements

- Not typical; if used: simple 3D parchment fold, minimal.
- Mobile: 2D only.

### Mobile Composition

- Aged paper maintains.
- Text readable, contrast OK.
- Simplified ornamentation.

### Performance

- Aged texture: CSS or optimized image (max 800px).
- Ornament: CSS lines/shapes where possible.
- Keep DOM small.

### Visual Do’s and Don’ts

**Do**

- Use authentic aged paper texture.
- Subtle ornamentation.
- Readable typography with historical feel.
- Good contrast.

**Don't**

- Overwhelm with aged spots or texture.
- Use bright colors (muted only).
- Over-animate (historical should be calm).
- Forget mobile contrast.

### Template Examples

- `dark-romance` (antique mood)
- `wax-stationery` (heritage versions)
- `hand-painted` (manuscript-inspired)
- Custom concepts (few)

## 13. Direction: Modern Uzbek Heritage

### Visual Identity

- **Emotional atmosphere**: cultural pride, traditional patterns, modern interpretation.
- **Target event**: Uzbek weddings, cultural celebrations, modern traditional.
- **Main visual idea**: national ornamentation, modern layout, symbolic colors.
- **Emotional atmosphere**: proud, contemporary, cultural, meaningful.

### Composition

- Modern layout (not traditional centered).
- National patterns as accent, not all-over.
- Symbolic colors: specific palette for Uzbek culture.
- Central information prominent.
- Balance: tradition meets modern design.

### Materials

- Paper: crisp white or light cream.
- Patterns: national ornament as accent (not full background).
- Colors: traditional palette respectfully used.
- Minimal: tradition as accent, not domination.

### Typography

- **Heading font**: Cormorant, modern optical size.
- **Body font**: Jost, clean, readable.
- **Names**: 36–44px desktop, 30–34px mobile.
- **Event title**: 24–28px, possibly national font accent.
- **Date/venue**: 14–16px, good contrast.
- **Letter spacing**: 0.025em.
- **Special characters**: O‘, G‘ **required** (this direction heavily uses Uzbek text).

### Color Palette

- Primary: white or light cream background.
- Secondary: traditional Uzbek colors: deep blue, red, gold as limited accent.
- Accent: one or two traditional colors, limited (3–5% of area).
- No overwhelming pattern.

### Opening Experience

- **Experience**: minimal or cultural motif.
- **Scene**: simple reveal with pattern accent.
- **Motion**: pattern element animates, or minimal shift.
- **Duration**: 0.8–1.0 seconds.
- **Ease**: `power2.out`.

### 3D Elements

- Not typical; if used: simple 3D element, minimal.
- Mobile: 2D only.

### Mobile Composition

- Cultural accent small, text prominent.
- Tap to view cultural info if tapped.
- Readable always.

### Performance

- Pattern: CSS, small repeat, low opacity.
- Colors: solid, no gradient needed.
- Keep lightweight.

### Visual Do’s and Don’ts

**Do**

- Use traditional colors respectfully (limited).
- Keep patterns as accent only.
- Maintain modern layout structure.
- O‘ and G‘ render correctly.

**Don't**

- Use overwhelming traditional pattern (modern means modern).
- Forget O‘, G‘ rendering (critical for this direction).
- Let cultural elements obscure text.
- Use too many colors (2–3 max).

### Template Examples

- `uzbek-heritage` (main family)
- `nikoh` (Uzbek wedding variants)
- `fotiha` (engagement Uzbek)
- Custom concepts (few, but important)

## 14. Direction: Minimalist Sculpture

### Visual Identity

- **Emotional atmosphere**: clean, geometric, artistic, focused.
- **Target event**: modern weddings, art-focused celebrations, minimalist lovers.
- **Main visual idea**: sculpture-like form, negative space, intentional elements.
- **Emotional atmosphere**: calm, artistic, focused, modern.

### Composition

- Strong use of negative space.
- Geometric elements (circle, rectangle, line) as primary visual.
- Central information minimal but readable.
- Intentional emptiness as design feature.
- Possibly one sculptural element (fold, cut, 3D form).

### Materials

- Paper: crisp white or very light gray.
- Surface: smooth, no texture (or ultra-subtle).
- Possible: one matte accent color.
- No texture that competes with form.

### Typography

- **Heading font**: a clean sans-serif (Cormorant optical size or Inter).
- **Body font**: Inter, system UI, or clean sans.
- **Names**: 32–36px desktop, 28–32px mobile — large but proportional.
- **Event title**: 18–22px, minimal.
- **Date/venue**: 14–16px, small but readable.
- **Letter spacing**: 0.03em for headings, 0.02em for body.
- **Special characters**: supported, but used sparingly.

### Color Palette

- Primary: white, very light gray, or single accent color.
- Secondary: accent color (one only): black, navy, or deep green.
- Accent: maximum one color (5–10% of area).
- No more than 2 colors per template.

### Opening Experience

- **Experience**: minimal (line motion) or type.
- **Scene**: simple shift or type animate.
- **Motion**: single line animates, or type enters.
- **Duration**: 0.7–0.9 seconds (keep short).
- **Ease**: `power2.out`.

### 3D Elements

- Optional: simple 3D form (cube, slice) as very minimal transition.
- Or: 2D only.
- Mobile: absolutely 2D.

### Mobile Composition

- Even more negative space.
- Central element large.
- Tap reveals minimal info.

### Performance

- Keep DOM absolutely minimal (few elements).
- Animation: 1–2 keyframes max.
- No 3D.

### Visual Do’s and Don’ts

**Do**

- Embrace negative space.
- Use one accent color maximum.
- Keep typography large and readable.
- Calm, focused experience.

**Don't**

- Fill empty space (it's intentional).
- Use more than 2 colors.
- Over-animate (calm is key).
- Forget mobile negative space.

### Template Examples

- `typography-first` (minimalist variants)
- `four-seasons` (minimal version)
- Custom concepts (few, art-focused)

## 15. Direction: Romantic Cinema

### Visual Identity

- **Emotional atmosphere**: film romance, cinematic love story, dramatic.
- **Target event**: weddings for cinema lovers, romantic film-themed events.
- **Main visual idea**: film reel, cinematic border, dramatic lighting, movie-lovers details.
- **Emotional atmosphere**: dramatic, love-story, film-focused.

### Composition

- Film reel motif (thin, horizontal, top or bottom).
- Cinematic aspect ratio bars (subtle, 2.35:1 hint).
- Dramatic lighting or spotlight effect.
- Central information with cinema treatment.

### Materials

- Paper: dark or cinema-dark background.
- Film element: subtle texture or motif.
- Metallic: gold for "Academy Award" touch, very limited.
- Lighting: spotlight feel, but subtle.

### Typography

- **Heading font**: Cormorant, dramatic, possible italic.
- **Body font**: Jost, or narrow serif for cinema feel.
- **Names**: 38–44px desktop, 30–34px mobile.
- **Event title**: 24–28px, possibly film credit style.
- **Date/venue**: 14–16px, smaller.
- **Letter spacing**: 0.03em, dramatic feel.
- **Special characters**: supported.

### Color Palette

- Primary: deep color (navy, burgundy, or black).
- Secondary: gold (#d4af37) for "Academy" touch, limited.
- Accent: very subtle, one element only.
- Text: light color contrast with dark.

### Opening Experience

- **Experience**: cinematic or vintage.
- **Scene**: film reel reveal or curtain with spotlight.
- **Motion**: film reel animates, or spotlight sweeps.
- **Duration**: 1.2–1.5 seconds.
- **Ease**: `power3.out` or `cinematic`.

### 3D Elements

- Optional: simple 3D film reel (cylinder or strip).
- Or: 2D only, CSS motif.
- Mobile: 2D only.

### Mobile Composition

- Central element prominent.
- Cinema motifs subtle on mobile.
- Tap to advance.

### Performance

- Film motif: CSS, not heavy image.
- Gold: 1 element max, `background-clip: text`.
- Keep lightweight.

### Visual Do's and Don'ts

**Do**

- Use deep color palette.
- Limit gold to 1 element.
- Subtle cinema motifs.
- Good text contrast.

**Don't**

- Use pure black (deeper tones).
- Let gold overwrite (accent only).
- Heavy film motifs that distract.
- Forget contrast.

### Template Examples

- `cinematic` family (main)
- `dark-romance` (cinema variants)
- `royal-palace` (some film themes)
- Custom concepts (few)

## 16. Direction: Fine Art Wedding

### Visual Identity

- **Emotional atmosphere**: art gallery, curated, artistic wedding.
- **Target event**: art-focused weddings, creative couples, museum venues.
- **Main visual idea**: art gallery wall, curated elements, artistic composition.
- **Emotional atmosphere**: curated, artistic, gallery-quality.

### Composition

- Art gallery wall feel (but invitation size).
- One or two "artistic" elements (brush stroke, color splash, form).
- Central information with art treatment.
- Possible: color palette from "art" element.
- Asymmetric, curated not dense.

### Materials

- Paper: crisp white or off-white.
- Art element: one (1) brush stroke, color splash, or geometric form.
- Surface: smooth, let one element shine.
- No more than one artistic element (rule of "one focus").

### Typography

- **Heading font**: Cormorant, art-optical size.
- **Body font**: Jost, clean.
- **Names**: 36–44px desktop, 30–34px mobile.
- **Event title**: 24–28px, artistic but readable.
- **Date/venue**: 14–16px, smaller.
- **Letter spacing**: 0.03em head, 0.02em body.
- **Special characters**: supported.

### Color Palette

- Primary: white or very light background.
- Secondary: one artistic color (from "element") limited.
- Accent: the single art element color.
- No more than 2 colors (background + one art color).

### Opening Experience

- **Experience**: minimal or artistic.
- **Scene**: brush reveal or art element animate.
- **Motion**: brush stroke animates, or element shifts.
- **Duration**: 0.9–1.1 seconds.
- **Ease**: `power2.out`.

### 3D Elements

- Not typical; if used: very minimal 3D form.
- Mobile: 2D only.

### Mobile Composition

- Art element large, text below.
- Swipe for details.
- Touch-friendly.

### Performance

- One art element only (rule).
- CSS where possible.
- Keep DOM small.

### Visual Do's and Don'ts

**Do**

- Use one artistic element only.
- Keep rest clean and white.
- Let art element be focal point.
- Readable text always.

**Don't**

- Use more than one art element (confusing).
- Let art obscure text.
- Use busy background.
- Forget mobile.

### Template Examples

- `hand-painted` (art focus)
- `four-seasons` (art variants)
- `typography-first` (art + type)
- Custom concepts (art-focused few)

## 17. Direction: Mediterranean Garden

### Visual Identity

- **Emotional atmosphere**: sun-drenched garden, olive trees, rustic charm.
- **Target event**: garden weddings, outdoor summer events, coastal celebrations.
- **Main visual idea**: Mediterranean flora, warm tones, rustic elegance.
- **Emotional atmosphere**: warm, sunlit, relaxed, natural.

### Composition

- Olive tree or cypress motif as accent.
- Warm color palette (terracotta, sage, gold).
- Garden elements: lavender, cypress, olive branches.
- Central information with garden framing.
- Horizontal or diagonal layout echoing landscape.

### Materials

- Paper: warm cream or soft green background.
- Natural elements: illustrated olive, lavender, cypress.
- Texture: subtle paper grain, not heavy.
- Rustic: slight texture ok, not coarse.

### Typography

- **Heading font**: Cormorant, warm optical size.
- **Body font**: Jost, clean.
- **Names**: 36–44px desktop, 30–34px mobile.
- **Event title**: 24–28px, relaxed.
- **Date/venue**: 14–16px, ample line height.
- **Letter spacing**: 0.025em.
- **Special characters**: O‘, G‘ supported.

### Color Palette

- Primary: warm cream or soft white.
- Secondary: terracotta, sage, olive, soft gold.
- Accent: one or two Mediterranean colors.
- No cool blues (opposite of Mediterranean).

### Opening Experience

- **Experience**: floral or botanical.
- **Scene**: garden bloom or leaf unfurl.
- **Motion**: petals/leaves open center.
- **Duration**: 1.0–1.2 seconds.
- **Ease**: `power2.out`.

### 3D Elements

- Optional: subtle 3D leaf/olive branch.
- Or: 2D only.
- Mobile: simplified.

### Mobile Composition

- Central element large, garden elements below.
- Swipe for venue/RSVP.
- Touch targets large.

### Performance

- Natural elements: CSS or optimized images.
- Warm palette: CSS gradients.
- No heavy 3D.

### Visual Do's and Don'ts

**Do**

- Use warm, sun-drenched palette.
- Olive/lavender/cypress as accent.
- Readable text over garden elements.
- Match opening to garden theme.

**Don't**

- Use cool color palette (opposite).
- Let garden elements obscure text.
- Over-animate (soft, not frantic).
- Forget contrast.

### Template Examples

- `four-seasons` (Mediterranean variation)
- `hand-painted` (garden theme)
- `pressed-flowers` (Mediterranean blooms)
- Custom concepts (few)

## 18. Direction: Embossed Stationery

### Visual Identity

- **Emotional atmosphere**: raised elegance, classic formality, quality.
- **Target event**: formal events, corporate galas, traditional celebrations.
- **Main visual idea**: embossed paper effect, structured luxury, understated.
- **Emotional atmosphere**: raised, classic, quality, formal.

### Composition

- Embossed/raised paper as primary visual.
- Structured layout, formal hierarchy.
- Central information prominent.
- Possible: subtle border or frame.
- Formal but not loud.

### Materials

- Primary: embossed paper simulation (visual, not real).
- Secondary: subtle border or frame.
- Color: crisp white, cream, or deep charcoal.
- Emboss: shadow along edges, highlight center.

### Typography

- **Heading font**: Cormorant, embossed-optical size or clean.
- **Body font**: Jost, readable.
- **Names**: 40–48px desktop, 32–36px mobile.
- **Event title**: 28–32px, formal.
- **Date/venue**: 14–16px, smaller.
- **Letter spacing**: 0.03em head, 0.02em body.
- **Special characters**: supported.

### Color Palette

- Primary: white or deep charcoal (contrast for emboss).
- Secondary: subtle gold or silver for emboss highlight.
- Accent: limited to emboss shadow color.
- Max 2 colors (white + gold, or charcoal + silver).

### Opening Experience

- **Experience**: royal or minimal.
- **Scene**: envelope open or emboss reveal.
- **Motion**: flap opens, emboss shadows animate.
- **Duration**: 1.0–1.2 seconds.
- **Ease**: `power2.inOut`.

### 3D Elements

- Optional: simple 3D emboss shadow simulation.
- Or: 2D only with shadow CSS.
- Mobile: 2D fallback.

### Mobile Composition

- Emboss effect maintains.
- Text large, contrast OK.
- Tap to advance.

### Performance

- Emboss: CSS `box-shadow` + `linear-gradient` for highlight.
- No 3D geometry.
- Keep lightweight.

### Visual Do's and Don'ts

**Do**

- Use emboss shadow + highlight CSS technique.
- Keep gold/silver accent 1 element.
- Formal but readable.
- Good contrast.

**Don't**

- Use too many metallic elements.
- Let emboss obscure text.
- Forget mobile contrast.
- Use real 3D geometry (CSS only).

### Template Examples

- `luxury-packaging` (embossed variants)
- `royal-palace` (embossed formal)
- `wax-stationery` (embossed seal)
- Custom concepts (formal few)

## 19. Direction: Black Tie Editorial

### Visual Identity

- **Emotional atmosphere**: formal, sophisticated, red-carpet elegance.
- **Target event**: black-tie weddings, formal galas, evening prestige.
- **Main visual idea**: editorial layout with formal typography, subtle luxury.
- **Emotional atmosphere**: red-carpet, formal, sophisticated, elegant.

### Composition

- Editorial grid (like high-end magazine).
- Strong typographic hierarchy.
- Subtle luxury elements (one, not many).
- Black as primary, accent metal.
- Central information prominent.

### Materials

- Paper: deep black or very dark charcoal.
- Ink: light (gold, silver, white) for contrast.
- One luxury element: gold foil, thin line, or subtle sparkle.
- No other decoration.

### Typography

- **Heading font**: Cormorant, high contrast, black-tie optical size.
- **Body font**: Jost, or narrow sans for variety.
- **Names**: 44–52px desktop, 36–40px mobile — very large, dramatic.
- **Event title**: 32–36px, uppercase allowed.
- **Date/venue**: 18–20px, good contrast.
- **Letter spacing**: 0.04em for headings (formal convention).
- **Special characters**: supported, O‘, G‘.

### Color Palette

- Primary: black or very dark charcoal background.
- Secondary: gold (#d4af37) or silver for accents, limited.
- Accent: one element only (gold line, gold text snippet).
- Text: light (white, gold, silver) contrast with dark.

### Opening Experience

- **Experience**: royal or cinematic.
- **Scene**: curtain with gold, or cinematic open.
- **Motion**: crown or spotlight on open.
- **Duration**: 1.1–1.3 seconds.
- **Ease**: `power2.inOut`.

### 3D Elements

- Not typical; if used: simple 3D, minimal.
- Mobile: 2D only.

### Mobile Composition

- Black background maintains.
- Gold accent small, text prominent.
- Tap to sections.

### Performance

- Black background: easy on OLED, no power issue.
- Gold: `background-clip: text` only.
- Keep DOM minimal (editorial is clean).

### Visual Do's and Don'ts

**Do**

- Use black + gold/silver sparingly.
- Maintain high contrast (light text on dark).
- One luxury element only.
- Readable typography.

**Don't**

- Use more than 1 luxury element.
- Let gold overwrite design (accent only).
- Forget contrast on dark background.
- Use busy patterns.

### Template Examples

- `dark-romance` (black-tie variants)
- `royal-palace` (black-tie versions)
- `editorial` (formal black-tie)
- Custom concepts (few)

## 20. Direction: Watercolor Garden

### Visual Identity

- **Emotional atmosphere**: artistic, fluid, painted garden, soft.
- **Target event**: artistic weddings, creative couples, outdoor spring/summer.
- **Main visual idea**: watercolor paint strokes, garden elements, fluid composition.
- **Emotional atmosphere**: fluid, artistic, soft, colorful-but-controlled.

### Composition

- Watercolor wash as background or large element.
- Garden elements: flowers, leaves, vines in watercolor style.
- Central information over or beside watercolor area.
- Flowing, organic layout (not grid).
- One or two dominant watercolor motifs.

### Materials

- Primary: watercolor paper texture (subtle).
- Secondary: watercolor paint strokes (one or two).
- Colors: watercolor palette (soft, bleeding, not solid).
- Paper grain: very subtle, supports paint.

### Typography

- **Heading font**: Cormorant, soft edges optical size, or a rounded sans.
- **Body font**: Jost, clean, readable over watercolor.
- **Names**: 36–44px desktop, 30–34px mobile.
- **Event title**: 24–28px, artistic but readable.
- **Date/venue**: 14–16px, smaller.
- **Letter spacing**: 0.025em, relaxed.
- **Special characters**: O‘, G‘ supported.

### Color Palette

- Primary: white or very light background (watercolor needs contrast).
- Secondary: watercolor colors (soft blue, pink, sage, one or two).
- Accent: one or two dominant watercolor hues.
- No strong/neon colors (watercolor is soft).

### Opening Experience

- **Experience**: floral or minimal.
- **Scene**: watercolor bloom or paint stroke reveal.
- **Motion**: paint stroke animates, or flower blooms in watercolor.
- **Duration**: 1.0–1.2 seconds.
- **Ease**: `power2.out` or `bloom`.

### 3D Elements

- Not typical; if used: very minimal.
- Mobile: 2D only.

### Mobile Composition

- Central element large, watercolor below.
- Swipe for details.
- Touch targets large.

### Performance

- Watercolor: CSS or optimized image, one element.
- Keep DOM small.
- No heavy 3D.

### Visual Do's and Don'ts

**Do**

- Use soft, controlled watercolor palette.
- One or two motifs max.
- Readable text over/beside watercolor.
- Soft, artistic feel.

**Don't**

- Use neon or strong colors (watercolor is soft).
- Let motifs obscure text (critical).
- Use more than 2–3 colors.
- Forget mobile contrast.

### Template Examples

- `hand-painted` (watercolor variants)
- `pressed-flowers` (watercolor style)
- `four-seasons` (artistic spring)
- Custom concepts (artistic few)

## 21. Direction: Luxury Monochrome

### Visual Identity

- **Emotional atmosphere**: extreme elegance, one color, sophisticated.
- **Target event**: high-end weddings, monochrome celebrations, sophisticated events.
- **Main visual idea**: one color in multiple shades, textures, formal.
- **Emotional atmosphere**: focused, extreme, sophisticated, unified.

### Composition

- Single color in multiple shades (tints and tones).
- Texture variation (subtle) within same color.
- Formal layout, strong hierarchy.
- Central information in lightest/readable shade.
- No other colors (rule: one color only).

### Materials

- Single color: e.g., gold-tones, silver-tones, deep blue, charcoal.
- Texture: subtle (linen, paper grain) within same color.
- No other color accent (break rule only deliberately).
- One color, many shades.

### Typography

- **Heading font**: Cormorant, single-color optical size.
- **Body font**: a single-color-readable sans (Jost or similar).
- **Names**: 36–44px desktop, 30–34px mobile — must read in one color.
- **Event title**: 24–28px, same color, possibly weight variant.
- **Date/venue**: 14–16px, same color, smaller.
- **Letter spacing**: 0.03em head, 0.02em body.
- **Special characters**: supported, must render in one color.

### Color Palette

- Primary: one color only (e.g., gold #d4af37, silver #c0c0c0, navy #001f3f).
- Shades: 3–5 tints and tones of same color.
- No other colors (breaking rule invalidates direction).
- Background: lightest shade of color.
- Text: darkest shade (or contrast pair if absolutely needed, but rare).

### Opening Experience

- **Experience**: royal or minimal.
- **Scene**: one-color reveal or texture unfold.
- **Motion**: subtle texture animate, or element shifts in shade.
- **Duration**: 0.9–1.1 seconds.
- **Ease**: `power2.out`.

### 3D Elements

- Optional: 3D form in single color, minimal.
- Or: 2D only.
- Mobile: 2D only.

### Mobile Composition

- Single color maintains.
- Shades readable at 390px.
- Tap to advance.

### Performance

- One color: easy, no color-management issues.
- Textures: CSS, no image if possible.
- Keep lightweight.

### Visual Do's and Don'ts

**Do**

- Use one color, many shades.
- Ensure text readable in that color.
- Texture variation within same color.
- Sophisticated unified look.

**Don't**

- Use more than one color (breaks direction).
- Let text become unreadable (test!).
- Add accent colors (exceptional only).
- Forget mobile readability.

### Template Examples

- `luxury-packaging` (monochrome gold/silver)
- `royal-palace` (monochrome deep colors)
- `dark-romance` (monochrome mood)
- Custom concepts (monochrome few)

## 22. Summary of Directions

| Direction | Key Color | Key Element | Typical Templates |
|-----------|-----------|-------------|------------------|
| Royal Botanical | green/floral | floral/focal | 4-garden, 1-arch |
| Contemporary Art Deco | black+gold | geometric | shapes-editorial |
| Italian Summer | warm cream | olive/terracotta | 4-seasons variants |
| Parisian Editorial | black+light | typography | editorial, shapes-editorial |
| Japanese Paper Art | washi natural | washi texture | hand-painted |
| Celestial Romance | navy+gold | stars/gold | video-wedding-2, dark-romance |
| Vintage Film | warm brown | film grain | wax-stationery, dark-romance |
| Architectural Luxury | black+white | geometry | shapes-editorial |
| Silk Garden | pastel+silk | silk flow | hand-painted, pressed-flowers |
| Crystal Evening | deep+gold | crystal sparkle | dark-romance, royal-palace |
| Antique Manuscript | parchment+brown | aged paper | dark-romance, hand-painted |
| Modern Uzbek Heritage | white+accents | cultural pattern | uzbek-heritage |
| Minimalist Sculpture | white+1 accent | negative space | typography-first |
| Romantic Cinema | dark+gold | film motif | cinematic family |
| Fine Art Wedding | white+1 art | one art element | hand-painted, etc. |
| Mediterranean Garden | warm+greens | garden elements | 4-seasons, hand-painted |
| Embossed Stationery | white+gold | embossed effect | luxury-packaging, royal-palace |
| Black Tie Editorial | black+gold | editorial+gold | dark-romance, editorial |
| Watercolor Garden | white+watercolor | watercolor motifs | hand-painted, pressed-flowers |
| Luxury Monochrome | one color only | shades of one | luxury, royal-palace, dark-romance |

## 23. Cross-Direction Guidelines

### Never Do (across all directions)

- Use more than the direction-specified color palette.
- Let visual elements obscure names, date, or venue.
- Forget mobile composition and touch targets.
- Use more than one primary visual element per direction (except where direction allows).
- Skip the reduced-motion fallback.
- Use decorative fonts for long text (max 2 sentences).
- Ignore Uzbek character support (O‘, G‘) where template uses Uzbek text.

### Always Do (across all directions)

- Test at 390px and 1440px.
- Provide skip button for opening animation (800ms).
- Ensure text readability at all sizes.
- Respect `prefers-reduced-motion`.
- Maintain accessible contrast (4.5:1 minimum).
- Support O‘, G‘ and other Uzbek Latin characters.
- Keep animation duration under 1.5 seconds where possible.
- Provide clear visual affordance for interactive elements.

## 24. Direction Assignment

Each template should have exactly one creative direction. Assignment logic:

1. Check template `style` property.
2. Match against direction styles (see mapping table above).
3. If `style` is `unknown`, assign based on traits, palette, font, layout.
4. If multiple directions possible, choose primary (first in table).
5. Document assignment in template metadata.

### Unknown Style Handling (103 templates)

For 103 templates with `style: unknown`:

- Analyze `traits` array for keywords (floral, vintage, luxury, etc.).
- Check `palette` name for known patterns.
- Check `font` for Cormorant/Jost usage.
- Check `layout` for composition clues.
- Assign most likely direction; document rationale.

### Direction Consistency Within Family

- All templates sharing a family seed should share direction.
- Individual template variations (layout, photo) are fine.
- Film family: same direction for all variations of that family.

## 25. Quality per Direction

For every template assigned a direction:

- [ ] Direction color palette matches implementation.
- [ ] Key visual element present and correct.
- [ ] Typography matches direction specifications.
- [ ] Mobile composition verified at 390px.
- [ ] Desktop composition verified at 1440px.
- [ ] Skip button works.
- [ ] Reduced-motion fallback works.
- [ ] Uzbek characters (O‘, G‘) render correctly if template uses them.
- [ ] Contrast ≥ 4.5:1 for normal text.
- [ ] Screenshot matches intended design.
- [ ] No direction rules violated (max colors, max elements, etc.).
