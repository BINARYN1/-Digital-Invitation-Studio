---
name: accessibility-qa
description: Accessibility QA for Digital Invitation Studio. Covers semantic HTML, keyboard navigation, ARIA, and reduced motion.
---

# Accessibility QA

## Purpose

Use this skill to understand and maintain accessibility for Digital Invitation Studio. Covers semantic HTML, keyboard navigation, ARIA, and reduced motion.

## When to use

- Auditing accessibility.
- Fixing a11y issues.
- Adding new components.
- Before production release.

## Accessibility System

### Semantic HTML

- Proper heading hierarchy.
- Semantic elements (nav, main, article, etc.).
- Form labels.
- Button vs link distinction.

### Keyboard Navigation

- Tab order.
- Focus states.
- Skip links.
- Keyboard shortcuts.

### ARIA

- ARIA labels.
- ARIA roles.
- ARIA live regions.
- Screen reader support.

### Reduced Motion

- Respect prefers-reduced-motion.
- Disable animations.
- Alternative feedback.

### Contrast

- WCAG AA minimum.
- Text contrast.
- Interactive element contrast.

### Touch Targets

- Minimum 44x44px.
- Adequate spacing.

## Common Mistakes

- Disabling accessibility to pass tests.
- Missing focus states.
- Poor contrast.
- No keyboard support.
- Ignoring reduced motion.

## Validation Checklist

- [ ] Semantic HTML.
- [ ] Keyboard navigation works.
- [ ] Focus states visible.
- [ ] ARIA labels present.
- [ ] Reduced motion respected.
- [ ] Contrast sufficient.

## Related Files

- `src/lib/onboarding.ts`
- `src/styles/`
- `src/components/`