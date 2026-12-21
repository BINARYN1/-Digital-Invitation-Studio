# Advanced Workflow Automation & Event Lifecycle Engine

Date: 2026-12-21
Project: Digital Invitation Studio

## 1. Architecture

- Engine: `src/lib/workflow-automation.ts` (pure logic).
- Rules belong to an invitation and an owner.
- Execution is idempotent with keys: `ruleId:trigger:subjectId`.

## 2. Event Lifecycle

`deriveEventStage` uses real data: content exists, published, event date, RSVP deadline, completed, archived.
It never marks an event complete because a user did not open it.

## 3. Triggers

invitation_created, invitation_published, guest_added, guest_link_generated, rsvp_received, rsvp_updated, rsvp_deadline_approaching, event_date_approaching, event_date_reached, guestbook_contribution_submitted, event_completed.

## 4. Conditions

rsvp_pending, rsvp_confirmed, rsvp_declined, event_date_approaching, guest_not_responded, invitation_published, contribution_requires_moderation, owner_notifications_enabled, days_before_event.
All conditions use AND logic. Max 10 conditions per rule.

## 5. Actions

notify_owner, notify_admin, display_in_app_notification, create_reminder, prepare_message.
No arbitrary code execution.

## 6. Execution Mechanism (honest)

The current hosting is a static SPA. There is no persistent worker.
- `executeRule` runs in-process when the app calls it.
- Scheduled execution (cron, reminders, post-event) needs an external worker or Edge Function that imports this logic.
- No browser timer is used for guarantees.

## 7. Retry Policy

`nextRetryDelay(attempt)`: 1s, 2s, 4s, ... capped at 60s. Max 5 attempts by default.
`retryFailedExecution` re-runs failed records and marks idempotency.

## 8. Time Zones

`zonedTimeToUtc(date, time, timeZone)` converts event local time to UTC using `Intl`.
DST is handled by `Intl`. Invalid zones rejected by `isValidTimeZone`.

## 9. RSVP Reminders

`getEligibleReminderGuests` only returns pending guests under the per-guest limit.
Disabled unless the owner enables it.

## 10. Post-event

`createPostEventSettings` starts with no enabled actions.
`runPostEventActions` returns enabled actions only after `eventCompleted` is true. It prepares content, does not send.

## 11. Templates

RSVP Follow-up, Event Preparation, Guestbook Collection, Post-event Memories.
`instantiateTemplate` creates rules in disabled state.

## 12. Database (recommended)

- `automation_rules` (id, invitation_id, owner_id, name, trigger, conditions jsonb, actions jsonb, enabled)
- `automation_executions` (id, rule_id, status, idempotency_key UNIQUE, attempts, error, started_at, finished_at)
- `automation_retries` (execution_id, attempt, next_at)
Indexes on rule_id and idempotency_key. RLS by owner.

## 13. Security

- Ownership check: `validateRuleOwnership`.
- Action allow-list.
- Daily execution cap: 100 per rule.
- Idempotency prevents duplicate execution.
- No secrets in rule data.

## 14. Required Manual Configuration

- External scheduler/worker calling `executeRule` with a service key.
- Email provider for external sends.
- Database tables and RLS.

## 15. Known Limitations

- No UI dashboard yet.
- No DB migration.
- No external scheduler is connected.
- No email sending.
- Only existing product tests were run; no automation-specific test suite.

## 16. Files

- `src/lib/workflow-automation.ts`
- `docs/WORKFLOW-AUTOMATION.md`
- `.agents/skills/workflow-automation/SKILL.md`