---
name: accessibility
description: Audit and improve web accessibility following WCAG 2.2 guidelines for Digital Invitation Studio.
---

# Accessibility & Inclusive Design

## Purpose

Use this skill to audit and improve the accessibility of Digital Invitation Studio.
Follow WCAG 2.2 guidelines. Ensure navigation, controls, forms, visual design,
motion, media, dialogs, and mobile usability are accessible to all users.

## When to use

- Improving accessibility features.
- Before a production release.
- When an accessibility bug is reported.
- When adding new interactive components.

## Navigation

### Logical Keyboard Navigation

- **Tab order**: Follows visual order.
- **Skip links**: Skip to main content.
- **Focus management**: Focus moves to new content on route change.
- **No keyboard traps**: Users can always Tab out.
- **Arrow keys**: For galleries, carousels, tabs.
- **Escape**: Closes dialogs, panels, dropdowns.

### Focus Visibility

- **Focus outline**: Visible on all interactive elements.
- **Contrast**: 3:1 minimum against background.
- **Outline offset**: 2px for clarity.
- **No `outline: none`**: Without alternative.
- **`:focus-visible`**: Show outline only for keyboard.

## Controls

### Accessible Labels

- **Icon buttons**: `aria-label` or visually hidden text.
- **Form controls**: Associated `<label>` or `aria-label`.
- **Links**: Descriptive text, not "click here".
- **Buttons**: Clear action text or aria-label.
- **Toggle buttons**: `aria-pressed` state.

### Semantic Elements

- **Native elements**: Use `<button>`, `<a>`, `<input>`, `<select>`.
- **ARIA roles**: Only when native elements insufficient.
- **Landmarks**: `<header>`, `<nav>`, `<main>`, `<footer>`.
- **Headings**: Proper hierarchy (H1-H6).
- **Lists**: `<ul>`, `<ol>` for list items.

## Forms

### Clear Instructions

- **Labels**: Visible, associated with input.
- **Required fields**: Marked with `*` and `aria-required`.
- **Help text**: `aria-describedby` for additional info.
- **Input types**: Appropriate `type` attribute.
- **Autocomplete**: `autocomplete` attribute for common fields.

### Validation Errors

- **Error message**: Clear, specific, actionable.
- **Association**: `aria-describedby` to error message.
- **Invalid state**: `aria-invalid="true"`.
- **Error summary**: At top of form on submit.
- **Inline errors**: Below field, in red with icon.
- **No color alone**: Error indicated by icon + text.

## Visual Design

### Contrast

| Text Size | AA minimum | AAA enhanced |
|-----------|------------|--------------|
| Normal text (< 18px / < 14px bold) | 4.5:1 | 7:1 |
| Large text (≥ 18px / ≥ 14px bold) | 3:1 | 4.5:1 |
| UI components & graphics | 3:1 | 3:1 |

- **Button contrast**: 13.91:1 (verified).
- **Text contrast**: Check all text/background pairs.
- **Focus contrast**: 3:1 minimum.

### Text Size

- **Minimum**: 16px for body text.
- **Scalable**: Relative units (rem/em).
- **200% zoom**: Content usable at 200% zoom.
- **No fixed px**: For text (except icons).

### Focus Visibility

- **Outline**: 2px solid, high contrast.
- **Outline offset**: 2px.
- **`:focus-visible`**: Only for keyboard.
- **No focus loss**: When opening dialogs.

### Readability

- **Line height**: 1.5 minimum for body text.
- **Line length**: 45-75 characters.
- **Font weight**: Not too light (minimum 400).
- **Spacing**: Adequate paragraph spacing.
- **Alignment**: Left-aligned for LTR text.

### Color Dependence

- **Don't rely on color alone**: Use icons, text, patterns.
- **Error states**: Red + icon + text.
- **Success states**: Green + icon + text.
- **Links**: Underline or icon, not just color.
- **Charts**: Patterns or labels, not just color.

## Motion

### Respect Reduced Motion

- **`prefers-reduced-motion`**: Check media query.
- **No auto-playing motion**: Without user control.
- **Pause/stop controls**: For animations > 5s.
- **Static alternative**: For reduced motion users.
- **No flashing**: No content flashes > 3 times/sec.

### Save-Data Aware

- **`prefers-reduced-motion`**: Also check save-data.
- **Skip heavy effects**: For save-data users.
- **Simple fallback**: Static version.

## Media

### Suitable Alternatives

- **Images**: Descriptive `alt` text.
- **Decorative images**: `alt=""` + `role="presentation"`.
- **Complex images**: `aria-describedby` to long description.
- **Videos**: Captions and audio descriptions.
- **Audio**: Transcripts.
- **Icons**: `aria-hidden="true"` + text label.

## Dialogs

### Accessible Focus Management

- **Focus trap**: Focus stays within dialog.
- **Focus on open**: Move focus to dialog.
- **Focus on close**: Return to trigger.
- **Escape key**: Closes dialog.
- **Backdrop click**: Closes dialog (optional).
- **Scroll lock**: Prevent body scroll.

### Keyboard Operation

- **Tab**: Navigate within dialog.
- **Shift+Tab**: Navigate backward.
- **Escape**: Close dialog.
- **Enter/Space**: Activate buttons.
- **Arrow keys**: For tabs within dialog.

## Mobile

### Touch Target Sizes

- **Minimum**: 44×44px (WCAG 2.2).
- **Spacing**: 8px between targets.
- **No overlap**: Targets don't overlap.
- **Large enough**: For fingers, not just mouse.

### Usability

- **No horizontal scroll**: Content fits viewport.
- **Pinch to zoom**: Not disabled.
- **Readable text**: Minimum 16px.
- **Tap targets**: Large enough.
- **Gestures**: Alternatives for complex gestures.

## Testing

### Automated Checks

- **Lighthouse**: Run accessibility audit.
- **axe-core**: Run automated checks.
- **TypeScript**: No a11y-related type errors.

### Manual Testing

- [ ] **Keyboard navigation**: Tab through entire page.
- [ ] **Screen reader**: Test with VoiceOver/NVDA.
- [ ] **Zoom**: Content usable at 200%.
- [ ] **High contrast**: Test with high contrast mode.
- [ ] **Reduced motion**: Test with reduced motion.
- [ ] **Focus order**: Logical and follows visual order.
- [ ] **Target size**: Interactive elements ≥ 44×44px.

### Important Rules

- **Do not disable accessibility rules** to pass tests.
- **Fix the source**, don't suppress warnings.
- **Test with real assistive technology**.
- **Automated tools detect only subset** of barriers.

## Project-Specific Checks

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

## Related Skills

- `responsive-quality-assurance`: Mobile testing.
- `production-product-qa`: Final verification gate.
- `advanced-invitation-editor`: Editor UX.
- `production-release-engineering`: Build and release.
