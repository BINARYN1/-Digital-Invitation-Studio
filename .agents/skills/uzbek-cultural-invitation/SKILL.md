---
name: uzbek-cultural-invitation
description: Premium Uzbek cultural invitation collection with traditional aesthetics and modern editorial design.
---

# Uzbek Cultural Invitation Collection

## Purpose

Use this skill to create, audit and maintain premium Uzbek cultural invitation templates.
All templates must integrate with the existing editor and public invitation renderer.

## 8 Uzbek Event Categories

| Category | Uzbek Name | Latin | Description |
|----------|-----------|-------|-------------|
| Nikoh | Nikoh to‘yi | Wedding | Kelin va kuyov uchun asosiy kun |
| Fotiha | Fotiha to‘yi | Engagement | Nikohdan oldingi fotiha marosimi |
| Qiz uzatish | Qiz uzatish | Farewell | Kelinning ona uyidan chiqishi |
| Sunnat to‘yi | Sunnat to‘yi | Sunnat | O‘g‘il bolaning sunnat to‘yi |
| Beshik to‘yi | Beshik to‘yi | Beshik | Chaqaloq beshikka solinadigan ilk bayram |
| Nahor oshi | Nahor oshi | Morning Treat | Tonggi osh va nahor dasturxoni |
| Yubiley | Yubiley | Anniversary | Yubiley va to‘y sanalari |
| Oilaviy tantana | Oilaviy tantana | Family Celebration | Oilaviy bayramlar va tantanalar |

## 8 Art Direction Concepts

### 1. Atlas-Inspired Patterns
- **Visual**: Atlas (silk fabric) geometric patterns as background motif.
- **Usage**: Subtle, low-contrast pattern layer behind invitation text.
- **Colors**: Deep jewel tones (ruby, emerald, sapphire) with gold accents.
- **Placement**: Full-bleed background or corner accent.
- **Avoid**: Overloading with dense pattern. Use sparingly.

### 2. Adras-Inspired Textures
- **Visual**: Adras (woven fabric) texture as paper background.
- **Usage**: Paper-like texture with woven grain.
- **Colors**: Earth tones, warm neutrals, muted jewel tones.
- **Placement**: Full card background.
- **Avoid**: Making it look like real fabric. Keep it subtle.

### 3. Traditional Embroidery Motifs
- **Visual**: Suzani embroidery patterns as decorative elements.
- **Usage**: Corner accents, border frames, small medallions.
- **Colors**: Vibrant but controlled (red, gold, blue, green).
- **Placement**: Corners, borders, or small accents.
- **Avoid**: Covering the entire page with embroidery.

### 4. Architectural Ornament
- **Visual**: Peshtoq (archway), girih (geometric lattice), tilework.
- **Usage**: Arch frames around names, geometric borders.
- **Colors**: Terracotta, turquoise, gold, ivory.
- **Placement**: Top arch, side borders, or bottom band.
- **Avoid**: Too many architectural elements competing.

### 5. Ceramic-Inspired Decoration
- **Visual**: Blue-and-white ceramic tile patterns.
- **Usage**: Border motifs, corner tiles, background pattern.
- **Colors**: Cobalt blue, white, turquoise.
- **Placement**: Borders or corner accents.
- **Avoid**: Making it look like actual tile.

### 6. Elegant Textile Details
- **Visual**: Silk, velvet, or brocade textures.
- **Usage**: Card texture, ribbon accents, border details.
- **Colors**: Rich burgundy, deep emerald, gold.
- **Placement**: Card surface or ribbon element.
- **Avoid**: Overpowering the text content.

### 7. Traditional Paper Aesthetics
- **Visual**: Handmade paper, deckle edges, watercolor wash.
- **Usage**: Paper texture, soft edges, natural tones.
- **Colors**: Warm ivory, soft gold, terracotta.
- **Placement**: Full card background.
- **Avoid**: Making paper look damaged or dirty.

### 8. Modern Uzbek Editorial Design
- **Visual**: Contemporary editorial layout with cultural accents.
- **Usage**: Clean typography with subtle cultural elements.
- **Colors**: Black, white, one accent color.
- **Placement**: Minimal accents, strong typography.
- **Avoid**: Too much decoration; keep it editorial.

## Typography Rules

### Uzbek Latin Character Support

All templates must correctly render these Uzbek Latin characters:

| Character | Unicode | Description | Font Support |
|-----------|---------|-------------|--------------|
| O‘ | U+004F + U+02CB | O with comma above | Cormorant, Jost |
| G‘ | U+0047 + U+02CB | G with comma above | Cormorant, Jost |
| Sh | U+0053 + U+0068 | Sh digraph | All fonts |
| Ch | U+0043 + U+0068 | Ch digraph | All fonts |
| Ng | U+004E + U+0067 | Ng digraph | All fonts |

### Font Selection

- **Names**: Cormorant (elegant, supports Uzbek chars).
- **Body text**: Jost (clean, supports Uzbek chars).
- **Labels**: Jost (small caps, supports Uzbek chars).
- **Fallback**: System fonts with Uzbek support.

### Typography Checklist

- [ ] O‘ and G‘ render correctly in all text.
- [ ] Names use Cormorant (or approved alternative).
- [ ] Body text uses Jost (or approved alternative).
- [ ] Max 60 characters per line.
- [ ] Letter spacing appropriate.
- [ ] Line height ≥ 1.3.
- [ ] Font size ≥ 12px for body.
- [ ] Contrast ≥ 4.5:1 for normal text.

## Content Guidelines

### Natural Uzbek Invitation Wording

Each event category has appropriate Uzbek wording:

#### Nikoh (Wedding)
- Title: "Nikoh to‘yi"
- Couple names: "Kelin va kuyov"
- Parents: "Ota-ona nomidan"
- Date: "To‘y sanasi"
- Venue: "To‘y manzili"
- Message: "Sizni nikoh to‘yimizga taklif etamiz"

#### Fotiha (Engagement)
- Title: "Fotiha to‘yi"
- Couple names: "Qiz va yigit"
- Message: "Fotiha marosimiga taklif etamiz"

#### Qiz uzatish (Farewell)
- Title: "Qiz uzatish"
- Message: "Qiz uzatish marosimiga taklif etamiz"

#### Sunnat to‘yi (Sunnat)
- Title: "Sunnat to‘yi"
- Message: "Sunnat to‘yiga taklif etamiz"

#### Beshik to‘yi (Beshik)
- Title: "Beshik to‘yi"
- Message: "Beshik to‘yiga taklif etamiz"

#### Nahor oshi (Morning Treat)
- Title: "Nahor oshi"
- Message: "Nahor oshiga taklif etamiz"

#### Yubiley (Anniversary)
- Title: "Yubiley"
- Message: "Yubiley tantanasiga taklif etamiz"

#### Oilaviy tantana (Family Celebration)
- Title: "Oilaviy tantana"
- Message: "Oilaviy tantanaga taklif etamiz"

## Technical Requirements

### Template Integration
- All templates use existing `Template` interface.
- Categories: nikoh, fotiha, qiz-uzatish, sunnat, beshik, yubiley, nahor-oshi, boshqa.
- Layouts: existing 16 LayoutIds.
- Palettes: existing or new Uzbek-themed palettes.
- Fonts: cormorant, jost, inter (Uzbek support).

### Editor Integration
- Text editing works with Uzbek characters.
- Date/time selection works.
- Venue/address editing works.
- Photo upload works.
- Preview matches public invitation.
- Template switching preserves host data.

### Public Invitation
- Renders correctly on all devices.
- Uzbek characters display properly.
- No horizontal overflow.
- Tap targets ≥ 44×44px.
- Responsive at all viewports.

## Design Rules

### Do Not Overload
- Use patterns sparingly.
- Maximum 2 decorative elements per template.
- Keep text readable.
- Avoid clutter.

### Do Not Use Random Symbols
- Use culturally appropriate motifs.
- Each motif must have meaning.
- Document motif usage.
- Consistent across templates in same family.

### Use Patterns Carefully
- Subtle, low-contrast patterns.
- Only where appropriate.
- Consistent with art direction.
- Not on every surface.

## QA Checklist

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

## Related Skills
- `creative-art-direction`: Visual direction consistency.
- `advanced-typography`: Typography hierarchy.
- `invitation-content-design`: Content quality.
- `mobile-visual-engineering`: Mobile composition.
- `production-product-qa`: Final verification gate.
