---
name: invitation-art-direction
description: Keep every Digital Invitation Studio template visually distinct and premium — template-specific identity, typography hierarchy, composition, photography/film placement, decoration, overlay readability and opening experience selection. Use before changing template layouts, palettes, posters, hero compositions or opening styles.
license: MIT
metadata:
  author: taklifnoma-studio
  version: "1.0"
---

# Invitation Art Direction

A template is a designed object, not a palette swap. Art direction in this
project comes from four layers working together:

1. **Template identity** — `style`, `layout`, `palette`, `font`, `photo`,
   `threeD` and the deterministic recipe (`src/lib/templates/identity.ts`,
   `families.ts`, `styles.ts`, `catalog.ts`).
2. **Film mapping** — explicit video asset + composition + overlay + typography
   (`src/lib/video-mapping.ts`, `src/lib/designs.ts`).
3. **Opening experience** — motion, pacing and scene pairing
   (`src/lib/opening-experiences.ts`).
4. **Invitation page rendering** — `InvitationCanvas` for print preview and
   `InvitationExperience` for the guest page.

## When to use

- Adding a template collection or a new template variation.
- Choosing a film/composition for a template, or deciding it should stay
  image-based.
- Fixing a hero that looks generic, a film that crops badly, unreadable text
  over a video, or two different templates that feel identical.
- Reviewing gallery cards, template detail pages and the public opening for
  visual quality.

## Practical workflow

1. **Name the idea first.** Write one sentence: "This template is a moonlit
   garden seen through parted ivory curtains." If you cannot, the template is
   not ready.
2. **Pick the art-direction style** (`DesignStyleId`) and check `styleOf()`
   labels and the style collection helpers. Preserve existing template IDs.
3. **Choose the opening scene and experience separately.**
   - Scene (`OpeningKind`): `book`/`envelope` are real Three.js; `curtain`,
     `floral`, `garden`, `plain` are the 2D staged reveals (`resolveOpening`).
   - Experience (`OpeningExperienceId`): `floral`, `royal`, `botanical`,
     `cinematic`, `editorial`, `vintage`, `minimal`, `book`, `envelope`,
     `glass` — decides the GSAP motion preset and pacing.
   - Do not give every template the same preset. Vary by identity, not randomly.
4. **Choose the film or stay still.**
   - Only templates listed in `VIDEO_TEMPLATE_CONFIGS` use a film. No layout or
     hash matching.
   - Match the actual footage to the template palette/subject (e.g. Starry
     Night → night sky; Blush Envelope → blush doors/seal).
   - Choose a composition that fits the footage geometry:
     - 9:16 portrait film → `portrait` / `arch` / `envelope` centered print.
     - 16:9 landscape film → `editorial` split or `full` full-bleed.
   - If no film matches, design an image-based hero. That is a valid,
     intentional choice.
5. **Set typography and overlay deliberately.**
   - Film copy over `full` uses the dark scrim (`overlay-veil/soft`) and light
     ink (#fff8ec) with gold accent; keep the scrim flat colour, not a new
     gradient.
   - `below` typography sits on paper above/below the centred print; never
     cover the film's subject with names.
   - `overlay-bottom` uses a compact flat dark strip inside the arch; keep text
     short and legible.
   - Preserve display/serif vs sans hierarchy: kicker (uppercase small),
     names (display), date/venue (small sans), action (one clear button).
6. **Check the recipe uniqueness.** Every template must keep its own
   `(layout, variant, typography, photo placement, ornament, opening, section
   order, background pattern)` signature.
7. **Check the page after the hero.** Blocks, decor, marks and footer accents
   should continue the same palette/font family. The film must not reappear as
   a second section.
8. **Verify visually** in Chrome at 360, 390, 768 and 1440 px: subject visible,
   no awkward crop, text readable, no overflow, composer feels continuous from
   cover → opener → hero → letter.

## Composition cheat-sheet

| Composition | Desktop | Phone | Best for |
|---|---|---|---|
| `full` | Edge-to-edge film/photo, scrim, centered copy, date at bottom | Same, tuned type sizes | Night sky, dramatic photo overlay, photo-heavy nights |
| `editorial` | 2-column: names/date left on paper, film right (16:9 for garden path) | Stacked: portrait film on top, copy below | Landscape film pair, editorial/minimal/spine layouts |
| `arch` | Centered 9:16 print with arch top cut and thin botanical frame | Same, smaller mount | Floral/arch/garden films |
| `envelope` | 9:16 print inside a paper card with wax seal + monogram | Same | Envelope films and card QR/letterpress image templates |
| `portrait` | Centered 9:16 print on paper with sheet + offset edge | Same | Watercolor, oval, calm botanical films |

Image-based templates reuse these compositions through `IMAGE_COMPOSITION` in
`src/lib/designs.ts`; no film is fetched for them.

## Code examples

```ts
// Explicit, art-directed config entry (src/lib/video-mapping.ts)
cfg('video-wedding-5-arch', 'floralBirds', 'floral', 'arch', 'soft', 'overlay-bottom', 'ambient')
```

```ts
// Opening experience is its own typed layer
export type OpeningExperienceId =
  | 'floral' | 'royal' | 'botanical' | 'cinematic' | 'editorial'
  | 'vintage' | 'minimal' | 'book' | 'envelope' | 'glass';
```

```css
/* Composition-specific framing lives in src/styles/opening-film.css.
   Flat colour scrims; do not add new gradient fills. */
.co--full .co__scrim { background: rgba(10, 8, 6, 0.38); }
```

## Common mistakes

| Mistake | Fix |
|---|---|
| Giving every template a film "so nothing is empty" | Image-based templates keep their own photo-based hero. |
| Selecting films by hash or layout | Write the row in `VIDEO_TEMPLATE_CONFIGS`; otherwise no film. |
| One centered 9:16 mount for a 16:9 landscape film | Use `full` or `editorial` and the 16:9 desktop source; stack on phone. |
| Covering a film's main subject with names | Use `below` typography or a scrim with centered copy in the negative space; inspect frames. |
| Reusing the same poster for mobile/desktop different films | Extract a first-frame poster per rendition. |
| Adding gradients or heavy blur for "premium" | Use flat scrims, paper, hairlines, typography, one accent and real imagery. |
| Copying another template's opening/animation | Pick the experience from the template's identity; new experiences must be typed and reusable. |
| Changing palette only and calling it a new template | The recipe signature must differ across layout/variant/type/photo/ornament/opening/sections/background. |

## Verification checklist

- [ ] One-sentence art-direction idea written for the template.
- [ ] Palette, font, layout, photo placement and ornament support that idea.
- [ ] Opening scene and opening experience are appropriate and not duplicated
      from a sibling template.
- [ ] Film (if any) matches the footage; otherwise the template is intentionally
      image-based.
- [ ] Composition matches the footage aspect ratio; focal point keeps the
      subject visible.
- [ ] Overlay/scrim keeps text readable at 360px and 1440px.
- [ ] Gallery card, detail page and public opening show the same poster/film.
- [ ] No new gradients; contrast and accessibility checked.
- [ ] `bun scripts/template-identity-audit.mjs` still shows unique signatures.

## References

- `docs/VIDEO-ASSET-MAPPING.md`
- `docs/VIDEO-OPENING-ROOT-CAUSE.md`
- `src/lib/opening-experiences.ts`
- `src/lib/video-mapping.ts`
- `src/lib/designs.ts`
- `src/styles/opening-film.css`
- `.agents/skills/accessibility/SKILL.md`
