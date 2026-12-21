# Uzbek Cultural Invitation Collection

Date: 2026-12-21
Project: Digital Invitation Studio

## 1. Overview

Premium collection inspired by Uzbek cultural aesthetics. Covers 8 event categories
with 8 art direction concepts. All templates integrate with existing editor and
public invitation renderer.

## 2. Categories

| Category | Uzbek Name | Description |
|----------|-----------|-------------|
| Nikoh | Nikoh to‘yi | Wedding celebration |
| Fotiha | Fotiha to‘yi | Engagement ceremony |
| Qiz uzatish | Qiz uzatish | Farewell ceremony |
| Sunnat to‘yi | Sunnat to‘yi | Sunnat celebration |
| Beshik to‘yi | Beshik to‘yi | Baby shower |
| Nahor oshi | Nahor oshi | Morning treat |
| Yubiley | Yubiley | Anniversary |
| Oilaviy tantana | Oilaviy tantana | Family celebration |

## 3. Art Direction Concepts

1. **Atlas-inspired patterns** — Geometric silk patterns, low-contrast, subtle.
2. **Adras-inspired textures** — Woven fabric texture as paper background.
3. **Traditional embroidery motifs** — Suzani patterns as corner accents.
4. **Architectural ornament** — Peshtoq, girih, tilework as frames.
5. **Ceramic-inspired decoration** — Blue-and-white tile patterns.
6. **Elegant textile details** — Silk, velvet, brocade textures.
7. **Traditional paper aesthetics** — Handmade paper, deckle edges.
8. **Modern Uzbek editorial** — Clean typography with cultural accents.

## 4. Typography

### Uzbek Latin Character Support

All templates must correctly render:
- O‘ (O with comma above, U+02CB)
- G‘ (G with comma above, U+02CB)
- Sh (Sh digraph)
- Ch (Ch digraph)
- Ng (Ng digraph)

### Fonts
- Names: Cormorant (supports Uzbek chars)
- Body: Jost (supports Uzbek chars)
- Labels: Jost (small caps, supports Uzbek chars)

### Checklist
- [ ] O‘ and G‘ render correctly in all text.
- [ ] Names use Cormorant.
- [ ] Body text uses Jost.
- [ ] Max 60 characters per line.
- [ ] Line height ≥ 1.3.
- [ ] Contrast ≥ 4.5:1.

## 5. Content Guidelines

Natural Uzbek invitation wording for each event category. See skill for details.

## 6. Design Rules

- Do not overload designs with ornaments.
- Do not use random cultural symbols.
- Use patterns carefully and consistently.
- Maximum 2 decorative elements per template.
- Keep text readable.

## 7. Technical Requirements

- All templates use existing `Template` interface.
- Categories: nikoh, fotiha, qiz-uzatish, sunnat, beshik, yubiley, nahor-oshi, boshqa.
- Layouts: existing 16 LayoutIds.
- Palettes: existing or new Uzbek-themed palettes.
- Fonts: cormorant, jost, inter (Uzbek support).
- Editor integration works.
- Public invitation renders correctly.

## 8. QA Checklist

### Typography
- [ ] O‘ and G‘ render correctly.
- [ ] Sh, Ch, Ng render correctly.
- [ ] Font supports all Uzbek characters.
- [ ] Max 60 chars per line.
- [ ] Line height ≥ 1.3.
- [ ] Contrast ≥ 4.5:1.

### Design
- [ ] No overloaded ornaments.
- [ ] Patterns used sparingly.
- [ ] Motifs culturally appropriate.
- [ ] Consistent within family.
- [ ] Mobile composition correct.

### Technical
- [ ] Template ID unique.
- [ ] Category valid.
- [ ] Layout resolves correctly.
- [ ] Palette has all required colors.
- [ ] Font is valid.
- [ ] Build passes.
- [ ] Typecheck passes.

### Mobile (390px)
- [ ] No horizontal scroll.
- [ ] Text readable.
- [ ] Tap targets ≥ 44×44px.
- [ ] Patterns not overwhelming.
- [ ] Uzbek chars visible.

## 9. Related Skills

- `creative-art-direction`: Visual direction consistency.
- `advanced-typography`: Typography hierarchy.
- `invitation-content-design`: Content quality.
- `mobile-visual-engineering`: Mobile composition.
- `production-product-qa`: Final verification gate.
