# Customer Support, Feedback & Bug Reporting Ecosystem

Date: 2026-12-21
Project: Digital Invitation Studio

## 1. Support Architecture

- Engine: `src/lib/support-ecosystem.ts`.
- Types: tickets, messages, internal notes, feature suggestions, votes, satisfaction feedback, notifications, knowledge base articles.
- Multilingual labels: uz, en, ru.

## 2. Database Schema (recommended)

| Table | Key fields | RLS |
|-------|-----------|-----|
| `support_tickets` | id, owner_id, category, subject, description, status, priority, assigned_admin_id, invitation_ref, created_at, updated_at | owner read/write; admins read/write |
| `ticket_messages` | id, ticket_id, author_id, author_type, body, attachments, is_internal_note, created_at | owner sees non-internal for own tickets; admins all |
| `ticket_attachments` | id, ticket_id, message_id, storage_path, mime_type, size | same as message |
| `feature_suggestions` | id, author_id, title, problem, status, created_at | authenticated read; author write |
| `suggestion_votes` | suggestion_id, user_id, created_at | authenticated |
| `satisfaction_feedback` | id, ticket_id, user_id, rating, comment, resolved, created_at | owner write; admins read |

Indexes: tickets(owner_id), tickets(status), tickets(category), ticket_messages(ticket_id), suggestion_votes(suggestion_id).
Do not expose service-role keys in frontend code.

## 3. Ticket Lifecycle

```
new -> open -> in_progress -> waiting_for_user -> resolved -> closed
closed -> open (reopen)
```

Enforced by `VALID_STATUS_TRANSITIONS`. Invalid transitions throw in `transitionTicketStatus`.

## 4. Administrator Permissions

- View all tickets, search, filter by status/category, sort by creation date.
- Assign tickets, change status, reply, add internal notes, close/reopen.
- Change priority and escalate.
- Internal notes are filtered out by `getVisibleConversation(messages, false)`.

## 5. Notification Configuration

Types: `ticket_created`, `admin_reply`, `status_changed`, `info_requested`, `ticket_resolved`, `new_support_request`.
Deduplicate with `shouldSendNotification(sentKeys, notification)`.
Email notifications are NOT active until an email provider is configured.

## 6. Attachment Storage

- Validate MIME type and size.
- Store privately per ticket.
- Access only through authenticated endpoints.

## 7. Environment Variables

None required for the module. Email sending needs an email provider (not configured).

## 8. Manual Setup Requirements

- Create the database tables and RLS policies.
- Wire the UI support center and admin workspace.
- Connect the notification system.
- Connect an email provider if email alerts are wanted.

## 9. Known Limitations

- No UI components are built yet; this module is the logic layer.
- No database migration was run.
- Email notifications are not active.
- Real-time chat is not implemented.

## 10. Knowledge Base

12 articles in `KNOWLEDGE_BASE`, searchable with `searchKnowledgeBase(query, language)`.
