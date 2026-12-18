import { useState, useCallback } from 'react';
import { useLanguage } from '../../lib/i18n';
import { Icon } from '../Icon';
import type { SupportTicket, SupportReply } from '../../lib/types';

interface SupportPanelProps {
  onTicketUpdate: (ticket: SupportTicket) => void;
}

export function SupportPanel({ onTicketUpdate }: SupportPanelProps) {
  const [open, setOpen] = useState(false);
  const [ticket, setTicket] = useState<SupportTicket | null>(null);
  const [subject, setSubject] = useState<string>('');
  const [message, setMessage] = useState<string>('');
  const [category, setCategory] = useState<'bug' | 'question' | 'feature' | 'other'>('other');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [replies, setReplies] = useState<SupportReply[]>([]);
  const [showReplies] = useState(true);
  const { tr } = useLanguage();

  const toggle = useCallback(() => setOpen(!open), []);
  const close = useCallback(() => {
    setOpen(false);
    setTicket(null);
    setSubject('');
    setMessage('');
    setCategory('other');
    setPriority('medium');
    setReplies([]);
  }, []);

  const addReplyToTicket = useCallback((ticket: SupportTicket, author: 'user' | 'admin', text: string) => {
    const reply: SupportReply = {
      id: `reply_${Math.random().toString(36).slice(2, 8)}`,
      author,
      message: text.trim(),
      createdAt: new Date().toISOString(),
    };

    const updatedReplies = (ticket.replies ?? []).concat(reply);

    return {
      ...ticket,
      replies: updatedReplies,
      updatedAt: new Date().toISOString(),
    };
  }, []);

  const sendTicket = useCallback(() => {
    if (!subject.trim() || !message.trim()) return;

    const newTicket: SupportTicket = {
      id: `ticket_${Math.random().toString(36).slice(2, 8)}`,
      category,
      subject: subject.trim() || 'No subject',
      message: message.trim() || 'No message',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      status: 'open',
      priority,
    };

    const ticketWithReply = addReplyToTicket(newTicket, 'user', message);
    setTicket(ticketWithReply);
    setOpen(false);
    onTicketUpdate?.(ticketWithReply);
  }, [subject, message, category]);

  if (!open || !ticket) {
    return (
      <div className="support-panel__trigger">
        <button
          type="button"
          className="btn btn--secondary btn--sm"
          onClick={toggle}
          aria-label={tr('ssSupport')}
        >
          <Icon name="help" size={14} /> {tr('ssSupport')}
        </button>
      </div>
    );
  }

  return (
    <div className="support-panel__modal">
      <button
        type="button"
        className="btn btn--ghost btn--sm support-panel__close"
        onClick={close}
        aria-label={tr('ssClose')}
      >
        <Icon name="close" size={14} />
      </button>

      <h3 className="support-panel__title">
        {tr('ssTicketCreated')}
      </h3>

      <div className="support-panel__details">
        <p>{ticket.id}</p>
                  <p>{priority}</p>
                  <p>{category}</p>
      </div>

      <div className="support-panel__form">
        <label>{tr('ssTicketSubject')}</label>
        <input
          type="text"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder={tr('ssSubjectPlaceholder')}
          disabled={ticket.status !== 'open'}
        />
      </div>

      <div className="support-panel__form">
        <label>{tr('ssTicketMessage')}</label>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={tr('ssMessagePlaceholder')}
          rows={4}
          disabled={ticket.status !== 'open'}
        ></textarea>
      </div>

                const replies = ticket.replies!
      {showReplies && replies.length > 0 && (

        <div className="support-panel__replies">
          <h4>{tr('ssReplies')}</h4>
          {replies && replies.map((reply) => (
            <div key={reply.id} className="support-panel__reply">
              <strong>{reply.author === 'admin' ? tr('ssAdmin') : tr('ssUser')}</strong>
              <p>{reply.message}</p>
              <small>{new Date(reply.createdAt).toLocaleString()}</small>
            </div>
          ))}
        </div>
      )}

      <div className="support-panel__actions">
        {ticket.status === 'open' ? (
          <>
            <button
              type="button"
              className="btn btn--secondary"
              onClick={close}
              aria-label={tr('ssCancel')}
            >
              {tr('ssCancel')}
            </button>
            <button
              type="button"
              className="btn"
              onClick={sendTicket}
              disabled={!subject.trim() || !message.trim()}
              aria-label={tr('ssSend')}
            >
              <Icon name="send" size={14} /> {tr('ssSend')}
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              className="btn btn--secondary"
              onClick={close}
              aria-label={tr('ssSupportClosedTicket')}
            >
              {tr('ssSupportClosedTicket')}
            </button>
            <p>{tr('ssTicketStatus')}</p>
          </>
        )}
      </div>
    </div>
  );
}
