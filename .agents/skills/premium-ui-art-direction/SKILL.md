---
name: premium-ui-art-direction
description: Maintain a premium, coherent visual language across gallery, template detail, editor and public invitation — typography hierarchy, composition, photography/film framing, flat-colour overlays, whitespace, responsive art direction and accessible contrast. Use before changing any visible UI surface.
license: MIT
metadata:
  author: taklifnoma-studio
  version: "1.0"
---

# Premium UI Art Direction

A premium invitation product looks restrained and intentional. One template is
one idea: one main subject, one typographic voice, one accent, and enough calm
space for the guest to read.

## When to use

- Designing or editing gallery cards, template detail, editor panels, public
  cover/hero/sections, buttons or forms.
- A screen feels generic, crowded, repetitive or off-brand.
- Choosing typography scale, spacing, overlay strength, framing or responsive
  composition.
- Adding a new template style, film composition or opening experience.

## Art-direction principles for this product

1. **One subject per screen.** The film or photo is the subject; the names are
   the second subject; decoration supports both. Do not add ornament that
   competes with the couple's names.
2. **Type hierarchy is fixed and quiet.**
   - Eyebrow/kicker: small uppercase sans, wide tracking, accent colour.
   - Names: display serif (or template display font), generous size, tight
     leading, no artificial shadows on paper.
   - Date/venue: small sans, muted ink, clear separation.
   - Action: one primary button per decision point.
3. **Flat colour surfaces.** Use paper, ink, one accent, hairline borders,
   real shadows and real imagery. Do not add new gradient fills or heavy blur;
   existing legacy gradients are not a pattern to copy.
4. **Photography and film framing is deliberate.**
   - Portrait film/photo → centered 9:16 print (`portrait`, `arch`, `envelope`)
     or stacked mobile editorial.
   - Landscape film → `full` or desktop `editorial` right column; never squeeze
     it into a 9:16 slot.
   - Keep the human/subject in frame with `object-position`; do not stretch.
5. **Overlay only when needed.** Full-bleed film gets a flat dark scrim and
   light ink. Paper compositions keep dark ink on paper. Never place names over
   a busy subject without a readable scrim.
6. **Responsive is recomposed, not scaled.** On phones the names and film stack
   in a deliberate order; touch targets are at least ~44px; body text never
   below readable small-print sizes; no horizontal overflow.
7. **Each template keeps its identity.** Palette, font, layout recipe, ornament
   and opening experience must belong together and differ from siblings.
8. **Interaction feedback is clear.** Hover/focus states use border, underline,
   slight translate/scale or opacity; focus-visible must stay visible.

## Step-by-step workflow

1. Identify the surface and its main subject (film, photo, print page or form).
2. Check the template's style/recipe/palette/font and opening experience. Do
   not fight them with a generic visual override.
3. Sketch the composition with existing primitives (`co--*`, `xp-*`, `tprev--*`,
   `td__*`, `editor__*`) before inventing CSS. Reuse tokens from
   `src/styles/tokens.css` and palette CSS variables.
4. Check the film/photo geometry and set composition + object-position.
5. Set type sizes for desktop, tablet and phone; verify line lengths and
   contrast on the actual background.
6. Check the transition: cover → opener → hero → first content section. The
   cover and hero must use the same resolved film/poster so there is no jump.
7. Inspect at 360, 390, 430, 768, 1024, 1440 px; check overflow, clipping and
   tap targets.
8. Check reduced-motion and poster fallback states look finished, not broken.
9. Only add animation that supports the hierarchy; follow
   `gsap-motion-design`.

## Code examples

```css
/* Full-bleed film hero: flat scrim, light type, centered copy.
   No gradient, no blur filter. */
.co--full .co__scrim { background: rgba(10, 8, 6, 0.38); }
.co--full .co__kicker { color: #ecd3a1; }
.co--full .co__names { color: #fff8ec; text-shadow: 0 2px 22px rgba(0, 0, 0, 0.35); }
.co--full .co__foot { position: absolute; bottom: clamp(20px, 4vh, 44px); }
```

```css
/* Editorial split: copy on paper left, landscape film right. */
.co--editorial .co__composition {
  grid-template-columns: minmax(0, 0.92fr) minmax(0, 1.08fr);
  grid-template-areas: 'head mount' 'foot mount';
  column-gap: clamp(24px, 4vw, 64px);
}
.co--editorial .co__mount { aspect-ratio: 16 / 9; width: 100%; }
@media (max-width: 900px) {
  .co--editorial .co__composition {
    grid-template-columns: 1fr;
    grid-template-areas: 'mount' 'head' 'foot';
  }
  .co--editorial .co__mount { aspect-ratio: 9 / 16; height: min(42svh, 420px); width: auto; }
}
```

```tsx
// Composition and framing come from the resolver, not a page-level guess.
const { composition, overlay, typography } = resolveInvitationVideo(invitation);
```

## Common failure cases

| Failure | Fix |
|---|---|
| Names unreadable over bright film | Add flat scrim (veil/soft) or move type below the mount |
| Film subject cropped (faces/arch cut) | Use correct composition/aspect and `object-position`; inspect frames |
| Everything centered and stacked on every template | Vary compositions (`full`, `editorial`, `arch`, `envelope`, `portrait`) by identity |
| New gradients/blur used for "luxury" | Remove; use paper, hairlines, one accent, type and imagery |
| Decoration covers text or controls | Reduce ornament; keep interactive elements above media (`z-index`) and `pointer-events: none` on scrims/veils |
| Phone layout has tiny controls or overflow | Recompose; check 360px and 390px; 44px targets; `overflow-x: clip` only as safety, not a fix |
| Gallery shows different poster than guest opening | Use `previewVisual`/resolver output everywhere |
| Poster fallback looks empty | `co__poster`, template cover fallback and paper background must still paint |
| Hover-only affordance | Add focus-visible and touch-friendly button/label |

## Testing requirements

- Run typecheck/build and the audit scripts.
- Visual checks at 360, 390, 430, 768, 1024, 1440 px for representative
  templates of each composition and for index/gallery/editor/public surfaces.
- Check contrast of type over actual film frames and paper; check keyboard focus.
- Follow `.agents/skills/accessibility/SKILL.md` and
  `.agents/skills/visual-regression-testing/SKILL.md`.

## Completion checklist

- [ ] One clear main subject and one clear first read.
- [ ] Type hierarchy and spacing are consistent with the template.
- [ ] Flat colour overlays; no new gradients or heavy blur.
- [ ] Film/photo aspect and focal point are correct on desktop and phone.
- [ ] Text readable at every required width; controls not covered.
- [ ] Composition/opening matches the template identity, not a sibling's.
- [ ] Fallback/reduced-motion states look finished.
- [ ] Screenshots inspected after the change.

## References

- `src/styles/opening-film.css`, `src/styles/experience.css`,
  `src/styles/cinematic-opening.css`, `src/styles/template-preview.css`
- `.agents/skills/invitation-art-direction/SKILL.md`
- `.agents/skills/accessibility/SKILL.md`
- `.agents/skills/visual-regression-testing/SKILL.md`
