---
name: responsive-quality-assurance
description: Apply viewport testing, mobile behavior and interaction testing rules.
---

# Responsive Quality Assurance

## Purpose

Use this skill to ensure the application works correctly at all required
viewport widths and provides appropriate mobile behavior.

## When to Use

- Testing any visual change.
- Verifying mobile layout after template or design updates.
- Debugging viewport-specific issues.
- Before a production release.
- When a responsive issue is reported.

## Required Viewport Widths

- 320px (extra-small phones)
- 360px (small phones)
- 375px (iPhone SE, smaller phones)
- 390px (iPhone 14, primary mobile target)
- 430px (iPhone 14 Pro Max, large phones)
- 768px (iPad portrait, tablets)
- 1024px (iPad landscape, small laptops)
- 1366px (laptop, standard non-Mac)
- 1920px (large monitor, wide desktop)

## Mobile Behavior Rules

- Portrait composition only (no landscape on mobile).
- No horizontal scroll at any viewport.
- Single column layout on 390px and below.
- Tap targets ≥ 44×44px.
- Text readable without zoom at 390px.
- Line height ≥ 1.4 for body text.
- Max 45 characters per line on 390px.
- Video width ≤ 480px on mobile.
- Video plays on tap, not autoplay.
- 3D skipped on mobile (2D fallback).
- Reduced motion respected on mobile.
- Save-data mode: poster only, no video.

## Interaction Testing

| Interaction | Test at | Expected |
|-------------|---------|----------|
| Tap target | 390px | ≥ 44×44px |
| Skip button | 390px | Immediate, no 800ms delay |
| Form submit | 390px | Works, validation clear |
| Gallery swipe | 390px | Horizontal swipe works |
| Navigation | 390px | Works, no broken links |
| Modal close | 390px | Esc key + X button |
| RSVP field | 390px | Tap focus, keyboard works |

## Desktop Behavior (1366px and 1920px)

- Full layout with multiple columns where appropriate.
- Hero image at native resolution.
- 3D scenes render with proper textures.
- No horizontal overflow.
- Animation performance ≥ 60fps.
- All interactive elements accessible.

## Animation Testing

- [ ] Animation completes without error.
- [ ] Skip button works (800ms desktop, immediate mobile).
- [ ] Content visible without waiting.
- [ ] Reduced-motion fallback works.
- [ ] No layout shift after animation.
- [ ] Screenshot matches design at tested viewports.

## Quality Checklist

For every template/viewport:

- [ ] No horizontal scroll.
- [ ] Layout appropriate for viewport.
- [ ] Text readable without zoom.
- [ ] Tap targets ≥ 44×44px.
- [ ] Video correct crop/behavior.
- [ ] 3D or 2D fallback correct.
- [ ] Reduced motion respected.
- [ ] Save-data respected.
- [ ] Skip button works.
- [ ] Animation completes without error.
- [ ] Content visible without waiting.
- [ ] Screenshot matches design.
- [ ] No broken elements.

## Test Tools

- Chrome DevTools device toolbar.
- `window.matchMedia()` for breakpoint detection.
- Manual testing at physical devices when possible.
- Lighthouse for performance metrics.
- Chrome Accessibility inspector.

## Related Skills

- `product-ux-engineering`: User journey and UX consistency.
- `mobile-visual-engineering`: Mobile composition.
- `advanced-typography`: Test typography at viewports.
- `production-product-qa`: Final verification gate.
