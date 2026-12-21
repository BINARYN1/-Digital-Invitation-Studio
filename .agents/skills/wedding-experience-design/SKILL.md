---
name: wedding-experience-design
description: Premium wedding digital invitation design directions, opening experience and content quality.
---

# Wedding Digital Invitation Experience Design

## 8 Premium Wedding Design Directions

Each direction has its own layout, typography, visual composition, decorations and opening experience.

### 1. Royal European Wedding

**Emotional Atmosphere**: Grandeur, tradition, aristocratic elegance, timeless celebration.

**Visual Identity**:
- Layout: Classic frame or night-gold layout with ornate borders
- Typography: Cormorant Display (names 40-48pt), Jost body text
- Color Palette: Gold accents on deep navy or ivory
- Motifs: Monograms, ornamental flourishes, gilt edges
- Mobile: Single-column name presentation, gold accent line

**Opening Experience**:
- Envelope opening with wax seal interaction
- Gold-leaf typography bloom
- Couple names reveal with crown motif
- Background: Marbled parchment transition

### 2. Modern Luxury Wedding

**Emotional Atmosphere**: Sophisticated, contemporary, polished elegance.

**Visual Identity**:
- Layout: Minimal-type or editorial-split
- Typography: Jost display (names 36-40pt), Cormorant accents
- Color Palette: Monochrome with single accent (rose gold, emerald)
- Motifs: Clean geometry, subtle texture, negative space
- Mobile: Centered names, accent color underline

**Opening Experience**:
- Curtain reveal with geometric pattern
- Names appear with motion preset 'drift'
- Subtle border animation

### 3. Minimal Editorial Wedding

**Emotional Atmosphere**: Clean, uncluttered, focused on what matters.

**Visual Identity**:
- Layout: Minimal-type layout
- Typography: Jost only (names 32-36pt), generous whitespace
- Color Palette: Single palette, high contrast ink on paper
- Motifs: None — purity of typography
- Mobile: Large type, plenty of breathing room

**Opening Experience**:
- Simple shift animation
- Names fade in with ease 'expo.out'
- No decorative elements

### 4. Botanical Garden Wedding

**Emotional Atmosphere**: Natural, fresh, romantic garden celebration.

**Visual Identity**:
- Layout: Floral-arch or editorial-split with garden motif
- Typography: Cormorant names (34-38pt), Jost body
- Color Palette: Sage green, terracotta accents, floral patterns
- Motifs: Leaf borders, floral wreaths, vine motifs
- Mobile: Leaf-accented divider, names above floral motif

**Opening Experience**:
- Leaf-bloom animation (motion preset 'bloom')
- Couple names revealed through growing vine
- Background: Soft-focus garden transition

### 5. Vintage Palace Wedding

**Emotional Atmosphere**: Heirloom, nostalgic, regal historic charm.

**Visual Identity**:
- Layout: Night-gold or royal-palace layout
- Typography: Cormorant Black (names 36-44pt), Jost text
- Color Palette: Vintage gold, deep burgundy, ivory
- Motifs: Palace archways, vintage monogram, wax seal texture
- Mobile: Reduced detail, name + date focus

**Opening Experience**:
- Wax seal interaction (click to break seal)
- Envelope opens with vintage parchment texture
- Names reveal with crown motif animation

### 6. Silk & Pearl Wedding

**Emotional Atmosphere**: Luxurious softness, refined elegance, tactile beauty.

**Visual Identity**:
- Layout: Photo-overlay or card-qr layout
- Typography: Cormorant names (34-38pt), Jost caption
- Color Palette: Pearl white, silk silver, soft grey
- Motifs: Silk ribbon textures, pearl accents, soft gradients (flat only)
- Mobile: Centered pearl-accented names

**Opening Experience**:
- Silk unfurl animation
- Pearl-like typography reveal
- Smooth transition from soft focus to clarity

### 7. Cinematic Romantic Wedding

**Emotional Atmosphere**: Film-like, dramatic, love story visual narrative.

**Visual Identity**:
- Layout: Cinematic layout (if video template) or night-gold
- Typography: Cormorant names (40-48pt), Jost body
- Color Palette: Cinematic teal/burgundy gradients (flat scrim only)
- Motifs: Film strip, reel motif, spotlight effect
- Mobile: Poster frame + name overlay

**Opening Experience**:
- Film leader animation (countdown-style)
- Names emerge from "film burn"
- Hero video with couple footage (26 video templates)

### 8. Uzbek Traditional Luxury

**Emotional Atmosphere**: Cultural heritage, familial pride, traditional elegance.

**Visual Identity**:
- Layout: Uzbek-heritage or royal-palace layout
- Typography: Cormorant names (36-42pt), Jost body with Uzbek character support
- Color Palette: Traditional Uzbek colors (turquoise, ruby, gold)
- Motifs: National patterns, embroidery textures, cultural motifs
- Mobile: Pattern accent strip, names centered

**Opening Experience**:
- Envelope opening with traditional pattern reveal
- Couple names appear with ornamental bloom
- Background: Traditional Uzbek paper texture

---

## Wedding Content Fields

Every wedding invitation supports:

- **Bride and groom names**: `firstName`, `secondName` in InvitationContent
- **Parents' names**: `firstParents`, `secondParents` in InvitationContent
- **Wedding date**: `dateISO` (YYYY-MM-DD format)
- **Ceremony time**: `timeText` field
- **Venue**: `venue` field in InvitationContent
- **Location**: Address in `address` field
- **Additional message**: `message` field
- **Photo gallery**: `gallery` array in InvitationContent (URLs or Data URLs)
- **RSVP**: Integrated via RSVP system with answers 'yes'/'no'/'maybe'

### Uzbek Language Quality

- All templates support Uzbek Latin characters: O‘, G‘, Sh, Ng
- Cormorant and Jost both include full Uzbek glyph coverage
- Test templates with actual Uzbek text before release
- O‘ (O with comma above) and G‘ (G with comma above) render correctly
- Never substitute a font that lacks required glyphs

---

## Wedding Opening Experience Design

### Standard Wedding Opening Sequence

1. **Envelope presentation** — Guest sees sealed envelope on screen
2. **Wax seal interaction** — Click or tap to break the seal
3. **Envelope opening** — Smooth animation revealing the invitation
4. **Typography reveal** — Couple names fade/bloom/reveal with direction-specific motion
5. **Background scene transition** — Direction-specific scene from soft focus to clarity
6. **Content reveal** — Full invitation appears elegantly

### Motion Presets (per direction)

| Direction | Motion Preset | Ease | Duration | Scene |
|-----------|--------------|------|----------|-------|
| Royal European | 'crown' | power2.inOut | 1.25s | curtain |
| Modern Luxury | 'drift' | power2.inOut | 1.1s | curtain |
| Minimal Editorial | 'line' | power2.out | 0.8s | plain |
| Botanical Garden | 'bloom' | power3.out | 1.05s | floral |
| Vintage Palace | 'paper' | power2.inOut | 1.15s | envelope |
| Silk & Pearl | 'flap' | power2.inOut | 1.15s | envelope |
| Cinematic Romantic | 'cinematic' | power3.out | 1.2s | curtain |
| Uzbek Traditional | 'bloom' | power3.out | 1.05s | floral |

### GSAP Context and Cleanup

- All new motion uses `gsap.context()` for proper cleanup
- No uncontrolled infinite tweens
- No leaked ScrollTrigger listeners
- Respects `prefers-reduced-motion` and `navigator.connection.saveData`
- Timelines are scoped to the invitation element

---

## QA Checklist for Wedding Templates

### Desktop (1440px, 1920px)

- [ ] No horizontal scroll
- [ ] Layout appropriate for viewport
- [ ] Text readable without zoom
- [ ] Tap targets ≥ 44×44px (adapted for mouse)
- [ ] Video correct crop/behavior (if video template)
- [ ] Reduced motion respected
- [ ] Skip button works
- [ ] Animation completes without error
- [ ] Content visible without waiting
- [ ] Contrast ≥ 4.5:1 for normal text
- [ ] Uzbek characters render correctly

### Mobile (320px, 360px, 390px, 430px)

- [ ] Portrait composition only (no landscape)
- [ ] Single column layout
- [ ] No horizontal scroll at any viewport
- [ ] Text readable without zoom
- [ ] Tap targets ≥ 44×44px
- [ ] Video plays on tap, not autoplay
- [ ] 3D skipped on mobile (2D fallback)
- [ ] Reduced motion respected
- [ ] Save-data mode: poster only, no video
- [ ] Skip button works (immediate on mobile)
- [ ] Animation completes without error
- [ ] Content visible without waiting
- [ ] Focus ring visible on focus
- [ ] Concentration: max 45 characters per line
- [ ] Focus ring visible on focus

### Opening Experience

- [ ] Envelope presentation shown
- [ ] Wax seal interactable (or appropriate for direction)
- [ ] Typographireveal direction-specific
- [ ] Background scene transition correct
- [ ] Full content reveal works
- [ ] No layout shift after opening
- [ ] Skip button functional

### Media

- [ ] Every video has assigned template in video-mapping.ts
- [ ] Video role is defined (background, hero, overlay)
- [ ] Correct scene assignment
- [ ] Poster image present and matches first frame
- [ ] Video crops correctly at 390px and 1440px
- [ ] Video does not play at bottom of invitation
- [ ] Video does not duplicate playback
- [ ] Video pauses after reading phase
- [ ] Content readable over/after video
- [ ] Mobile crop and behavior correct
- [ ] Reduced-motion: video pauses, static poster shown
- [ ] Screenshots verified at both viewports

---

## Related Skills

- `product-ux-engineering`: User journey and UX consistency
- `creative-art-direction`: Verify direction with content
- `advanced-typography`: Verify typography hierarchy
- `mobile-visual-engineering`: Test mobile composition
- `production-product-qa`: Final verification gate
