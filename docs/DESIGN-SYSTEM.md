# Design System

Date: 2026-12-21
Project: Digital Invitation Studio

## 1. Design responsibility split

The platform UI and the invitation templates have different jobs.

### Platform UI

- Clean, readable, predictable and accessible.
- Uses one spacing scale, one radius scale and one button language.
- Avoids decorative gradients and heavy blur.
- Prioritises task completion: create, edit, publish, share, RSVP.

### Invitation templates

- Expressive, artistic and template-specific.
- May use photos, film, frames, seals, arches, botanicals, curtains and
  typography.
- Must not all share the same composition.
- Must remain readable on mobile.

## 2. Colour tokens

Use tokens, not random hex values, for platform UI:

- `--paper`: main background.
- `--ink`: primary text.
- `--muted`: secondary text.
- `--accent`: gold or template accent.
- `--line`: hairline borders.
- `--surface`: cards and panels.
- `--danger`: destructive actions.

Template colours come from palette tokens in `src/lib/templates/styles.ts`.
New invitation CSS should use flat colour and translucent scrims only.

## 3. Typography

- Platform UI: sans-serif, clear labels, uppercase only for short labels.
- Invitation titles: serif or template-specific font.
- Keep line lengths readable.
- Do not clip names on mobile.
- Use `clamp()` for fluid headings where appropriate.

## 4. Spacing

Use a 4px base scale:

- 4, 8, 12, 16, 24, 32, 48, 64.

Do not use arbitrary spacing for core platform layouts.

## 5. Radius

- Small controls: 8px.
- Cards and panels: 12-16px.
- Pills and circular buttons: 999px.

## 6. Motion

- Motion supports the design; it does not decorate every element.
- Use GSAP presets from `src/lib/motion.ts`.
- Respect `prefers-reduced-motion`.
- Clean up timelines and ScrollTriggers.
- Avoid animating layout properties when transform or opacity is enough.

## 7. Accessibility

- Keyboard navigation for all interactive elements.
- Visible focus states.
- Sufficient contrast for buttons and text.
- Reduced-motion fallback for openings.
- Video poster fallback.
- Meaningful alt text where practical.

## 8. Responsive rules

- Test 320-1920px.
- No horizontal overflow.
- Mobile compositions are deliberate.
- Touch targets at least 44px.
- Do not shrink desktop layouts without review.
