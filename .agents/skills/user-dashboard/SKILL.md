---
name: user-dashboard
description: Validate and improve the Digital Invitation Studio user dashboard for invitation management.
---

# User Dashboard

## Purpose

Use this skill to verify that the dashboard allows users to manage their
invitations correctly and access only their own data.

## When to use

- Improving dashboard features or layout.
- Before a production release.
- When a bug is reported about dashboard behavior.

## Existing dashboard features

| Feature | Status |
|---------|--------|
| My invitations | Implemented |
| Drafts | Implemented |
| Published invitations | Implemented |
| Recently edited | Implemented |
| Invitation status | Implemented |
| Quick actions (edit, preview, publish) | Implemented |

## Validation checklist

- [ ] Users see only their own invitations.
- [ ] Drafts are distinguish from published.
- [ ] Status labels are correct.
- [ ] Quick actions work (edit, preview, publish).
- [ ] Search and filter function.
- [ ] No cross-user data exposure.

## Project rules

- Dashboard must use real data, not simulated.
- Ownership checks enforced; UI restrictions alone are insufficient.
- Dangerous actions (delete, archive) require confirmation.
- If authentication is not configured, clearly document the required setup.

## Common mistakes

- Exposing invitations belonging to other users.
- Not confirming dangerous actions.
- Using only UI restrictions for security.
- Showing simulated data as real.
