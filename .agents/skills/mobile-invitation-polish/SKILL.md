---
name: mobile-invitation-polish
description: Verify and polish mobile layouts (360px, 390px, 430px) for Digital Invitation Studio — hero scrim contrast, header ergonomics, horizontal template rails, wrapped preview toolbars, touch targets and honest Playwright screenshot verification. Use when fixing mobile visual or responsive bugs.
license: MIT
metadata:
  author: taklifnoma-studio
  version: "1.0"
---

# Mobile Invitation Polish

Most wedding guests and template buyers open Digital Invitation Studio on a phone. A layout that only looks right at 1440px is broken.

## When to use

- Fixing any visual issue reported on phones (360px, 390px, 430px).
- Touching `src/styles/mobile-compat.css`, `src/styles/home.css`, `src/styles/marketplace.css`, `src/styles/template-5.css` or `src/styles/template-preview.css`.
- Verifying `TemplateDetail` toolbars, `Templates` horizontal rails, hero copy and card previews.

## Practical mobile rules

1. **Zero horizontal overflow everywhere.**
   - Verify `document.documentElement.scrollWidth <= window.innerWidth` at 360, 390, 430px on `/`, `/shablonlar`, `/shablon/<id>`, and public invitation pages.
2. **Preview toolbar alignment (`.td__stage-bar`).**
   - On `<= 760px`, let `.td__stage-bar` wrap cleanly with `justify-content: space-between; gap: 10px;`.
   - Keep `.td__stage-bar > .seg` horizontally scrollable (`max-width: 100%; overflow-x: auto`) instead of overflowing, and keep `.td__stage-tools` right-aligned (`margin-left: auto`).
3. **Horizontal showcase rails (`.tpl-rail__track`).**
   - Keep cards clean without overlaid corner badges that clip at the viewport edge.
   - Keep `.rail-card__meta` compact (`font-size: 0.66rem; line-height: 1.4;`) so `style · opening` wraps neatly to 2 lines instead of crowding.
4. **Hero contrast on portrait crops.**
   - Mobile crops portrait photos/videos right behind the centered couple/dress. Strengthen the flat scrim behind the headline and action stack so white copy passes comfortable visual contrast even at full brightness.
5. **Touch targets & safe areas.**
   - Keep interactive buttons/controls `>= 36-40px` tall on touch screens.
   - Respect `env(safe-area-inset-left/right/bottom)` in `src/styles/mobile-compat.css`.
   - Preserve the `16px` input font-size rule on iOS narrow screens to prevent auto-zoom.

## Honest verification rule

Never report a mobile pass from CSS reading alone.
- Run a headless Chromium Playwright capture at `390x844` (and `1440x900`).
- Open the saved PNG files and visually inspect header spacing, scrim legibility, toolbar alignment, badge clearance, and card clipping.
- Report exact routes tested, exact viewports captured, and any remaining limitation honestly.
