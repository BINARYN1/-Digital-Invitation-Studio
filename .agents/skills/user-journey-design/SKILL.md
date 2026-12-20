---
name: user-journey-design
description: Design and verify the Digital Invitation Studio user journey from visit to published invitation.
---

# User Journey Design

## Purpose

Use this skill to design, verify and document the user journey across all major
routes and stages.

## When to use

- Adding a new feature or route.
- Redesigning the user journey.
- Before a production release.
- When a user experience bug is reported.

## Existing user journey stages

1. Visit platform (homepage).
2. Discover templates.
3. Explore template detail.
4. Select template.
5. Start creating in editor.
6. Enter event information.
7. Customize design.
8. Preview invitation.
9. Save project.
10. Publish invitation.
11. Share URL.
12. Guests open invitation.
13. Guest interaction (RSVP, music, map, gallery).
14. Owner manages results (dashboard).

## Verification steps

1. Map each stage to its route.
2. Identify the component responsible for each stage.
3. Check all interactive elements work.
4. Verify data persistence across stages.
5. Test error states (invalid routes, missing data).
6. Document any missing or partial stages.

## Project rules

- Use existing routes; do not invent new URL patterns without review.
- Preserve template IDs (persisted in database and URLs).
- Do not break the editor-template-selection flow.
- Keep the platform UI and invitation templates visually distinct.
- Maintain no-gradient design direction for new visuals.

## Validation checklist

- [ ] All 14 stages have a mapped route.
- [ ] Each stage has responsible component.
- [ ] Interactive elements work at each stage.
- [ ] Data persists across editor save/publish.
- [ ] Error states handled.
- [ ] User journey documented.
