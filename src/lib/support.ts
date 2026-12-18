import type { SupportTicket, SupportReply, SupportData } from './types';
import { token } from './id';

/** Generate a unique ticket ID. */
function newTicketId(): string {
  return `ticket_${token(12)}`;
}

/** Create a new support ticket from user input. */
export function createTicket(
  email?: string,
  category: 'bug' | 'question' | 'feature' | 'other' = 'other',
  subject: string = '',
  message: string = '',
  screenshot?: string
): SupportTicket {
  const now = new Date().toISOString();
  return {
    id: newTicketId(),
    email,
    category,
    subject: subject.trim() || 'No subject',
    message: message.trim() || 'No message',
    screenshot,
    createdAt: now,
    updatedAt: now,
    status: 'open',
    priority: 'medium',
  };
}

/** Add a reply to an existing ticket. */
export function addReply(ticketId: string, author: 'user' | 'admin', message: string): SupportTicket {
  const ticket = TICKETS[ticketId];
  if (!ticket) throw new Error('Ticket not found');

  const reply: SupportReply = {
    id: `reply_${token(8)}`,
    author,
    message: message.trim(),
    createdAt: new Date().toISOString(),
  };

  ticket.replies = ticket.replies ?? [];
  ticket.replies.push(reply);
  ticket.updatedAt = new Date().toISOString();

  // Persist to localStorage
  saveTickets();

  return ticket;
}

/** Update ticket status (admin only). */
export function updateStatus(ticketId: string, status: 'open' | 'in-progress' | 'resolved' | 'closed'): SupportTicket {
  const ticket = TICKETS[ticketId];
  if (!ticket) throw new Error('Ticket not found');

  ticket.status = status;
  ticket.updatedAt = new Date().toISOString();
  saveTickets();
  return ticket;
}

/** Update ticket priority (admin only). */
export function updatePriority(ticketId: string, priority: 'low' | 'medium' | 'high'): SupportTicket {
  const ticket = TICKETS[ticketId];
  if (!ticket) throw new Error('Ticket not found');

  ticket.priority = priority;
  ticket.updatedAt = new Date().toISOString();
  saveTickets();
  return ticket;
}

/** Local storage cache for tickets. */
const TICKETS: SupportData = {};

/** Save tickets to localStorage. */
function saveTickets(): void {
  try {
    // Remove tickets older than 2 years
    const cutoff = new Date(Date.now() - 2 * 365 * 24 * 60 * 60 * 1000);
    const recent: SupportData = {};
    for (const [id, ticket] of Object.entries(TICKETS)) {
      if (new Date(ticket.createdAt) > cutoff) {
        recent[id] = ticket;
      }
    }
    window.localStorage.setItem('support-tickets', JSON.stringify(recent));
  } catch {
    /* ignore storage errors */
  }
}

/** Load tickets from localStorage. */
function loadTickets(): void {
  try {
    const stored = window.localStorage.getItem('support-tickets');
    if (stored) {
      const parsed: SupportData = JSON.parse(stored);
      // Keep only recent tickets
      const cutoff = new Date(Date.now() - 2 * 365 * 24 * 60 * 60 * 1000);
      for (const [id, ticket] of Object.entries(parsed)) {
        if (new Date(ticket.createdAt) > cutoff) {
          TICKETS[id] = ticket;
        }
      }
    }
  } catch {
    /* ignore storage errors */
  }
}

// Initialize from storage on import
loadTickets();

/** Export the internal ticket map for use by other modules. */
export { TICKETS };
