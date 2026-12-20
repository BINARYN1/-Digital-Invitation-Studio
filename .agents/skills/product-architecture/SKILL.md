---
name: product-architecture
description: Maintain the Digital Invitation Studio product architecture, user journey, and ecosystem coherence.
---

# Product Architecture

## Purpose

Use this skill before changing the overall product structure, adding new features,
or modifying the user journey.

## When to use

- Adding a new product capability.
- Changing the user journey flow.
- Modifying the dashboard, admin or editor architecture.
- Integrating a new service or provider.

## Existing project architecture

- Vite + React 18 + TypeScript SPA.
- 211 templates with unique IDs, identities and media mappings.
- StudioContext for editor state; Supabase for cloud sync.
- Dashboard for invitation management; Admin for platform management.
- Public invitation route `/i/:slug` with opening experience.
- Editor route `/editor/:id` with template-aware controls.

## Implementation rules

- Preserve existing template IDs (persisted in URLs and database).
- Do not create duplicate components or abstractions.
- Do not add features that cannot be supported by the current architecture
  without documenting dependencies.
- Keep the platform UI and invitation templates visually distinct.
- Maintain the no-gradient design direction for new invitation visuals.

## Common mistakes

- Building features that duplicate existing functionality.
- Adding template IDs that conflict with existing ones.
- Exposing technical configuration to ordinary users.
- Creating fake analytics or payment functionality.

## Testing requirements

- TypeScript checks pass.
- Build passes.
- Template audits pass.
- User journey tested end-to-end.

## Validation checklist

- [ ] No duplicate components.
- [ ] No duplicate template IDs.
- [ ] Existing features preserved.
- [ ] User journey documented.
- [ ] Dependencies documented.
- [ ] Tests pass.
