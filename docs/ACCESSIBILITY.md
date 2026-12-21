# Accessibility & Inclusive Design

Date: 2026-12-21
Project: Digital Invitation Studio

## 1. Navigation

### Logical Keyboard Navigation
- Tab order follows visual order.
- Skip links to main content.
- Focus management on route change.
- No keyboard traps.
- Arrow keys for galleries and carousels.
- Escape closes dialogs and panels.

### Focus Visibility
- Visible focus outline on all interactive elements.
- 3:1 contrast minimum against background.
- 2px outline offset.
- `:focus-visible` for keyboard only.
- No focus loss when opening dialogs.

## 2. Controls

### Accessible Labels
- Icon buttons have `aria-label`.
- Form controls have associated labels.
- Links have descriptive text.
- Toggle buttons have `aria-pressed`.

### Semantic Elements
- Native elements preferred (`<button>`, `<a>`, `<input>`).
- ARIA roles only when native insufficient.
- Landmarks: `<header>`, `<nav>`, `<main>`, `<footer>`.
- Proper heading hierarchy (H1-H6).

## 3. Forms

### Clear Instructions
- Visible labels associated with inputs.
- Required fields marked with `*` and `aria-required`.
- Help text via `aria-describedby`.
- Appropriate input types.
- Autocomplete attributes.

### Validation Errors
- Clear, specific, actionable messages.
- `aria-describedby` to error message.
- `aria-invalid="true"` on invalid fields.
- Error summary at top of form.
- Inline errors below field with icon.
- Color + icon + text (not color alone).

## 4. Visual Design

### Contrast

| Text Size | AA minimum | AAA enhanced |
|-----------|------------|--------------|
| Normal text | 4.5:1 | 7:1 |
| Large text | 3:1 | 4.5:1 |
| UI components | 3:1 | 3:1 |

- Button contrast: 13.91:1 (verified).
- Focus contrast: 3:1 minimum.

### Text Size
- Minimum 16px for body text.
- Scalable units (rem/em).
- Usable at 200% zoom.
- No fixed px for text.

### Readability
- Line height: 1.5 minimum.
- Line length: 45-75 characters.
- Font weight: minimum 400.
- Adequate paragraph spacing.
- Left-aligned text.

### Color Dependence
- Never rely on color alone.
- Use icons, text, patterns.
- Error: red + icon + text.
- Success: green + icon + text.
- Links: underline or icon.

## 5. Motion

### Respect Reduced Motion
- Check `prefers-reduced-motion`.
- No auto-playing motion without control.
- Pause/stop for animations > 5s.
- Static alternative for reduced motion.
- No flashing > 3 times/sec.

### Save-Data Aware
- Check save-data preference.
- Skip heavy effects.
- Simple fallback.

## 6. Media

### Suitable Alternatives
- Images: descriptive `alt` text.
- Decorative: `alt=""` + `role="presentation"`.
- Complex: `aria-describedby` to long description.
- Videos: captions and audio descriptions.
- Audio: transcripts.
- Icons: `aria-hidden="true"` + text label.

## 7. Dialogs

### Accessible Focus Management
- Focus trap within dialog.
- Focus on open: move to dialog.
- Focus on close: return to trigger.
- Escape closes dialog.
- Scroll lock prevents body scroll.

### Keyboard Operation
- Tab: navigate within dialog.
- Shift+Tab: navigate backward.
- Escape: close.
- Enter/Space: activate buttons.
- Arrow keys: for tabs within dialog.

## 8. Mobile

### Touch Target Sizes
- Minimum: 44×44px (WCAG 2.2).
- Spacing: 8px between targets.
- No overlap.
- Large enough for fingers.

### Usability
- No horizontal scroll.
- Pinch to zoom not disabled.
- Readable text (minimum 16px).
- Tap targets large enough.
- Gesture alternatives.

## 9. Testing

### Automated Checks
- Lighthouse accessibility audit.
- axe-core automated checks.
- TypeScript type checking.

### Manual Testing
- [ ] Keyboard navigation: Tab through entire page.
- [ ] Screen reader: Test with VoiceOver/NVDA.
- [ ] Zoom: Content usable at 200%.
- [ ] High contrast: Test with high contrast mode.
- [ ] Reduced motion: Test with reduced motion.
- [ ] Focus order: Logical and follows visual order.
- [ ] Target size: Interactive elements ≥ 44×44px.

### Important Rules
- Do not disable accessibility rules to pass tests.
- Fix the source, don't suppress warnings.
- Test with real assistive technology.
- Automated tools detect only subset of barriers.

## 10. Project-Specific Checks

### Invitation Public Page
- [ ] Skip link to main content.
- [ ] Focus management on route change.
- [ ] Gallery keyboard navigation.
- [ ] Music player keyboard accessible.
- [ ] RSVP form accessible.
- [ ] Map link accessible.
- [ ] Reduced motion respected.

### Editor
- [ ] Keyboard navigation through panels.
- [ ] Form labels present.
- [ ] Error messages accessible.
- [ ] Focus management on save.
- [ ] Touch targets on mobile.

### Admin Dashboard
- [ ] Table navigation accessible.
- [ ] Form validation accessible.
- [ ] Confirmation dialogs accessible.
- [ ] Error messages accessible.

## 11. Related Skills

- `responsive-quality-assurance`: Mobile testing.
- `production-product-qa`: Final verification gate.
- `advanced-invitation-editor`: Editor UX.
- `production-release-engineering`: Build and release.
- `animation-interaction-library`: Motion accessibility.
