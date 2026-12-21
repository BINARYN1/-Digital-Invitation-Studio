---
name: product-ux-engineering
description: Apply user journey consistency, interaction requirements and usability testing.
---

# Product UX Engineering

## Purpose

Use this skill to ensure the complete user journey is intuitive, consistent,
and usable without instructions.

## When to Use

- Improving any user-facing feature.
- Adding a new route or page.
- Modifying navigation or flow.
- Before a production release.
- When a user experience bug is reported.

## User Journey Stages

1. Homepage discovery.
2. Template browsing.
3. Category selection.
4. Template preview.
5. Template customization.
6. Invitation editing.
7. Previewing the final result.
8. Saving the invitation.
9. Publishing or sharing.
10. Opening the invitation as a guest.

## UX Consistency Rules

- Every stage has a clear purpose and intuitive navigation.
- Remove confusing transitions, dead-end pages, unnecessary steps.
- Remove duplicated actions.
- Provide clear feedback for every user action.
- Loading states for async operations.
- Empty states for no results.
- Error states with actionable messages.
- Success confirmations.

## Interaction Requirements

- Buttons have understandable labels.
- Inputs have associated labels.
- Keyboard navigation works.
- Focus states are visible.
- Touch targets ≥ 44×44px.
- Skip mechanism for animations.
- Reduced motion support.
- Form validation with clear errors.

## Navigation Rules

- Use existing routes; do not invent new URL patterns without review.
- Preserve template IDs (persisted in URLs and database).
- Do not break editor-template-selection flow.
- Keep platform UI and invitation templates visually distinct.
- Maintain no-gradient design direction (per project rules).

## Usability Testing Checklist

- [ ] First-time visitor can complete journey without instructions.
- [ ] Each stage has clear purpose and navigation.
- [ ] No dead-end pages or confusing transitions.
- [ ] Loading states shown for async operations.
- [ ] Empty states shown for no results.
- [ ] Error states have actionable messages.
- [ ] Success confirmations shown.
- [ ] Touch targets ≥ 44×44px.
- [ ] Keyboard navigation works.
- [ ] Focus states visible.
- [ ] Reduced motion respected.
- [ ] Form validation clear.

## Common Mistakes

- Adding features that duplicate existing functionality.
- Hiding important information behind interactions.
- No loading or empty states.
- Unclear error messages.
- Breaking the editor-template-selection flow.
- Inconsistent button styles across pages.

## Related Skills

- `invitation-content-design`: Event-specific content quality.
- `react-editor-engineering`: Editor architecture.
- `responsive-quality-assurance`: Mobile testing.
- `production-release-engineering`: Build and release.
