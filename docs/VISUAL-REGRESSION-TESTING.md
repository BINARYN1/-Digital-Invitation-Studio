# Design Quality & Visual Regression Testing

Date: 2026-12-21
Project: Digital Invitation Studio

## 1. Audit

### Important Screens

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

### Template Rendering States

- Default state (no user data).
- With user content.
- With images.
- With video.
- With 3D experience.
- Mobile vs desktop.

## 2. Screenshot Testing

### Repeatable Screenshots

For each screen × viewport combination:
- Disable animations.
- Wait for network idle.
- Wait for fonts and images.
- Capture full page screenshot.
- Mask dynamic content.

## 3. Viewports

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

## 4. Regression Detection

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

## 5. Test Stability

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

## 6. Implementation

### Files

- `src/lib/visual-qa.ts` — Visual QA system.

### API

```typescript
// Viewports
VIEWPORTS: Viewport[]

// Screens
SCREENS: ScreenConfig[]

// Regression checks
REGRESSION_CHECKS: RegressionCheck[]

// Create test config
createVisualTestConfig(screen: ScreenType, viewport: Viewport): VisualTestConfig

// Get animation disable CSS
getAnimationDisableCSS(): string

// Get screenshot path
getScreenshotPath(screen: ScreenType, viewport: Viewport): string

// Get baseline path
getBaselinePath(screen: ScreenType, viewport: Viewport): string

// Get diff path
getDiffPath(screen: ScreenType, viewport: Viewport): string

// Get visual test documentation
getVisualTestDocumentation(): string
```

## 7. Important Notes

- **Do not skip animation disabling.** Required for stable screenshots.
- **Do not use random test data.** Use deterministic values.
- **Do not claim visual tests pass** unless verified.
- **Do not ignore flaky tests.** Fix root cause.

## 8. Release Checklist

- [ ] Visual QA module implemented.
- [ ] All screens defined.
- [ ] All viewports defined.
- [ ] Regression checks defined.
- [ ] Test stability configured.
- [ ] Documentation complete.
- [ ] All test cases pass.