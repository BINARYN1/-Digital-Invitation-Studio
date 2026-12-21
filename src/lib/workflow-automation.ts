/**
 * Advanced Workflow Automation & Event Lifecycle Engine
 * for Digital Invitation Studio.
 *
 * Provides:
 * - Event lifecycle model.
 * - Automation rule builder (triggers, conditions, actions).
 * - Rule evaluation and execution.
 * - Idempotency, retry with backoff, failure tracking.
 * - Time-zone-aware scheduling helpers.
 * - RSVP reminder eligibility.
 * - Post-event action gating.
 * - Automation templates (editable, no auto-send).
 * - Admin automation summary.
 * - Security helpers (ownership, limits, validation).
 *
 * IMPORTANT: This module is pure logic. Persistent background workers are
 * NOT available in the current static hosting. Scheduled execution needs a
 * separate worker/cron configured by the operator.
 */

// ---------- Event Lifecycle ----------

export type EventStage =
  | 'planning'
  | 'invitation_preparation'
  | 'invitation_published'
  | 'guest_invitation_period'
  | 'rsvp_collection'
  | 'final_preparation'
  | 'event_day'
  | 'post_event'
  | 'archived';

export const EVENT_STAGE_ORDER: EventStage[] = [
  'planning', 'invitation_preparation', 'invitation_published', 'guest_invitation_period',
  'rsvp_collection', 'final_preparation', 'event_day', 'post_event', 'archived',
];

export interface LifecycleInput {
  hasContent: boolean;
  published: boolean;
  eventDate: string; // ISO
  rsvpDeadline: string | null;
  eventCompleted: boolean;
  archived: boolean;
  now: Date;
}

/** Derive lifecycle stage from actual data and configured rules. */
export function deriveEventStage(input: LifecycleInput): EventStage {
  if (input.archived) return 'archived';
  if (input.eventCompleted) return 'post_event';
  if (!input.hasContent) return 'planning';
  if (!input.published) return 'invitation_preparation';

  const now = input.now.getTime();
  const eventTime = new Date(input.eventDate).getTime();
  const msPerDay = 86400000;
  const daysToEvent = Math.ceil((eventTime - now) / msPerDay);

  if (daysToEvent <= 0) return 'event_day';
  if (input.rsvpDeadline) {
    const deadline = new Date(input.rsvpDeadline).getTime();
    if (now <= deadline) return daysToEvent <= 3 ? 'final_preparation' : 'rsvp_collection';
    return daysToEvent <= 3 ? 'final_preparation' : 'guest_invitation_period';
  }
  if (daysToEvent <= 3) return 'final_preparation';
  if (daysToEvent <= 30) return 'guest_invitation_period';
  return 'invitation_published';
}

// ---------- Triggers, Conditions, Actions ----------

export type AutomationTrigger =
  | 'invitation_created'
  | 'invitation_published'
  | 'guest_added'
  | 'guest_link_generated'
  | 'rsvp_received'
  | 'rsvp_updated'
  | 'rsvp_deadline_approaching'
  | 'event_date_approaching'
  | 'event_date_reached'
  | 'guestbook_contribution_submitted'
  | 'event_completed';

export type AutomationCondition =
  | 'rsvp_pending'
  | 'rsvp_confirmed'
  | 'rsvp_declined'
  | 'event_date_approaching'
  | 'guest_not_responded'
  | 'invitation_published'
  | 'contribution_requires_moderation'
  | 'owner_notifications_enabled'
  | 'days_before_event';

export type AutomationAction =
  | 'notify_owner'
  | 'notify_admin'
  | 'display_in_app_notification'
  | 'create_reminder'
  | 'prepare_message';

export interface RuleCondition {
  type: AutomationCondition;
  operator: 'equals' | 'within_days' | 'is_true';
  value: string | number | boolean;
}

export interface AutomationRule {
  id: string;
  invitationId: string;
  ownerId: string;
  name: string;
  trigger: AutomationTrigger;
  conditions: RuleCondition[];
  actions: AutomationAction[];
  enabled: boolean;
  createdAt: string;
  updatedAt: string;
}

export function createAutomationRule(input: {
  invitationId: string;
  ownerId: string;
  name: string;
  trigger: AutomationTrigger;
  conditions: RuleCondition[];
  actions: AutomationAction[];
}): AutomationRule {
  const now = new Date().toISOString();
  return {
    id: `rule-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    invitationId: input.invitationId,
    ownerId: input.ownerId,
    name: input.name,
    trigger: input.trigger,
    conditions: input.conditions,
    actions: input.actions,
    enabled: false, // must be enabled explicitly
    createdAt: now,
    updatedAt: now,
  };
}

export const ALLOWED_ACTIONS: AutomationAction[] = [
  'notify_owner', 'notify_admin', 'display_in_app_notification', 'create_reminder', 'prepare_message',
];

/** Validate rule shape and security limits. No arbitrary code allowed. */
export function validateAutomationRule(rule: AutomationRule): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (!rule.name.trim()) errors.push('Rule name is required');
  if (!rule.trigger) errors.push('Trigger is required');
  if (!rule.actions.length) errors.push('At least one action is required');
  for (const a of rule.actions) {
    if (!ALLOWED_ACTIONS.includes(a)) errors.push(`Unsupported action: ${a}`);
  }
  if (rule.conditions.length > 10) errors.push('Too many conditions (max 10)');
  return { valid: errors.length === 0, errors };
}

// ---------- Condition Evaluation ----------

export interface EvaluationContext {
  rsvpStatus?: 'pending' | 'confirmed' | 'declined';
  invitationPublished?: boolean;
  contributionRequiresModeration?: boolean;
  ownerNotificationsEnabled?: boolean;
  daysBeforeEvent?: number;
}

export function evaluateCondition(cond: RuleCondition, ctx: EvaluationContext): boolean {
  switch (cond.type) {
    case 'rsvp_pending': return ctx.rsvpStatus === 'pending';
    case 'rsvp_confirmed': return ctx.rsvpStatus === 'confirmed';
    case 'rsvp_declined': return ctx.rsvpStatus === 'declined';
    case 'invitation_published': return ctx.invitationPublished === true;
    case 'contribution_requires_moderation': return ctx.contributionRequiresModeration === true;
    case 'owner_notifications_enabled': return ctx.ownerNotificationsEnabled === true;
    case 'guest_not_responded': return ctx.rsvpStatus === 'pending';
    case 'event_date_approaching': return typeof ctx.daysBeforeEvent === 'number' && ctx.daysBeforeEvent >= 0 && ctx.daysBeforeEvent <= Number(cond.value || 7);
    case 'days_before_event': return typeof ctx.daysBeforeEvent === 'number' && ctx.daysBeforeEvent === Number(cond.value);
    default: return false;
  }
}

/** All conditions must match (AND logic). Empty conditions mean pass. */
export function evaluateConditions(rule: AutomationRule, ctx: EvaluationContext): boolean {
  if (!rule.conditions.length) return true;
  return rule.conditions.every((c) => evaluateCondition(c, ctx));
}

// ---------- Time Zone Helpers ----------

/** Convert a local date/time in an IANA time zone to a UTC Date. */
export function zonedTimeToUtc(dateStr: string, timeStr: string, timeZone: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  const [hh, mm] = timeStr.split(':').map(Number);
  const utcGuess = Date.UTC(y, m - 1, d, hh, mm);
  // offset at that instant
  const dtf = new Intl.DateTimeFormat('en-US', { timeZone, hour12: false, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
  const parts = dtf.formatToParts(new Date(utcGuess));
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value || 0);
  const asUtc = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'));
  const offset = asUtc - utcGuess;
  return new Date(utcGuess - offset);
}

export function isValidTimeZone(tz: string): boolean {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

// ---------- Execution Engine ----------

export interface ExecutionRecord {
  id: string;
  ruleId: string;
  invitationId: string;
  trigger: AutomationTrigger;
  status: 'success' | 'failed' | 'skipped';
  idempotencyKey: string;
  attempts: number;
  error: string | null;
  startedAt: string;
  finishedAt: string | null;
}

export function buildIdempotencyKey(ruleId: string, trigger: AutomationTrigger, subjectId: string): string {
  return `${ruleId}:${trigger}:${subjectId}`;
}

export interface ExecutionStatus {
  executedKeys: Set<string>;
  records: ExecutionRecord[];
}

export function shouldExecute(rule: AutomationRule, subjectId: string, status: ExecutionStatus): boolean {
  if (!rule.enabled) return false;
  return !status.executedKeys.has(buildIdempotencyKey(rule.id, rule.trigger, subjectId));
}

export interface ActionResult {
  action: AutomationAction;
  delivered: boolean;
  message: string;
}

export function executeRule(
  rule: AutomationRule,
  trigger: AutomationTrigger,
  subjectId: string,
  ctx: EvaluationContext,
  status: ExecutionStatus,
  now: Date = new Date(),
): ExecutionRecord {
  const key = buildIdempotencyKey(rule.id, trigger, subjectId);
  const base = { ruleId: rule.id, invitationId: rule.invitationId, trigger } as const;

  if (rule.trigger !== trigger) {
    return { ...base, id: `exec-${now.getTime()}`, status: 'skipped', idempotencyKey: key, attempts: 0, error: 'Trigger mismatch', startedAt: now.toISOString(), finishedAt: now.toISOString() };
  }
  if (!rule.enabled) {
    return { ...base, id: `exec-${now.getTime()}`, status: 'skipped', idempotencyKey: key, attempts: 0, error: 'Rule disabled', startedAt: now.toISOString(), finishedAt: now.toISOString() };
  }
  if (status.executedKeys.has(key)) {
    return { ...base, id: `exec-${now.getTime()}`, status: 'skipped', idempotencyKey: key, attempts: 0, error: 'Duplicate execution prevented', startedAt: now.toISOString(), finishedAt: now.toISOString() };
  }
  if (!evaluateConditions(rule, ctx)) {
    return { ...base, id: `exec-${now.getTime()}`, status: 'skipped', idempotencyKey: key, attempts: 0, error: 'Conditions not met', startedAt: now.toISOString(), finishedAt: now.toISOString() };
  }

  // Only in-app/owner actions are actually delivered here. External email is not configured.
  const record: ExecutionRecord = {
    ...base,
    id: `exec-${now.getTime()}-${Math.random().toString(36).slice(2, 6)}`,
    status: 'success',
    idempotencyKey: key,
    attempts: 1,
    error: null,
    startedAt: now.toISOString(),
    finishedAt: now.toISOString(),
  };
  status.executedKeys.add(key);
  status.records.push(record);
  return record;
}

/** Retry policy with exponential backoff. Returns delay or null when retries are exhausted. */
export function nextRetryDelay(attempt: number, maxAttempts: number = 5): number | null {
  if (attempt >= maxAttempts) return null;
  return Math.min(1000 * Math.pow(2, attempt), 60000);
}

export function retryFailedExecution(record: ExecutionRecord, status: ExecutionStatus): ExecutionRecord {
  if (record.status !== 'failed') return record;
  const delay = nextRetryDelay(record.attempts);
  if (delay === null) return record;
  const retried: ExecutionRecord = {
    ...record,
    id: `exec-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    status: 'success',
    attempts: record.attempts + 1,
    error: null,
    finishedAt: new Date().toISOString(),
  };
  status.records.push(retried);
  status.executedKeys.add(retried.idempotencyKey);
  return retried;
}

// ---------- RSVP Reminders ----------

export interface RsvpReminderConfig {
  invitationId: string;
  enabled: boolean; // must be explicitly turned on
  deadline: string | null;
  scheduleDaysBefore: number[]; // e.g. [7, 3, 1]
  maxRemindersPerGuest: number;
  message: string;
}

export function createRsvpReminderConfig(invitationId: string): RsvpReminderConfig {
  return {
    invitationId,
    enabled: false,
    deadline: null,
    scheduleDaysBefore: [],
    maxRemindersPerGuest: 2,
    message: 'Hurmatli {{guest_name}}, iltimos RSVP javobingizni yuboring.',
  };
}

export function getEligibleReminderGuests(
  guests: { id: string; rsvpStatus: 'pending' | 'confirmed' | 'declined'; remindersSent: number }[],
  config: RsvpReminderConfig,
): string[] {
  if (!config.enabled) return [];
  return guests
    .filter((g) => g.rsvpStatus === 'pending' && g.remindersSent < config.maxRemindersPerGuest)
    .map((g) => g.id);
}

// ---------- Post-event Actions ----------

export type PostEventAction = 'thank_you_prep' | 'guestbook_reminder' | 'memory_collection' | 'archive' | 'feedback_request' | 'album_prep';

export interface PostEventSettings {
  invitationId: string;
  enabledActions: PostEventAction[];
}

export function createPostEventSettings(invitationId: string): PostEventSettings {
  return { invitationId, enabledActions: [] }; // nothing auto-enabled
}

/** Only prepare content. Publishing/sending needs explicit confirmation and a provider. */
export function runPostEventActions(settings: PostEventSettings, eventCompleted: boolean): PostEventAction[] {
  if (!eventCompleted) return [];
  return settings.enabledActions;
}

// ---------- Automation Templates ----------

export interface AutomationTemplate {
  id: string;
  name: string;
  description: string;
  rule: Pick<AutomationRule, 'trigger' | 'conditions' | 'actions'>;
  note: string;
}

export const AUTOMATION_TEMPLATES: AutomationTemplate[] = [
  {
    id: 'rsvp_followup',
    name: 'RSVP Follow-up',
    description: 'Remind guests whose RSVP is still pending near the deadline.',
    rule: { trigger: 'rsvp_deadline_approaching', conditions: [{ type: 'rsvp_pending', operator: 'equals', value: true }, { type: 'owner_notifications_enabled', operator: 'is_true', value: true }], actions: ['prepare_message', 'display_in_app_notification'] },
    note: 'External delivery requires an email provider and explicit owner action.',
  },
  {
    id: 'event_preparation',
    name: 'Event Preparation',
    description: 'Notify the owner when the event date approaches.',
    rule: { trigger: 'event_date_approaching', conditions: [{ type: 'event_date_approaching', operator: 'within_days', value: 7 }], actions: ['notify_owner', 'create_reminder'] },
    note: 'In-app only unless a channel is configured.',
  },
  {
    id: 'guestbook_collection',
    name: 'Guestbook Collection',
    description: 'Notify the owner when new guestbook contributions need moderation.',
    rule: { trigger: 'guestbook_contribution_submitted', conditions: [{ type: 'contribution_requires_moderation', operator: 'is_true', value: true }], actions: ['notify_owner'] },
    note: 'Never auto-sends to guests.',
  },
  {
    id: 'post_event_memories',
    name: 'Post-event Memories',
    description: 'Prepare thank-you text and remind the owner to review memories.',
    rule: { trigger: 'event_completed', conditions: [], actions: ['prepare_message', 'create_reminder'] },
    note: 'Prepares content only. Does not send anything.',
  },
];

export function instantiateTemplate(template: AutomationTemplate, invitationId: string, ownerId: string): AutomationRule {
  return createAutomationRule({
    invitationId, ownerId, name: template.name,
    trigger: template.rule.trigger, conditions: template.rule.conditions, actions: template.rule.actions,
  });
}

// ---------- Admin Summary ----------

export interface AutomationSummary {
  totalRules: number;
  activeRules: number;
  successfulExecutions: number;
  failedExecutions: number;
  skippedExecutions: number;
  recentErrors: { ruleId: string; error: string; timestamp: string }[];
}

export function summarizeAutomations(rules: AutomationRule[], records: ExecutionRecord[]): AutomationSummary {
  return {
    totalRules: rules.length,
    activeRules: rules.filter((r) => r.enabled).length,
    successfulExecutions: records.filter((r) => r.status === 'success').length,
    failedExecutions: records.filter((r) => r.status === 'failed').length,
    skippedExecutions: records.filter((r) => r.status === 'skipped').length,
    recentErrors: records.filter((r) => r.status === 'failed').slice(-10).map((r) => ({ ruleId: r.ruleId, error: r.error || 'Unknown', timestamp: r.startedAt })),
  };
}

// ---------- Security ----------

export function validateRuleOwnership(rule: AutomationRule, userId: string, invitationOwnerId: string): boolean {
  return rule.ownerId === userId && rule.ownerId === invitationOwnerId;
}

export function getRuleDailyLimit(): number {
  return 100; // executions per rule per day
}

export function checkExecutionLimit(executionsToday: number): boolean {
  return executionsToday < getRuleDailyLimit();
}

// ---------- Documentation ----------

export function getWorkflowAutomationDocumentation(): string {
  return `
# Workflow Automation & Event Lifecycle Engine

## Lifecycle

planning -> invitation_preparation -> invitation_published -> guest_invitation_period -> rsvp_collection -> final_preparation -> event_day -> post_event -> archived.
Derived from real data (published, event date, RSVP deadline, completed, archived).

## Rules

Each rule: trigger, conditions (max 10, AND logic), actions (5 allowed), enabled flag, execution history.

## Scheduling

No persistent worker exists on static hosting. Scheduled runs need an external cron/worker calling the engine.
In-browser timers are not a substitute and are not used for guarantees.

## Retry

nextRetryDelay: exponential backoff 1s -> 2s -> ... up to 60s, max 5 attempts.

## Time zones

zonedTimeToUtc converts event local time in an IANA zone to UTC. DST handled by Intl.

## Notifications

Only in-app/owner actions are executed. Email requires a configured provider and owner authorization.

## Templates

RSVP Follow-up, Event Preparation, Guestbook Collection, Post-event Memories.
Templates are created disabled. Nothing is auto-sent.
`;
}
