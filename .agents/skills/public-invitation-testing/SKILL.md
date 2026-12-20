---
name: public-invitation-testing
description: Test the complete public invitation visitor journey end to end.
---

# Public Invitation Testing

## Purpose

Use this skill to verify the full visitor experience from URL to RSVP.

## When to use

- Before a production release.
- After changing invitation rendering or opening experience.
- After changing RSVP, music, map or gallery features.
- When a bug is reported in the public invitation.

## Project rules

- The opening video belongs to the opening composition.
- Ambient video pauses offscreen.
- Scrub video follows scroll.
- Reduced motion uses poster fallback.
- RSVP must be validated and associated with the correct invitation.
- Invalid invitation IDs must show a useful error.

## Test steps

1. Open a valid published invitation URL.
2. Verify the opening scene appears.
3. Let the opening animation complete.
4. Verify main invitation content is readable.
5. Check images and videos load.
6. Verify venue information and map link.
7. Test RSVP submission.
8. Test music controls.
9. Check mobile layout at 390px.
10. Reload the page and verify it still works.
11. Open an invalid invitation ID and verify a useful error.

## Common mistakes

- Testing only the desktop view.
- Not checking reduced motion.
- Not testing RSVP error states.
- Not testing invalid invitation IDs.
- Not verifying that ambient video pauses offscreen.

## Validation checklist

- [ ] Page loads correctly.
- [ ] Opening scene appears.
- [ ] Animation completes.
- [ ] Content is readable.
- [ ] Images and videos load.
- [ ] Venue and map work.
- [ ] RSVP works.
- [ ] Music controls work.
- [ ] Mobile layout works.
- [ ] Reload does not break.
- [ ] Invalid ID shows useful error.
