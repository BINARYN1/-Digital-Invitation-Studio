---
name: responsive-design
description: Responsive design for Digital Invitation Studio. Covers mobile-first approach, breakpoints, and touch targets.
---

# Responsive Design

## Purpose

Use this skill to understand and maintain responsive design for Digital Invitation Studio. Covers mobile-first approach, breakpoints, and touch targets.

## When to use

- Fixing responsive issues.
- Adding new components.
- Testing mobile layouts.
- Before production release.

## Responsive System

### Breakpoints

- Mobile: 320px - 767px.
- Tablet: 768px - 1023px.
- Desktop: 1024px+.

### Mobile-First Approach

- Design for mobile first.
- Enhance for larger screens.
- Touch-friendly targets (min 44px).

### Viewports Tested

- 320px, 360px, 375px, 390px, 430px.
- 768px, 1024px, 1366px, 1920px.

### Common Issues

- Horizontal overflow.
- Broken typography.
- Incorrect image cropping.
- Overlapping elements.
- Unusable controls.

## Common Mistakes

- Desktop-first design.
- Small touch targets.
- Horizontal scroll.
- Fixed widths.
- Missing mobile styles.

## Validation Checklist

- [ ] No horizontal overflow.
- [ ] Touch targets >= 44px.
- [ ] Readable typography.
- [ ] Usable controls.
- [ ] All viewports tested.

## Related Files

- `src/styles/`
- `src/lib/visual-qa.ts`
- `src/lib/responsive-quality-assurance.ts` (if exists)