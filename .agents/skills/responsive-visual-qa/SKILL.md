---
name: responsive-visual-qa
description: Perform responsive visual quality assurance across all viewport sizes for Digital Invitation Studio.
---

# Responsive Visual QA

## Purpose

Use this skill before any release to verify the product works at all supported
viewport widths.

## When to use

- After changing any layout or CSS.
- Before a production release.
- When adding a new template family or composition.
- When fixing overflow issues.

## Project rules

- Test at 320, 360, 375, 390, 414, 430, 480, 640, 768, 820, 1024, 1280,
  1366, 1440, 1600 and 1920 pixels.
- No horizontal overflow is allowed at any width.
- Mobile layouts must be intentional, not shrunken desktop.
- Touch targets should be at least 44px.
- Text must not clip or overlap media.
- The editor must remain usable on tablet and phone widths.

## Validation steps

1. Start the preview server: `npm run build && npm run preview`.
2. Open each major route at each viewport width.
3. Check `document.documentElement.scrollWidth - innerWidth` equals 0.
4. Capture screenshots at 390px and 1440px minimum.
5. Verify text readability, media cropping and button placement.
6. Test portrait and landscape orientations.

## Common mistakes

- Using viewport units without accounting for mobile browser chrome.
- Letting long Uzbek words overflow buttons.
- Hiding overflow instead of fixing layout.
- Assuming desktop screenshots prove mobile quality.

## Validation checklist

- [ ] No horizontal overflow at required widths.
- [ ] No clipped text.
- [ ] No broken media.
- [ ] Touch targets are usable.
- [ ] Editor works at 390px.
- [ ] Reduced motion still looks correct.
