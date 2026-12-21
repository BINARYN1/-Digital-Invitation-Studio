---
name: visual-regression
description: Visual regression testing for Digital Invitation Studio. Covers screenshot testing, viewports, and regression detection.
---

# Visual Regression

## Purpose

Use this skill to understand and maintain visual regression testing for Digital Invitation Studio. Covers screenshot testing, viewports, and regression detection.

## When to use

- Setting up visual tests.
- Debugging visual issues.
- Before production release.
- Reviewing design changes.

## Visual Testing System

### Screens Tested

- Homepage.
- Template gallery.
- Editor.
- Public invitation.
- Opening experience.
- Mobile layouts.

### Viewports

- 320px, 360px, 375px, 390px, 430px.
- 768px, 1024px, 1366px, 1920px.

### Regression Detection

- Layout.
- Typography.
- Spacing.
- Images.
- Video placement.
- Animations.
- Responsive behavior.

### Test Stability

- Disable animations.
- Deterministic data.
- Mask dynamic content.
- Fixed viewports.
- Wait for fonts/images.

## Common Mistakes

- Flaky tests.
- Random test data.
- Not disabling animations.
- Missing wait conditions.

## Validation Checklist

- [ ] All screens tested.
- [ ] All viewports tested.
- [ ] Animations disabled.
- [ ] Deterministic data.
- [ ] Stable tests.

## Related Files

- `src/lib/visual-qa.ts`
- `docs/VISUAL-REGRESSION-TESTING.md`