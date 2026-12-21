---
name: invitation-content-design
description: Apply event-specific content quality, typography and Uzbek language standards.
---

# Invitation Content Design

## Purpose

Use this skill to ensure every template contains meaningful, carefully designed
content with correct event context, typography and Uzbek language quality.

## When to Use

- Verifying or changing template content.
- Checking typography hierarchy across a family.
- Ensuring Uzbek characters (O‘, G‘, Sh, Ng) render correctly.
- Reviewing mobile layout at 390px.
- Debugging text that overflows, truncates or has insufficient contrast.

## Project Rules

- Each template has one creative direction assigned.
- 22 creative directions with defined profiles (palette, materials, fonts, opening, 3D, video, mobile, interactions, scroll).
- Direction assignment documented in template metadata.
- Unknown styles (103 templates) assigned via traits/palette/font/layout.
- Direction consistency within family seeds.
- All Uzbek Latin characters (O‘, G‘) render correctly in Cormorant and Jost.
- Contrast ≥ 4.5:1 for normal text.
- Mobile composition reviewed at 390px.

## Typography Hierarchy Rules

- Names use Cormorant (serif, elegant, high contrast).
- Body text uses Jost (sans-serif, clean, readable).
- Maximum 60 characters per line for optimal readability.
- `max-width: 46ch` on text containers.
- Uzbek Latin characters (O‘, G‘, Sh, Ng) supported in Cormorant and Jost.
- Never use a font that lacks required glyphs.
- Decorative fonts only for short labels (max 3 words, all-caps).
- Minimum 12px for body text.
- Line height ≥ 1.3 for any text.
- Contrast ≥ 4.5:1 for normal text.
- Large text (18px+) requires 3:1 minimum.
- UI components contrast ≥ 3:1.
- Focus ring visible on focus (`:focus-visible`).
- No decorative font for paragraphs (max 2 sentences).
- All-caps only for labels ≤ 3 words.
- Tabular figures for aligned numbers.

## Uzbek Character Support

- Both Cormorant and Jost include Uzbek Latin characters:
  - O‘ (O with comma above, U+02CB combined with O).
  - G‘ (G with comma above, U+02CB with G).
  - Sh (Sh).
  - Ng (Ng).
- Test all templates with Uzbek text before release.
- Never substitute a font that lacks required glyphs.
- Document which templates use Uzbek text.

## Event-Specific Content Review

For each template category:

| Category | Event Context | Typography | Mobile Layout |
|----------|-------------|------------|---------------|
| Nikoh | Wedding | Cormorant names 32-36px, Jost body | Single column, names above event title |
| Fotiha | Engagement | Cormorant names 30-34px, Jost body | Names centered, date below |
| Qiz uzatish | Farewell | Jost 14-16px, smaller | Compact layout |
| Sunnat | Sunnat | Cormorant 24-28px | Minimal |
| Beshik to‘yi | First ramadan | Jost regular | Simple |
| Tug‘ilgan kun | Birthday | Cormorant 28-32px, festive | Cake/motif accent |
| Yubiley | Anniversary | Cormorant 32-36px | Two-column possible |
| Bitiruv | Graduation | Cormorant 28-32px | Year/graduate info |
| Nahor oshi | Morning treat | Jost 12-14px | Light, airy |
| Corporate | Corporate | Jost inter clean | Minimal, professional |
| Custom | Various | Per direction | Per direction |

## Uzbek Language Quality

- O‘ and G‘ must render correctly in all templates using Uzbek text.
- Test templates with actual Uzbek names (e.g., "O‘g‘li Bayram", "Qo‘yichi Xat").
- If a template uses Uzbek text, its direction must support Cormorant/Jost with full glyph coverage.
- Never substitute a font that lacks O‘ or G‘ glyphs for a template with Uzbek text.
- Document which templates use Uzbek text and verify before release.

## Font Fallback Chain

```
font-family: var(--xp-display), 'Cormorant Fell', serif;
font-family: var(--xp-sans), Jost, system-ui, sans-serif;
```

## Template Verification

For every template after content changes:

- [ ] Names use Cormorant (or approved alternative).
- [ ] Body text uses Jost (or approved alternative).
- [ ] Uzbek characters (O‘, G‘) render correctly.
- [ ] Max line length ≤ 60 characters.
- [ ] Letter spacing appropriate for size.
- [ ] Line height ≥ 1.3.
- [ ] Font size ≥ 12px for body text.
- [ ] Contrast ≥ 4.5:1 for normal text.
- [ ] Responsive size adjustment works.
- [ ] No decorative font for paragraphs.
- [ ] All-caps only for labels ≤ 3 words.
- [ ] Tabular figures for aligned numbers.

## Related Skills

- `product-ux-engineering`: User journey and UX consistency.
- `creative-art-direction`: Verify direction with content.
- `advanced-typography`: Verify typography hierarchy.
- `mobile-visual-engineering`: Test at 390px and 1440px.
- `production-product-qa`: Final verification gate.
