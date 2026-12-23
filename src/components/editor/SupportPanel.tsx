import { useState, type FormEvent } from 'react';
import { useLanguage } from '../../lib/i18n';
import { Icon } from '../Icon';
import { Modal } from '../Modal';
import type { SupportTicket } from '../../lib/types';

type TicketCategory = SupportTicket['category'];

const STORAGE_KEY = 'taklifnoma.support-tickets.v1';

function readTickets(): SupportTicket[] {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '[]');
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is SupportTicket =>
          typeof item === 'object' &&
          item !== null &&
          typeof (item as SupportTicket).id === 'string' &&
          typeof (item as SupportTicket).subject === 'string' &&
          typeof (item as SupportTicket).message === 'string',
      )
      .slice(0, 20);
  } catch {
    return [];
  }
}

function writeTickets(tickets: SupportTicket[]): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tickets.slice(0, 20)));
    return true;
  } catch {
    return false;
  }
}

/**
 * Lightweight feedback form. Tickets stay in this browser only; the panel
 * never claims that a message was sent to a support server.
 */
export function SupportPanel({
  onTicketUpdate,
}: {
  onTicketUpdate?: (ticket: SupportTicket) => void;
}) {
  const { tr } = useLanguage();
  const [open, setOpen] = useState(false);
  const [tickets, setTickets] = useState<SupportTicket[]>(() => readTickets());
  const [category, setCategory] = useState<TicketCategory>('question');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (subject.trim().length < 3 || message.trim().length < 5) {
      setError(true);
      return;
    }
    const now = new Date().toISOString();
    const ticket: SupportTicket = {
      id: `ticket_${Date.now().toString(36)}`,
      category,
      subject: subject.trim(),
      message: message.trim(),
      createdAt: now,
      updatedAt: now,
      status: 'open',
      priority: 'medium',
    };
    const next = [ticket, ...tickets].slice(0, 20);
    const saved = writeTickets(next);
    if (!saved) {
      setSaveFailed(true);
      return;
    }
    setTickets(next);
    setSubject('');
    setMessage('');
    setError(false);
    setSaveFailed(false);
    onTicketUpdate?.(ticket);
  };

  return (
    <>
      <button
        type="button"
        className="btn btn--secondary btn--sm"
        onClick={() => setOpen(true)}
        aria-label={tr('ssSupport')}
      >
        <Icon name="help" size={14} /> {tr('ssSupport')}
      </button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={tr('ssFeedbackTitle')}
        size="md"
        footer={
          <button type="button" className="btn btn--secondary" onClick={() => setOpen(false)}>
            {tr('ssClose')}
          </button>
        }
      >
        <p className="field__hint">{tr('ssFeedbackIntro')}</p>
        <form onSubmit={submit} style={{ display: 'grid', gap: 12, marginTop: 12 }}>
          <div className="field">
            <label className="field__label" htmlFor="support-category">
              {tr('ssTicketCategory')}
            </label>
            <select
              id="support-category"
              className="input"
              value={category}
              onChange={(event) => setCategory(event.target.value as TicketCategory)}
            >
              <option value="bug">{tr('ssCategoryBug')}</option>
              <option value="question">{tr('ssCategoryQuestion')}</option>
              <option value="feature">{tr('ssCategoryFeature')}</option>
              <option value="other">{tr('ssCategoryOther')}</option>
            </select>
          </div>
          <div className="field">
            <label className="field__label" htmlFor="support-subject">
              {tr('ssTicketSubject')}
            </label>
            <input
              id="support-subject"
              className={`input${error && subject.trim().length < 3 ? ' input--error' : ''}`}
              value={subject}
              maxLength={120}
              onChange={(event) => setSubject(event.target.value)}
              placeholder={tr('ssSubjectPlaceholder')}
            />
          </div>
          <div className="field">
            <label className="field__label" htmlFor="support-message">
              {tr('ssTicketMessage')}
            </label>
            <textarea
              id="support-message"
              className={`textarea${error && message.trim().length < 5 ? ' textarea--error' : ''}`}
              value={message}
              rows={4}
              maxLength={1000}
              onChange={(event) => setMessage(event.target.value)}
              placeholder={tr('ssMessagePlaceholder')}
            />
          </div>
          {error ? (
            <p className="field__error" role="alert">
              {tr('ssFeedbackRequired')}
            </p>
          ) : null}
          {saveFailed ? (
            <p className="field__error" role="alert">
              {tr('ssFeedbackSaveFailed')}
            </p>
          ) : null}
          <div>
            <button type="submit" className="btn btn--sm">
              <Icon name="send" size={14} /> {tr('ssSend')}
            </button>
          </div>
        </form>

        <div style={{ marginTop: 18 }}>
          <h3 className="panel__title">{tr('ssFeedbackHistory')}</h3>
          {tickets.length === 0 ? (
            <p className="small">{tr('ssFeedbackEmpty')}</p>
          ) : (
            <ul className="rsvp-list">
              {tickets.map((ticket) => (
                <li key={ticket.id}>
                  <div className="rsvp-list__head">
                    <strong>{ticket.subject}</strong>
                    <span className="small">
                      {tr('ssTicketStatus')}: {ticket.status}
                    </span>
                  </div>
                  <p className="rsvp-list__note">{ticket.message}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Modal>
    </>
  );
}
