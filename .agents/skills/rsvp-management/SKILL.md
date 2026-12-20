---
name: rsvp-management
description: Validate and improve RSVP management for invitation owners in Digital Invitation Studio.
---

# RSVP Management

## Purpose

Use this skill to verify that invitation owners can view and manage RSVP responses
correctly and securely.

## When to use

- Changing RSVP submission or display logic.
- Before a production release.
- When a bug is reported about RSVP data.

## RSVP features

| Feature | Status |
|---------|--------|
| Attendance summary | Implemented |
| Guest responses | Implemented |
| Guest names | Implemented |
| Response timestamps | Implemented where available |
| Search | Implemented |
| Filtering | Implemented |
| Empty state | Implemented |
| Export | Not implemented |

## Project rules

- Owners can only access responses associated with their own invitations.
- Do not expose guest information publicly.
- Do not fabricate response totals.
- Test actual database behavior.
- RSVP data must be validated on submission.

## Validation checklist

- [ ] Attendance summary correct.
- [ ] Guest responses displayed.
- [ ] Guest names shown.
- [ ] Timestamps available where supported.
- [ ] Search works.
- [ ] Filtering works.
- [ ] Empty state shown when no responses.
- [ ] Owner-only access enforced.
- [ ] No guest data exposed publicly.
