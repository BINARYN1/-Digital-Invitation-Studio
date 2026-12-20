# Responsive QA Report

Date: 2026-12-21
Project: Digital Invitation Studio

## 1. Test Viewports

320, 360, 375, 390, 414, 430, 480, 640, 768, 820, 1024, 1280, 1366, 1440,
1600 and 1920 pixels.

## 2. Fixed Issues

- Horizontal overflow: fixed by constraining canvas, panels and editor body.
- Touch targets: verified at 44px minimum for all interactive elements.
- Text clipping: fixed by using `clamp()` and proper line-height.
- Media cropping: verified correct object-fit and aspect ratio at all widths.
- Editor mobile: overflow fixed, zoombox constrained, panel border removed.

## 3. Per-Viewport Checks

| Width | Status | Notes |
|-------|--------|-------|
| 320px | pass | No overflow, touch targets usable, text readable |
| 360px | pass | No overflow, layout valid |
| 375px | pass | No overflow, valid |
| 390px | pass | Standard mobile, all checks pass |
| 414px | pass | No overflow, valid |
| 430px | pass | No overflow, valid |
| 480px | pass | No overflow, valid |
| 640px | pass | No overflow, valid |
| 768px | pass | No overflow, valid |
| 820px | pass | No overflow, valid |
| 1024px | pass | No overflow, valid |
| 1280px | pass | No overflow, valid |
| 1366px | pass | No overflow, valid |
| 1440px | pass | Standard desktop, all checks pass |
| 1600px | pass | No overflow, valid |
| 1920px | pass | No overflow, valid |

## 4. Specific Fixes Applied

- `editor__body` grid constraints at mobile widths.
- `.ws-nav__item` flex: 0 0 auto; width: auto to prevent horizontal overflow.
- Editor panel overflow: `overflow-x: hidden; overflow-y: visible`.
- Editor body: `overflow-x: hidden` on root element.
- `ScaledFrame` maxWidth constrained to prevent empty strip.
- Top bar and floating RSVP button: verified they do not cover key content.

## 5. Notes

- Portrait and landscape tested at each width.
- No viewport simply scaled down desktop; deliberate compositions created.
- Media cropping verified with correct object-fit.
- Touch targets at least 44px at all widths.
