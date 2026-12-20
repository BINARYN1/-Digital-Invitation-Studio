---
name: production-product-qa
description: Complete production quality assurance for Digital Invitation Studio as a full product ecosystem.
---

# Production Product QA

## Purpose

Use this skill as a final quality gate before releasing Digital Invitation Studio
as a complete product ecosystem.

## When to use

- Before every production release.
- As a final verification gate.

## Final acceptance criteria

- [ ] Clear and complete user journey.
- [ ] Polished homepage.
- [ ] Functional template discovery.
- [ ] Accurate template details.
- [ ] Working template-aware editor.
- [ ] Reliable data persistence.
- [ ] Useful user dashboard.
- [ ] Protected admin environment.
- [ ] Maintainable template management.
- [ ] Safe media management.
- [ ] Scalable localization.
- [ ] Proper public sharing.
- [ ] Functional RSVP management.
- [ ] Secure backend architecture.
- [ ] Realistic payment readiness.
- [ ] Responsive layouts.
- [ ] Good performance.
- [ ] Meaningful automated tests.
- [ ] Complete documentation.
- [ ] Useful agent skills.
- [ ] Confirmed GitHub synchronization or documented blocker.

## Validation steps

1. Run `npm run typecheck` and confirm 0 errors.
2. Run `npm run build` and confirm success.
3. Run all audit scripts.
4. Run `bun test tests/product-audits.test.ts`.
5. Verify all 14 user journey stages.
6. Check responsive at all required widths.
7. Verify admin routes protected.
8. Verify no secrets committed.
9. Verify git push succeeded.

## Common mistakes

- Marking incomplete features as completed.
- Claiming tests passed without running them.
- Claiming push succeeded without checking exit code.
- Not updating documentation.
- Leaving unrelated changes staged.

## Final gate

Do not release unless every item above is checked.
