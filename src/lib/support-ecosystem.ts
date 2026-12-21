/**
 * Customer Support, Feedback & Bug Reporting Ecosystem for Digital Invitation Studio.
 *
 * Provides:
 * - Support request categories.
 * - Bug report workflow.
 * - Ticket management and lifecycle.
 * - Support conversations.
 * - Internal notes (admin only).
 * - Priority and escalation.
 * - Feature requests and voting.
 * - Satisfaction feedback.
 * - Notifications (dedup).
 * - Knowledge base.
 * - Support analytics.
 * - Security helpers (ownership, validation, rate limits).
 */

// ---------- Categories ----------

export type SupportCategory =
  | 'technical_issue'
  | 'invitation_editor'
  | 'template_problem'
  | 'image_video'
  | 'account_auth'
  | 'payment_subscription'
  | 'publishing'
  | 'rsvp'
  | 'feature_request'
  | 'general_question'
  | 'other';

export const SUPPORT_CATEGORIES: { id: SupportCategory; label: Record<string, string> }[] = [
  { id: 'technical_issue', label: { uz: 'Texnik muammo', en: 'Technical issue', ru: 'Техническая проблема' } },
  { id: 'invitation_editor', label: { uz: 'Taklifnoma muharriri', en: 'Invitation editor', ru: 'Редактор приглашения' } },
  { id: 'template_problem', label: { uz: 'Shablon muammosi', en: 'Template problem', ru: 'Проблема шаблона' } },
  { id: 'image_video', label: { uz: 'Rasm yoki video', en: 'Image or video', ru: 'Изображение или видео' } },
  { id: 'account_auth', label: { uz: 'Hisob va kirish', en: 'Account and authentication', ru: 'Аккаунт и авторизация' } },
  { id: 'payment_subscription', label: { uz: "To'lov va obuna", en: 'Payment and subscription', ru: 'Оплата и подписка' } },
  { id: 'publishing', label: { uz: 'Nashr qilish', en: 'Publishing', ru: 'Публикация' } },
  { id: 'rsvp', label: { uz: 'RSVP', en: 'RSVP', ru: 'RSVP' } },
  { id: 'feature_request', label: { uz: "Yangi g'oya", en: 'Feature request', ru: 'Запрос функции' } },
  { id: 'general_question', label: { uz: 'Umumiy savol', en: 'General question', ru: 'Общий вопрос' } },
  { id: 'other', label: { uz: 'Boshqa', en: 'Other', ru: 'Другое' } },
];

export function getCategoryLabel(category: SupportCategory, language: string): string {
  const entry = SUPPORT_CATEGORIES.find((c) => c.id === category);
  return entry?.label[language] || entry?.label.en || category;
}

// ---------- Tickets ----------

export type TicketStatus = 'new' | 'open' | 'in_progress' | 'waiting_for_user' | 'resolved' | 'closed';
export type TicketPriority = 'low' | 'normal' | 'high' | 'critical';

export const TICKET_STATUSES: Record<TicketStatus, Record<string, string>> = {
  new: { uz: 'Yangi', en: 'New', ru: 'Новый' },
  open: { uz: 'Ochiq', en: 'Open', ru: 'Открыт' },
  in_progress: { uz: 'Jarayonda', en: 'In progress', ru: 'В работе' },
  waiting_for_user: { uz: 'Foydalanuvchi javobi kutilmoqda', en: 'Waiting for user', ru: 'Ожидает ответа' },
  resolved: { uz: 'Hal qilindi', en: 'Resolved', ru: 'Решено' },
  closed: { uz: 'Yopildi', en: 'Closed', ru: 'Закрыт' },
};

export interface SupportTicket {
  id: string;
  ownerId: string;
  category: SupportCategory;
  subject: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  assignedAdminId: string | null;
  invitationRef: string | null;
  createdAt: string;
  updatedAt: string;
}

export function createSupportTicket(
  ownerId: string,
  category: SupportCategory,
  subject: string,
  description: string,
): SupportTicket {
  const now = new Date().toISOString();
  return {
    id: `TKT-${Date.now().toString(36).toUpperCase()}`,
    ownerId,
    category,
    subject,
    description,
    status: 'new',
    priority: 'normal',
    assignedAdminId: null,
    invitationRef: null,
    createdAt: now,
    updatedAt: now,
  };
}

export const VALID_STATUS_TRANSITIONS: Record<TicketStatus, TicketStatus[]> = {
  new: ['open', 'in_progress', 'closed'],
  open: ['in_progress', 'waiting_for_user', 'resolved', 'closed'],
  in_progress: ['waiting_for_user', 'resolved', 'open'],
  waiting_for_user: ['in_progress', 'resolved', 'closed'],
  resolved: ['closed', 'open'],
  closed: ['open'],
};

export function canTransitionStatus(from: TicketStatus, to: TicketStatus): boolean {
  return VALID_STATUS_TRANSITIONS[from].includes(to);
}

export function transitionTicketStatus(ticket: SupportTicket, to: TicketStatus): SupportTicket {
  if (!canTransitionStatus(ticket.status, to)) {
    throw new Error(`Invalid status transition: ${ticket.status} -> ${to}`);
  }
  return { ...ticket, status: to, updatedAt: new Date().toISOString() };
}

// ---------- Ownership & Authorization ----------

export function canViewTicket(ticket: SupportTicket, userId: string, isAdmin: boolean): boolean {
  if (isAdmin) return true;
  return ticket.ownerId === userId;
}

export function canEditTicket(ticket: SupportTicket, userId: string, isAdmin: boolean): boolean {
  if (isAdmin) return true;
  return ticket.ownerId === userId && (ticket.status === 'open' || ticket.status === 'waiting_for_user');
}

// ---------- Conversations & Internal Notes ----------

export type MessageAuthor = 'user' | 'admin';

export interface TicketMessage {
  id: string;
  ticketId: string;
  authorId: string;
  authorType: MessageAuthor;
  body: string;
  attachments: string[];
  isInternalNote: boolean;
  createdAt: string;
  readByOwner: boolean;
}

export function createTicketMessage(
  ticketId: string,
  authorId: string,
  authorType: MessageAuthor,
  body: string,
  isInternalNote: boolean = false,
): TicketMessage {
  return {
    id: `MSG-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    ticketId,
    authorId,
    authorType,
    body,
    attachments: [],
    isInternalNote,
    createdAt: new Date().toISOString(),
    readByOwner: authorType === 'user',
  };
}

/** Filter conversation for the owner. Internal notes must never appear. */
export function getVisibleConversation(messages: TicketMessage[], isAdmin: boolean): TicketMessage[] {
  return messages.filter((m) => (isAdmin ? true : !m.isInternalNote));
}

// ---------- Validation ----------

export interface TicketValidationResult {
  valid: boolean;
  errors: string[];
}

export function validateTicketInput(input: { subject: string; description: string }): TicketValidationResult {
  const errors: string[] = [];
  if (!input.subject || input.subject.trim().length < 3) errors.push('Subject must be at least 3 characters');
  if (input.subject && input.subject.length > 150) errors.push('Subject is too long');
  if (!input.description || input.description.trim().length < 10) errors.push('Description must be at least 10 characters');
  if (input.description && input.description.length > 5000) errors.push('Description is too long');
  return { valid: errors.length === 0, errors };
}

export function validateBugReport(input: {
  title: string;
  description: string;
  expected: string;
  actual: string;
}): TicketValidationResult {
  const errors: string[] = [];
  if (!input.title || input.title.trim().length < 3) errors.push('Title must be at least 3 characters');
  if (!input.description || input.description.trim().length < 10) errors.push('Description must be at least 10 characters');
  if (!input.expected || input.expected.trim().length < 3) errors.push('Expected behavior is required');
  if (!input.actual || input.actual.trim().length < 3) errors.push('Actual behavior is required');
  return { valid: errors.length === 0, errors };
}

// ---------- Priority & Escalation ----------

export function escalatePriority(ticket: SupportTicket, isAdmin: boolean): TicketPriority {
  if (!isAdmin) return ticket.priority;
  // Auto-escalation only for critical indicators
  const text = `${ticket.subject} ${ticket.description}`.toLowerCase();
  if (text.includes('data loss') || text.includes('security') || text.includes('payment failed')) return 'critical';
  if (text.includes('cannot publish') || text.includes('all invitations broken')) return 'high';
  return ticket.priority;
}

export function changePriority(ticket: SupportTicket, priority: TicketPriority, isAdmin: boolean): SupportTicket {
  if (!isAdmin) throw new Error('Only administrators can change priority');
  return { ...ticket, priority, updatedAt: new Date().toISOString() };
}

// ---------- Feature Requests ----------

export type SuggestionStatus = 'under_review' | 'planned' | 'in_development' | 'completed' | 'not_planned';

export const SUGGESTION_STATUSES: Record<SuggestionStatus, Record<string, string>> = {
  under_review: { uz: "Ko'rib chiqilmoqda", en: 'Under review', ru: 'На рассмотрении' },
  planned: { uz: 'Rejalashtirilgan', en: 'Planned', ru: 'Запланировано' },
  in_development: { uz: 'Ishlab chiqilmoqda', en: 'In development', ru: 'В разработке' },
  completed: { uz: 'Bajarildi', en: 'Completed', ru: 'Выполнено' },
  not_planned: { uz: "Rejalashtirilmagan", en: 'Not planned', ru: 'Не запланировано' },
};

export interface FeatureSuggestion {
  id: string;
  authorId: string;
  title: string;
  problem: string;
  status: SuggestionStatus;
  votes: string[]; // user IDs
  createdAt: string;
}

export function createFeatureSuggestion(authorId: string, title: string, problem: string): FeatureSuggestion {
  return {
    id: `FTR-${Date.now().toString(36).toUpperCase()}`,
    authorId,
    title,
    problem,
    status: 'under_review',
    votes: [authorId],
    createdAt: new Date().toISOString(),
  };
}

export function voteSuggestion(suggestion: FeatureSuggestion, userId: string): FeatureSuggestion {
  if (suggestion.votes.includes(userId)) return suggestion; // no double vote
  return { ...suggestion, votes: [...suggestion.votes, userId] };
}

export function unvoteSuggestion(suggestion: FeatureSuggestion, userId: string): FeatureSuggestion {
  if (suggestion.authorId === userId) return suggestion; // author cannot remove vote
  return { ...suggestion, votes: suggestion.votes.filter((v) => v !== userId) };
}

/** Simple duplicate check by normalized title. */
export function isDuplicateSuggestion(existing: FeatureSuggestion[], title: string): FeatureSuggestion | null {
  const norm = title.trim().toLowerCase().replace(/\s+/g, ' ');
  return existing.find((s) => s.title.trim().toLowerCase().replace(/\s+/g, ' ') === norm) || null;
}

// ---------- Satisfaction ----------

export interface SatisfactionFeedback {
  id: string;
  ticketId: string;
  userId: string;
  rating: 1 | 2 | 3 | 4 | 5;
  comment: string;
  resolved: boolean;
  createdAt: string;
}

export function createSatisfactionFeedback(
  ticketId: string,
  userId: string,
  rating: 1 | 2 | 3 | 4 | 5,
  resolved: boolean,
  comment: string = '',
): SatisfactionFeedback {
  return {
    id: `SAT-${Date.now()}`,
    ticketId,
    userId,
    rating,
    comment,
    resolved,
    createdAt: new Date().toISOString(),
  };
}

// ---------- Notifications ----------

export type SupportNotificationType =
  | 'ticket_created'
  | 'admin_reply'
  | 'status_changed'
  | 'info_requested'
  | 'ticket_resolved'
  | 'new_support_request';

export interface SupportNotification {
  id: string;
  type: SupportNotificationType;
  recipientId: string;
  ticketId: string;
  dedupKey: string;
  createdAt: string;
}

export function createSupportNotification(
  type: SupportNotificationType,
  recipientId: string,
  ticketId: string,
): SupportNotification {
  return {
    id: `NTF-${Date.now()}`,
    type,
    recipientId,
    ticketId,
    dedupKey: `${type}:${ticketId}:${recipientId}`,
    createdAt: new Date().toISOString(),
  };
}

/** Returns true if notification should be sent (not already sent for this dedup key in the set). */
export function shouldSendNotification(sentKeys: Set<string>, notification: SupportNotification): boolean {
  if (sentKeys.has(notification.dedupKey)) return false;
  sentKeys.add(notification.dedupKey);
  return true;
}

// ---------- Rate Limiting ----------

export function checkRateLimit(history: string[], limit: number, windowMs: number): boolean {
  const cutoff = Date.now() - windowMs;
  const recent = history.filter((t) => new Date(t).getTime() > cutoff);
  return recent.length < limit;
}

// ---------- Knowledge Base ----------

export interface KnowledgeArticle {
  id: string;
  category: string;
  title: Record<string, string>;
  body: Record<string, string>;
}

export const KNOWLEDGE_BASE: KnowledgeArticle[] = [
  {
    id: 'getting-started',
    category: 'basics',
    title: { uz: 'Boshlash', en: 'Getting started', ru: 'Начало работы' },
    body: { uz: 'Hisob yarating va birinchi taklifnomangizni yarating.', en: 'Create an account and start your first invitation.', ru: 'Создайте аккаунт и начните первое приглашение.' },
  },
  {
    id: 'create-invitation',
    category: 'basics',
    title: { uz: 'Taklifnoma yaratish', en: 'Creating an invitation', ru: 'Создание приглашения' },
    body: { uz: 'Muharrirda taklifnoma nomi, sana va joyni kiriting.', en: 'In the editor, enter the invitation title, date and venue.', ru: 'В редакторе введите название, дату и место.' },
  },
  {
    id: 'choose-template',
    category: 'design',
    title: { uz: 'Shablon tanlash', en: 'Choosing a template', ru: 'Выбор шаблона' },
    body: { uz: 'Galereyadan shablon tanlang. Tanlov mavjud kontentni saqlaydi.', en: 'Pick a template from the gallery. Switching keeps your content.', ru: 'Выберите шаблон из галереи. Переключение сохраняет контент.' },
  },
  {
    id: 'edit-typography',
    category: 'design',
    title: { uz: 'Matn va tipografiya', en: 'Editing text and typography', ru: 'Редактирование текста' },
    body: { uz: 'Shrift, o\'lcham va satr balandligini muharrirda sozlang.', en: 'Adjust font, size and line height in the editor.', ru: 'Настройте шрифт, размер и межстрочный интервал.' },
  },
  {
    id: 'upload-photos',
    category: 'media',
    title: { uz: 'Rasm yuklash', en: 'Uploading photos', ru: 'Загрузка фото' },
    body: { uz: 'JPEG, PNG, WebP yoki GIF yuklang. Maksimal hajm 10MB.', en: 'Upload JPEG, PNG, WebP or GIF. Max size 10MB.', ru: 'Загрузите JPEG, PNG, WebP или GIF. Максимум 10MB.' },
  },
  {
    id: 'add-videos',
    category: 'media',
    title: { uz: 'Video qo\'shish', en: 'Adding videos', ru: 'Добавление видео' },
    body: { uz: 'MP4 yoki WebM yuklang. Maksimal hajm 50MB.', en: 'Upload MP4 or WebM. Max size 50MB.', ru: 'Загрузите MP4 или WebM. Максимум 50MB.' },
  },
  {
    id: 'set-music',
    category: 'media',
    title: { uz: 'Musiqa qo\'shish', en: 'Setting music', ru: 'Добавление музыки' },
    body: { uz: 'Taklifnomaga musiqa qo\'shish uchun muharrirdan foydalaning.', en: 'Use the editor to add music to your invitation.', ru: 'Добавьте музыку в приглашение через редактор.' },
  },
  {
    id: 'add-location',
    category: 'event',
    title: { uz: 'Joylashuv qo\'shish', en: 'Adding event location', ru: 'Добавление места' },
    body: { uz: 'Manzil va xaritani tadbir sozlamalarida kiriting.', en: 'Enter the address and map in event settings.', ru: 'Укажите адрес и карту в настройках события.' },
  },
  {
    id: 'publish-invitation',
    category: 'publishing',
    title: { uz: 'Taklifnomani nashr qilish', en: 'Publishing an invitation', ru: 'Публикация приглашения' },
    body: { uz: 'Nashr qilish tugmasi taklifnomani ommaviy havola orqali ochadi.', en: 'The publish button makes the invitation available via a public link.', ru: 'Кнопка публикации открывает приглашение по публичной ссылке.' },
  },
  {
    id: 'share-invitations',
    category: 'publishing',
    title: { uz: 'Taklifnomani ulashish', en: 'Sharing invitations', ru: 'Отправка приглашений' },
    body: { uz: 'Havolani nusxalab mehmonlarga yuboring.', en: 'Copy the link and send it to guests.', ru: 'Скопируйте ссылку и отправьте гостям.' },
  },
  {
    id: 'manage-rsvp',
    category: 'guests',
    title: { uz: 'RSVP boshqarish', en: 'Managing RSVP', ru: 'Управление RSVP' },
    body: { uz: 'Mehmonlar javoblarini RSVP bo\'limida ko\'ring.', en: 'View guest responses in the RSVP section.', ru: 'Просматривайте ответы гостей в разделе RSVP.' },
  },
  {
    id: 'troubleshooting',
    category: 'support',
    title: { uz: 'Umumiy muammolar', en: 'Troubleshooting', ru: 'Решение проблем' },
    body: { uz: 'Agar muammo bo\'lsa, qo\'llab-quvvatlash so\'rovini yarating.', en: 'If something fails, create a support ticket.', ru: 'Если что-то не работает, создайте обращение.' },
  },
];

export function searchKnowledgeBase(query: string, language: string): KnowledgeArticle[] {
  const q = query.trim().toLowerCase();
  if (!q) return KNOWLEDGE_BASE;
  return KNOWLEDGE_BASE.filter((a) => {
    const title = (a.title[language] || a.title.en || '').toLowerCase();
    const body = (a.body[language] || a.body.en || '').toLowerCase();
    return title.includes(q) || body.includes(q);
  });
}

// ---------- Analytics ----------

export interface SupportAnalytics {
  totalTickets: number;
  openTickets: number;
  resolvedTickets: number;
  byCategory: Record<string, number>;
  averageResponseTimeMs: number | null;
  averageResolutionTimeMs: number | null;
  averageSatisfaction: number | null;
}

export function calculateSupportAnalytics(
  tickets: SupportTicket[],
  messages: TicketMessage[],
  feedback: SatisfactionFeedback[],
): SupportAnalytics {
  const byCategory: Record<string, number> = {};
  for (const t of tickets) byCategory[t.category] = (byCategory[t.category] || 0) + 1;

  const openTickets = tickets.filter((t) => t.status !== 'resolved' && t.status !== 'closed').length;
  const resolvedTickets = tickets.filter((t) => t.status === 'resolved' || t.status === 'closed').length;

  // Average response time: first admin message after ticket creation
  const responseTimes: number[] = [];
  for (const t of tickets) {
    const firstAdmin = messages
      .filter((m) => m.ticketId === t.id && m.authorType === 'admin')
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())[0];
    if (firstAdmin) {
      responseTimes.push(new Date(firstAdmin.createdAt).getTime() - new Date(t.createdAt).getTime());
    }
  }
  const avgResponse = responseTimes.length > 0 ? responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length : null;

  // Average resolution time: resolved tickets updatedAt - createdAt
  const resolutionTimes = tickets
    .filter((t) => t.status === 'resolved' || t.status === 'closed')
    .map((t) => new Date(t.updatedAt).getTime() - new Date(t.createdAt).getTime());
  const avgResolution = resolutionTimes.length > 0 ? resolutionTimes.reduce((a, b) => a + b, 0) / resolutionTimes.length : null;

  const avgSatisfaction = feedback.length > 0 ? feedback.reduce((a, f) => a + f.rating, 0) / feedback.length : null;

  return {
    totalTickets: tickets.length,
    openTickets,
    resolvedTickets,
    byCategory,
    averageResponseTimeMs: avgResponse,
    averageResolutionTimeMs: avgResolution,
    averageSatisfaction: avgSatisfaction,
  };
}

// ---------- Consistency checks (for tests) ----------

export function assertOwnershipIsolation(ticket: SupportTicket, userId: string): boolean {
  return canViewTicket(ticket, userId, false);
}

// ---------- Documentation ----------

export function getSupportEcosystemDocumentation(): string {
  return `
# Customer Support, Feedback & Bug Reporting Ecosystem

## Architecture

- Engine module: src/lib/support-ecosystem.ts.
- Database/RLS integration: see docs/SUPPORT.md section 14.
- Multilingual labels: uz, en, ru.

## Ticket Lifecycle

new -> open -> in_progress -> waiting_for_user -> resolved -> closed.
Allowed transitions enforced by VALID_STATUS_TRANSITIONS.

## Admin Permissions

- Admins can view all tickets, change status, prioritize, assign, add internal notes.
- Users see only their own tickets and never internal notes.

## Notifications

- Types: ticket_created, admin_reply, status_changed, info_requested, ticket_resolved, new_support_request.
- Deduplicated by dedupKey.

## Knowledge Base

12 articles covering actual product flows.

## Analytics

Computed from real records: totals, by category, average response/resolution time, satisfaction.
`;
}
