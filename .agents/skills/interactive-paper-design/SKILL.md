---
name: interactive-paper-design
description: Apply interactive micro-experiences for envelope, wax seal, paper layer, and floral reveals.
---

# Interactive Paper Design

## Purpose

Use this skill to implement interactive micro-experiences (envelope open, wax seal,
paper layer flip, floral bloom) ensuring intuitive interaction and accessibility.

## When to Use

- Implementing or modifying interactive elements for templates.
- Verifying interaction patterns match the Interactive Micro-Experiences Guide.
- Ensuring touch, mouse, and keyboard all work.
- Checking reduced-motion fallbacks for interactions.
- Debugging interactions that hide content or trap users.

## Core Principles

- Every interaction has a clear purpose.
- Visual feedback is immediate and obvious.
- Accessible path to content exists (skip, reduce motion).
- Touch and mouse both work where applicable.
- Mobile gets simplified interactions.
- No interaction hides critical event information.
- Skip button after 800ms (desktop), immediate (mobile).

## Available Micro-Interactions

### Envelope Opening

- **Description**: Guest opens a sealed envelope to reveal the invitation.
- **Visual Sequence**: envelope closed → flap lifts → wax seal stays → card rises → card settles.
- **Interaction Methods**:
  - Desktop (mouse): Click and drag flap, or tap.
  - Touch: Tap flap, drag upward.
  - Keyboard: Tab to focus, Arrow keys to nudge, Enter to open.
  - Reduced motion: Static envelope, "skip" to content.
- **Visual Feedback**: Flap rotates with cursor/drag. Wax seal remains fixed. Card has slight bounce. Shadow rises with card.
- **Mobile Fallback**: Tap to open (no drag required). 2D flap rotation only. Same duration as 3D counterpart.

### Wax Seal Reveal

- **Description**: Wax seal is visible on envelope; interacting with it reveals invitation.
- **Visual Sequence**: Seal visible → user taps/clicks → seal animation (slight lift, then falls back).
- **Interaction Methods**:
  - Desktop: Click seal, or hover with subtle pulse.
  - Touch: Tap seal.
  - Keyboard: Focus ring on seal, Enter to "press".
  - Reduced motion: Static, skip available.
- **Visual Feedback**: Pulse animation on hover (0.3s, `power2.out`). Slight scale increase on press (1.1x, 0.2s). Seal stays in position.
- **Mobile Fallback**: Tap reveals invitation directly. No ripple/pulse if performance concerned. Respect `prefers-reduced-motion`.

### Paper Layer Flip

- **Description**: Flip a paper layer to reveal content underneath.
- **Visual Sequence**: Layer visible → user drags corner or clicks center → layer rotates to reverse side → content underneath emerges → layers settle.
- **Interaction Methods**:
  - Desktop: Click layer corner, or drag.
  - Touch: Drag corner, or tap center.
  - Keyboard: Tab to layer, Arrow keys to flip, Enter.
  - Reduced motion: Static, skip available.
- **Visual Feedback**: Layer rotates with cursor/drag. Content emerges underneath. Layers settle in new positions.
- **Mobile Fallback**: Tap center to flip. 2D rotation only. Same easing.

### Floral Bloom

- **Description**: Flowers open petals to reveal center content.
- **Visual Sequence**: Tight bud → petals separate, fall outward → center (names/event) emerges → full bloom settled → loose elements drift gently.
- **Interaction Methods**:
  - Desktop: Hover to start, click to speed up.
  - Touch: Tap bud, or drag petals.
  - Keyboard: Focus bud, Enter to bloom.
  - Reduced motion: Static bud, skip to content.
- **Visual Feedback**: Petals move with cursor/drag. Center emerges. Loose elements drift.
- **Mobile Fallback**: Tap to bloom. 2D petal spread. Same duration.

### Editorial Grid Reveal

- **Description**: Grid slides/parts to reveal typographic hierarchy.
- **Visual Sequence**: Full grid overlay → grid sections slide apart → type emerges in hierarchy order → full layout settled.
- **Interaction Methods**:
  - Desktop: Click to advance, or drag.
  - Touch: Swipe to part sections.
  - Keyboard: Arrow keys to section, Enter to reveal.
  - Reduced motion: Static grid, skip available.
- **Visual Feedback**: Grid sections follow pointer. Type emerges in order. Full layout settles.
- **Mobile Fallback**: Swipe to part sections. Vertical stack of type. Same timing.

### Countdown Reveal

- **Description**: Countdown to event date appears gradually.
- **Visual Sequence**: Placeholder → days countdown appears → hours, minutes join sequentially → event date prominent.
- **Interaction Methods**:
  - Any: Automatic, no user interaction needed.
  - Keyboard: Tab past, not intercepted.
- **Mobile**: Full-width countdown. Large numbers. Tap to close if past event.

## Interaction Design Rules

### Always Provide

- [ ] Clear affordance (what is interactive?).
- [ ] Visual feedback on interaction.
- [ ] Skip mechanism (button or swipe).
- [ ] Accessible name/label for interactive elements.
- [ ] Works with keyboard.
- [ ] Works with touch.
- [ ] Respects `prefers-reduced-motion`.

### Never Do

- [ ] Hide event information behind interaction.
- [ ] Require interaction to see names/dates/venue.
- [ ] Create modal that blocks content without exit.
- [ ] Use hover-only interactions without touch alternative.
- [ ] Auto-play video without user gesture.
- [ ] Create interactions that cannot be skipped.
- [ ] Use `cursor: pointer` on non-interactive elements.

### Interaction Priority

1. **Content access**: Names, date, venue always visible.
2. **Skip**: Must be available within 800ms of start.
3. **Progress**: Optional deeper interaction.
4. **Delight**: Extra polish only if rules 1–3 satisfied.

## Skip Behavior

### Skip Triggers

| Trigger | Description |
|---------|-------------|
| `.sequence-skip` | Appears after opening starts (800ms). |
| `.opener__skip` | For 3D openers (envelope, book). |
| `.reveal__skip` | For 2D reveals (curatorial, editorial). |
| Click outside | Dismisses modal/overlay. |
| Escape key | Closes current interaction. |

### Skip Persistence

- Remembered in `localStorage` (key: `invitation-skip-{invitationId}`).
- Survives page reload.
- Can be cleared by clicking "view invitation again".

### Skip Animation

- Immediate; no fade-out of animated elements.
- Content visible instantly after skip.
- Any in-progress timeline is killed, not completed.

## Touch Interaction Guidelines

### Touch Guidelines

- Minimum tap target: 44×44px.
- Touch target can be larger (up to 60×60px) for frequently used.
- Drag distance: minimum 30px to register as drag (not tap).
- Double-tap zoom: allowed on images, disabled on text.
- Press-and-hold: 0.5s delay before action.
- Swipe: 50px minimum horizontal travel.

### Touch Feedback

- Tap: scale 0.95 → 1.0, 150ms.
- Swipe: element follows finger, inertia on release.
- Press: slight scale, ripple (if supported).
- No hover effects on mobile (touch-only).

### Touch Targets by Element

| Element | Minimum | Recommended | Notes |
|---------|---------|-------------|-------|
| Skip button | 44×44px | 48×48px | Bottom-right, always visible. |
| RSVP submit | 44×44px | 48×48px | Full-width on mobile. |
| RSVP input | 44×44px height | 48×48px height | Full-width on mobile. |
| Music play/pause | 44×44px | 48×48px | Bottom-right or inline. |
| Gallery swipe area | Full width | Full width | Horizontal swipe. |
| Close/dismiss | 44×44px | 48×48px | Top-right corner. |
| Navigation arrows | 44×44px | 48×48px | Bottom center. |

## Keyboard Navigation

### Focus Management

- Opening experience elements are focusable.
- Tab order: skip button → content → interactions → skip again.
- Escape key closes current interaction and shows content.
- Focus ring visible (do not remove outline entirely).

### Key Triggers

| Key | Action |
|-----|--------|
| `Escape` | Skip opening, show content. |
| `Enter` | Activate focused button/interaction. |
| `ArrowRight` / `ArrowDown` | Advance to next section/interaction. |
| `ArrowLeft` / `ArrowUp` | Go back to previous section. |
| `Tab` | Move focus forward. |
| `Shift+Tab` | Move focus backward. |

### Focus Ring

```css
:focus-visible {
  outline: 2px solid var(--xp-accent, #d4af37);
  outline-offset: 2px;
}
```

### Do Not

- Remove focus ring entirely (`outline: none`).
- Use `outline: 0` without alternative focus style.
- Trap focus in modal without exit ESC.

## Visual Feedback Patterns

### Immediate Feedback

Interactive elements must respond within 100ms of user action.

| Action | Feedback Type | Duration |
|--------|--------------|----------|
| Click/tap | scale 0.95→1.0, or color change | 150ms max |
| Drag | element follows pointer, slight inertia | natural |
| Hover | subtle lift or color change | 200ms max |
| Press (touch) | slight scale, ripple | 100–200ms |
| Skip | instant content reveal | 0ms |

### Feedback Rules

- Only one feedback type per element at a time.
- Never combine transform + color change on same element simultaneously.
- Duration consistent within template family.
- Easing: `power2.out` or `power3.out` most common.
- No feedback on non-interactive elements.

## Template-Specific Interactions

| Template Family | Primary Interaction | Secondary Interaction | Mobile Fallback |
|-----------------|--------------------|----------------------|-----------------|
| luxury-packaging | envelope open | wax seal | tap to open, 2D |
| uzbek-heritage | cultural motif reveal | envelope | tap, simplified |
| dark-romance | curtain reveal | countdown | swipe, 2D |
| four-seasons | floral bloom | countdown | tap to bloom |
| hand-painted | brush reveal | none | tap, static |
| shapes-editorial | grid reveal | none | swipe sections |
| typography-first | type animate | none | fade-in only |
| wax-stationery | wax seal press | envelope open | tap seal |
| royal-palace | envelope open | crown animation | tap to open |
| pressed-flowers | floral arch | none | tap to bloom |
| other | varies | varies | skip to content |

## Reduced Motion Fallback

### When User Prefers Reduced Motion

All animations must gracefully degrade:

| Animation Type | Reduced Motion Fallback |
|----------------|-----------------------|
| GSAP timeline | Skip to end, show final state only. |
| CSS transitions | Instant to final state, no transition. |
| Page transitions | Instant appear, no fade/slide. |
| Hover effects | No hover, element static. |
| Particle effects | Removed entirely. |
| Parallax movement | Static, no movement. |
| Page flip/3D open | 2D instant transition, or skip. |

### Implementation

```javascript
const reduced = useReducedMotion();

// Example
if (reduced) {
  gsap.to(element, { opacity: 1, duration: 0 }) // instant
} else {
  gsap.to(element, { opacity: 1, duration: 1.2, ease: 'power2.out' })
}
```

### Skip Button for Reduced Motion

- Always show skip button (800ms after open).
- Tap/click skips all remaining animation.
- Content becomes visible immediately.
- Button has `aria-label="Skip opening animation"`.

## Quality Checklist

For every interactive element in every template:

- [ ] Clear affordance (what is interactive?).
- [ ] Visual feedback on interaction (within 100ms).
- [ ] Skip mechanism available (800ms).
- [ ] Works with keyboard (Tab, Enter, Escape).
- [ ] Works with touch (tap, drag).
- [ ] Respects `prefers-reduced-motion`.
- [ ] Does not hide event information.
- [ ] Tap target ≥ 44×44px.
- [ ] Focus ring visible on focus.
- [ ] Immediate feedback (100ms max).
- [ ] Mobile fallback available.
- [ ] Screenshot matches intended design at 390px and 1440px.

## Related Skills

- `gsap-scene-orchestration`: Animation timelines.
- `mobile-visual-engineering`: Mobile touch targets.
- `visual-composition-qa`: Final verification gate.
- `production-product-qa`: Final verification gate.
