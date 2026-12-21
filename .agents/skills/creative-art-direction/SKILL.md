---
name: creative-art-direction
description: Apply the Digital Invitation Studio advanced visual system and creative directions.
---

# Creative Art Direction

## Purpose

Use this skill to apply the Advanced Visual System, assign creative directions,
and ensure consistent visual implementation across all 211 templates.

## When to Use

- Assigning or changing creative direction for a template.
- Verifying visual implementation matches direction spec.
- Adding a new creative direction.
- Reviewing visual consistency across a family.

## Project Rules

- Each template has exactly one creative direction.
- 22 creative directions with defined profiles (palette, materials, fonts,
  opening, 3D, video, mobile, interactions, scroll).
- Direction assignment documented in template metadata.
- Unknown styles (103 templates) assigned via traits/palette/font/layout.
- Direction consistency within family seeds.
- All Uzbek Latin characters (O‘, G‘) render correctly.
- Contrast ≥ 4.5:1 for normal text.
- Mobile composition reviewed at 390px.

## Direction Assignment Logic

### Known Styles

1. Check template `style` property.
2. Match against direction styles (see mapping in TEMPLATE-SPECIFIC-CREATIVE-DIRECTIONS.md).
3. If match found, assign that direction.
4. Document assignment.

### Unknown Styles (103 Templates)

1. Analyze `traits` array for keywords (floral, vintage, luxury, etc.).
2. Check `palette` name for known patterns (swanGarden, starryNight, etc.).
3. Check `font` for Cormorant/Jost usage.
4. Check `layout` for composition clues (editorial-split, minimal-type, etc.).
5. Assign most likely direction; document rationale.
6. Re-verify after first visual inspection.

## Direction Profile Fields

| Field | Description | Example |
|-------|-------------|---------|
| `direction` | Creative direction name | Royal Botanical |
| `palette` | Allowed color palette | `{primary: ivory, secondary: sage, accent: gold}` |
| `materials` | Primary + secondary materials | `{primary: cotton-paper, secondary: printed-fabric}` |
| `fonts` | Font IDs for heading + body | `{heading: cormorant, body: jost}` |
| `opening` | Opening experience ID | `floral` |
| `threeD` | 3D scene type | `none` (2D fallback) |
| `video` | Video config present | `false` (image-based mobile) |
| `mobile` | Mobile composition rules | `{names: 32px, max_line: 45ch}` |
| `interactions` | Micro-interactions allowed | `{envelope_open: true}` |
| `scroll` | Scroll behavior | `disabled` |

## Quality Check

For every template after direction assignment:

- [ ] Direction assigned (no template has unknown assignment).
- [ ] Palette matches implementation (CSS colors match).
- [ ] Materials implemented (primary + secondary as specified).
- [ ] Fonts used match direction spec.
- [ ] Opening experience matches direction spec.
- [ ] 3D scene matches direction spec (or correct fallback).
- [ ] Video integration matches direction spec.
- [ ] Mobile composition follows direction mobile rules.
- [ ] Interactions match direction spec.
- [ ] Scroll behavior matches direction spec.
- [ ] Contrast ≥ 4.5:1 for normal text.
- [ ] Uzbek characters (O‘, G‘) render correctly.
- [ ] Skip button works.
- [ ] Reduced-motion fallback works.
- [ ] Screenshot matches intended design at 390px and 1440px.
- [ ] No direction rules violated (max colors, max elements, etc.).

## Common Mistakes

- Assigning two directions to one template.
- Assigning `unknown` without rationale and re-verification.
- Ignoring Uzbek character support.
- Forgetting mobile composition rules.
- Violating direction max colors/elements.
- Not documenting assignment rationale for unknown styles.

## Workflow

1. Identify template needing direction assignment.
2. Check template `style` property.
3. If `unknown`, analyze traits/palette/font/layout.
4. Assign most likely direction.
5. Document rationale in metadata or audit report.
6. Verify implementation matches direction profile.
7. Run audit scripts to confirm.
8. Capture screenshot at 390px and 1440px.

## Related Skills

- `advanced-typography`: Verify typography matches direction spec.
- `realistic-material-design`: Verify materials match direction spec.
- `mobile-visual-engineering`: Verify mobile composition.
- `production-product-qa`: Final verification gate.
