---
name: visual-regression-testing
description: Design quality and visual regression testing for Digital Invitation Studio. Covers screenshot testing, viewports, regression detection, test stability, and documentation.
---

# Design Quality & Visual Regression Testing

## Purpose

Use this skill to verify and improve the visual quality assurance system for Digital Invitation Studio. Covers screenshot testing, viewports, regression detection, test stability, and documentation.

## When to use

- Improving visual quality.
- Before a production release.
- When a visual bug is reported.
- When reviewing responsive design.
- When testing template rendering.

## Important Screens

| Screen | Path | Description |
|--------|------|-------------|
| homepage | / | Landing page |
| template-gallery | /shablonlar | Template gallery |
| editor | /muharrir | Invitation editor |
| public-invitation | /i/test-invitation | Public invitation view |
| opening-experience | /i/test-invitation | Opening animation |
| template-detail | /shablonlar/test-template | Template details |
| dashboard | /boshqaruv | User dashboard |
| login | /kirish | Login page |
| settings | /sozlamalar | Settings page |
| not-found | /not-found-test | 404 page |

## Viewports

| Name | Width | Height | Device |
|------|-------|--------|--------|
| mobile-xs | 320 | 568 | Small phone |
| mobile-sm | 360 | 640 | Phone (360) |
| mobile-md | 375 | 812 | iPhone SE |
| mobile-lg | 390 | 844 | iPhone 14 |
| mobile-xl | 430 | 932 | iPhone 14 Pro Max |
| tablet | 768 | 1024 | iPad |
| desktop-sm | 1024 | 768 | Small desktop |
| desktop-md | 1366 | 768 | Laptop |
| desktop-lg | 1920 | 1080 | Desktop |

## Regression Detection

### Categories

| Category | Checks |
|----------|--------|
| Layout | No horizontal overflow, header visible |
| Typography | Font sizes in range, readable line height |
| Spacing | Consistent gutter, padding |
| Images | Images not broken |
| Video placement | Video in correct container |
| Animations | Animations disabled in screenshots |
| Responsive | Mobile layout stacks vertically |

## Test Stability

### Flaky Test Prevention

- Disable all animations before screenshot.
- Wait for network idle before screenshot.
- Use deterministic test data (no random values).
- Mask dynamic content (timestamps, random IDs).
- Use fixed viewport sizes.
- Wait for fonts to load.
- Wait for images to load.
- Use consistent locale and timezone.
- Disable smooth scrolling.
- Set fixed device pixel ratio.

### Stability Config

| Setting | Value |
|---------|-------|
| Retry count | 3 |
| Retry delay | 1000ms |
| Timeout | 30000ms |
| Pixel diff threshold | 0.1% |

## Documentation

### Running Tests

```bash
# Run all visual tests
npm run test:visual

# Run specific screen
npm run test:visual -- --screen=homepage

# Run specific viewport
npm run test:visual -- --viewport=mobile-sm

# Update baselines
npm run test:visual -- --update
```

### Test Structure

- Screenshots: `screenshots/{screen}/{viewport}.png`
- Baselines: `baselines/{screen}/{viewport}.png`
- Diffs: `diffs/{screen}/{viewport}.png`

## Implementation Files

- `src/lib/visual-qa.ts` — Visual QA system.

## Related Skills

- `responsive-quality-assurance`: Responsive design testing.
- `production-product-qa`: Visual QA verification gate.
- `production-release-engineering`: Visual QA deployment.

## Important Notes

- **Do not skip animation disabling.** Required for stable screenshots.
- **Do not use random test data.** Use deterministic values.
- **Do not claim visual tests pass** unless verified.
- **Do not ignore flaky tests.** Fix root cause.

## Release Checklist

- [ ] Visual QA module implemented.
- [ ] All screens defined.
- [ ] All viewports defined.
- [ ] Regression checks defined.
- [ ] Test stability configured.
- [ ] Documentation complete.
- [ ] All test cases pass.