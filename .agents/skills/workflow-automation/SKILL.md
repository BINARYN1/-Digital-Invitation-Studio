---
name: workflow-automation
description: Advanced workflow automation and event lifecycle engine for Digital Invitation Studio. Covers lifecycle stages, automation rules, triggers, conditions, actions, idempotency, retries, time zones, RSVP reminders, post-event actions, templates and admin summary.
---

# Workflow Automation & Event Lifecycle Engine

## Purpose

Use this skill to maintain automation in Digital Invitation Studio.

## When to use

- Adding triggers, conditions, or actions.
- Debugging execution history or retries.
- Working on reminders or scheduling.
- Before production release.

## Key Rules

- Every trigger must come from a real app event.
- No arbitrary code execution. Only the 5 allowed actions.
- Rules are created disabled.
- Prevent duplicate executions with idempotency keys.
- Never auto-send external messages without a configured provider and owner action.
- Never auto-remind guests who already responded.
- Use event time zone; store UTC.
- Do not claim background jobs run if no worker exists.

## Lifecycle

planning -> invitation_preparation -> invitation_published -> guest_invitation_period -> rsvp_collection -> final_preparation -> event_day -> post_event -> archived.

## Retry

Exponential backoff up to 60s, max 5 attempts.

## Common Mistakes

- Browser timers claimed as reliable scheduling.
- Duplicate notification on retry.
- Reminding confirmed guests.
- Enabling external sends on template select.

## Validation Checklist

- [ ] Rule validation passes.
- [ ] Conditions are AND logic.
- [ ] Idempotency blocks repeats.
- [ ] Retry backoff is bounded.
- [ ] Time zone conversion correct.
- [ ] Reminder eligibility filters responded guests.
- [ ] Templates start disabled.
- [ ] Ownership checks enforced.

## Related Files

- `src/lib/workflow-automation.ts`
- `docs/WORKFLOW-AUTOMATION.md`