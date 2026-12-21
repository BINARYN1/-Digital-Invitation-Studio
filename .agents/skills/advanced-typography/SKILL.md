---
name: advanced-typography
description: Apply the Advanced Typography Guide to ensure typography hierarchy and glyph support.
---

# Advanced Typography

## Purpose

Use this skill to apply advanced typography rules, ensuring proper font pairing,
hierarchy, readability, and Uzbek Latin character support.

## When to Use

- Verifying or changing typography for a template.
- Checking font pairing across a family.
- Ensuring Uzbek characters (O‘, G‘) render correctly.
- Reviewing typography hierarchy at 390px and 1440px.
- Debugging text that overflows, truncates, or has insufficient contrast.

## Project Rules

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

## Typography Hierarchy Rules

### Heading Scale (names, event titles)

| Element | Font | Size (mobile) | Size (desktop) | Line Height |
|---------|------|---------------|----------------|-------------|
| Couple names | Cormorant | 32–44px | 48–64px | 1.2 |
| Event title | Cormorant | 24px | 32px | 1.3 |
| Date/venue | Jost | 14–16px | 16–18px | 1.5 |

### Text Width Limit

- Maximum 60 characters per line for optimal readability.
- `max-width: 46ch` on text containers.
- If wider, split into two lines or reduce size.

### Letter Spacing

| Purpose | Value | Context |
|---------|-------|---------|
| Normal body | 0.02em | Jost, 14–16px |
| Heading emphasis | 0.03em | Cormorant, large scale |
| Decorative display | 0.04em | typography-first templates only |
| Tight pairing | 0.01em | names with date below |

### Line Height

| Text size | Recommended | Minimum |
|-----------|-------------|---------|
| < 16px | 1.5 | 1.3 |
| 16–24px | 1.4 | 1.35 |
| > 24px | 1.3 | 1.25 |

## Uzbek Character Support

- Both Cormorant and Jost include Uzbek Latin characters:
  - O‘ (O with comma above, U+02CB combined with O).
  - G‘ (G with comma above, U+02CB with G).
  - Sh (Sh).
  - Ng (Ng).
- Test all templates with Uzbek text before release.
- Never substitute a font that lacks required glyphs.
- Document which templates use Uzbek text.

## Font Pairing Rules

### Always Use

- Cormorant for headings/names.
- Jost for body/secondary text.

### Never Use

- Two serif fonts in same visual hierarchy.
- Two sans-serif fonts in same hierarchy without clear purpose.
- Decorative fonts for long paragraphs (max 2 sentences).
- Display fonts smaller than 20px.

### Sometimes Use (with caution)

- Third font for accent text only (max 5 words).
- Font size variation within same family.
- Weight variation (light/regular/bold) within same family.

## Special Typography Situations

### All-Caps Text

- Use sparingly: only for very short labels (max 3 words).
- If all-caps needed, increase letter-spacing to 0.05em minimum.
- Avoid all-caps for names or event-critical information.

### Numbers

- Use tabular figures for aligned numbers (dates, RSVP counts).
- Cormorant includes tabular figures; set `font-variant-numbers: tabular-nums`.
- Do not mix proportional and tabular figures in same context.

### Punctuation & Special Characters

- U+2018 / U+2019 (curly quotes) render with both fonts.
- U+00D7 (multiplication sign) for event separators.
- U+2013 / U+2014 (en-dash/em-dash) supported.
- Uzbek special: O‘ (U+02CB combined with O), G‘ (U+02CB with G).

## Responsive Typography

### Mobile First (390px)

| Element | Size | Line Height |
|---------|------|-------------|
| Names | 28–36px | 1.2 |
| Event title | 20–24px | 1.3 |
| Date/venue | 12–14px | 1.4 |

### Desktop (1440px+)

| Element | Size | Line Height |
|---------|------|-------------|
| Names | 48–64px | 1.2 |
| Event title | 32–40px | 1.3 |
| Date/venue | 16–18px | 1.5 |

### Step Scale

- Increase size by 4px steps from mobile to desktop.
- Never jump more than 8px at a single breakpoint.
- Use `clamp(min, calc, max)` when possible.

### Example

```css
font-size: clamp(28px, 4vw + 20px, 64px);
line-height: clamp(1.2, 0.5vw + 1.2, 1.4);
```

## Template-Specific Typography

| Family | Heading Font | Body Font | Size Scaling | Special |
|--------|-------------|-----------|--------------|---------|
| luxury-packaging | Cormorant | Jost | names: 48px desktop | gold foil treatment |
| uzbek-heritage | Cormorant | Jost | national ornamental | O‘G‘ support |
| dark-romance | Cormorant | Jost | high contrast | muted palette |
| four-seasons | Cormorant | Jost | seasonal weight variation | organic spacing |
| hand-painted | Cormorant | Jost | artistic sizing | brush stroke accents |
| shapes-editorial | Cormorant | Jost | grid-based | geometric sizing |
| typography-first | Cormorant | — | type‑focused, large | type as visual |
| wax-stationery | Cormorant | Jost | vintage sizing | seal context |
| royal-palace | Cormorant | Jost | regal proportion | gold leaf sizing |
| pressed-flowers | Cormorant | Jost | organic flow | botanical spacing |
| corporate | Jost | inter | clean UI | minimal |
| other | Jost | inter | default | base styles |

## Accessibility

### Contrast Requirements

| Text | Minimum Ratio |
|------|--------------|
| Normal text | 4.5:1 |
| Large text (18px+) | 3:1 |
| UI components | 3:1 |

### Scale Testing

- Verify typography at 120% browser zoom.
- Verify typography at 150% browser zoom.
- No overflow or truncation of meaning.

### Reduced Motion

- If user prefers reduced motion, skip type animation.
- Fade-in only, no slide/scale effects.
- Keep typography static and readable.

### Keyboard Navigation

- Focusable text elements maintain full size.
- No size jump on focus.
- Visible focus outline (do not remove entirely).

## Common Typography Mistakes to Avoid

- Using Inter for names/headings (use Cormorant only).
- Setting font size smaller than 12px for body text.
- Line height less than 1.3 for any text.
- Mixing three or more font families in one template.
- Using all-caps for names or dates.
- Ignoring Uzbek character rendering (O‘, G‘).
- Exceeding 75 characters per line width.
- Fixed pixel sizes without responsive fallback.
- Decorative font for RSVP form text.

## Quality Checklist

For every template:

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
- [ ] Focus ring visible on focus.
- [ ] No text overflow or truncation.

## Related Skills

- `creative-art-direction`: Verify direction with typography.
- `realistic-material-design`: Verify materials with typography.
- `mobile-visual-engineering`: Test at 390px and 1440px.
- `production-product-qa`: Final verification gate.
