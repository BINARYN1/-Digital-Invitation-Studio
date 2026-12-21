---
name: creative-platform-qa
description: Creative platform QA for Digital Invitation Studio. Covers complete user journey testing and verification.
---

# Creative Platform QA

## Purpose

Use this skill to understand and maintain creative platform QA for Digital Invitation Studio. Covers complete user journey testing and verification.

## When to use

- Testing user journeys.
- Verifying functionality.
- Before production release.
- Debugging issues.

## User Journey Tests

### Complete Flow

1. Open homepage.
2. Browse templates.
3. Select a template.
4. Preview it.
5. Customize information.
6. Upload supported media.
7. Save the invitation.
8. Reopen the editor.
9. Publish where supported.
10. Open the public invitation.
11. Test media and animations.
12. Submit RSVP where configured.
13. Share the public URL.

### Verification

- Typecheck: 0 errors.
- Build: success.
- Unit tests: pass.
- Integration tests: pass.
- E2E tests: pass.
- Responsive QA: all viewports.

### Results Reporting

- Actual results only.
- No skipped tests claimed as passed.
- Document failures.
- Document limitations.

## Common Mistakes

- Claiming unverified functionality.
- Skipping tests.
- Hiding errors.
- Fake results.

## Validation Checklist

- [ ] Homepage loads.
- [ ] Templates browse.
- [ ] Template select works.
- [ ] Preview works.
- [ ] Customization works.
- [ ] Media upload works.
- [ ] Save works.
- [ ] Reopen works.
- [ ] Publish works.
- [ ] Public invitation works.
- [ ] Media works.
- [ ] RSVP works.
- [ ] Share works.

## Related Files

- `tests/product-audits.test.ts`
- `src/lib/visual-qa.ts`
- `docs/`