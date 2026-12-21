---
name: creative-composition-engine
description: Creative composition engine for Digital Invitation Studio. Covers flexible visual composition, layers, sections, and responsive variations.
---

# Creative Composition Engine

## Purpose

Use this skill to understand and maintain the visual composition system for Digital Invitation Studio. Covers flexible visual composition, layers, sections, and responsive variations.

## When to use

- Designing new templates.
- Improving template composition.
- Adding new sections.
- Debugging layout issues.
- Before production release.

## Composition System

### Configurable Elements

- Sections: header, content, footer, media.
- Layers: background, content, overlay, decoration.
- Backgrounds: solid colors, images, videos.
- Decorative elements: ornaments, borders, patterns.
- Typography: headings, body, accent.
- Images: photos, illustrations.
- Videos: hero, background, section.
- Animation: entrance, scroll, interaction.
- Interactive elements: buttons, links, forms.

### Layer Ordering

- Z-index management.
- Stacking context.
- Background → content → overlay → decoration.

### Visibility

- Show/hide sections.
- Conditional rendering.
- Responsive visibility.

### Positioning

- Absolute, relative, fixed.
- Alignment: left, center, right.
- Vertical alignment: top, middle, bottom.

### Spacing

- Padding, margin.
- Gap between elements.
- Responsive spacing.

### Responsive Variations

- Mobile: stacked layout.
- Tablet: two-column.
- Desktop: full layout.

## Common Mistakes

- Unrestricted design editor.
- Breaking template identity.
- Poor layer management.
- Inconsistent spacing.

## Validation Checklist

- [ ] Layer ordering correct.
- [ ] Responsive variations work.
- [ ] Spacing consistent.
- [ ] Template identity preserved.
- [ ] No layout breaks.

## Related Files

- `src/lib/designs.ts`
- `src/components/invitation/`
- `src/lib/design-tokens.ts`