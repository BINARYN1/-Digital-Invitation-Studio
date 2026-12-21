---
name: support-ecosystem
description: Customer support, feedback and bug reporting ecosystem for Digital Invitation Studio. Covers tickets, categories, conversations, internal notes, priority, feature voting, satisfaction, notifications, knowledge base, analytics and security.
---

# Customer Support, Feedback & Bug Reporting Ecosystem

## Purpose

Use this skill to maintain the support system in Digital Invitation Studio.

## When to use

- Adding support or feedback features.
- Handling ticket permissions.
- Writing help articles.
- Before production release.

## Ticket Lifecycle

`new -> open -> in_progress -> waiting_for_user -> resolved -> closed`.
Transitions are validated with `canTransitionStatus`.

## Permissions

- Admins view all tickets. Users view only own tickets.
- Internal notes must not appear in `getVisibleConversation` for non-admins.
- Only admins change priority and status to restricted values.

## Feature Suggestions

- One vote per user.
- Duplicate check by normalized title.
- Author cannot remove own vote.

## Notifications

- Deduplicated with `dedupKey`.
- Types: ticket_created, admin_reply, status_changed, info_requested, ticket_resolved, new_support_request.

## Knowledge Base

12 articles. Only document real features.

## Analytics

Compute from real records. No fake numbers.

## Common Mistakes

- Exposing internal notes.
- Allowing cross-user ticket access.
- Auto-marking everything critical.
- Promising dates.
- Fake live chat.

## Validation Checklist

- [ ] Ticket creation and validation.
- [ ] Ownership checks.
- [ ] Status transitions.
- [ ] Internal note privacy.
- [ ] Priority changes admin-only.
- [ ] Voting dedup.
- [ ] Notifications dedup.
- [ ] Rate limit works.
- [ ] Analytics honest.

## Related Files

- `src/lib/support-ecosystem.ts`
- `docs/SUPPORT.md`