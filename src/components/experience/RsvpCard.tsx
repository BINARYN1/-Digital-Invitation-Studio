import { useEffect, useRef, useState } from 'react';
import type { Guest, RsvpAnswer } from '../../lib/types';
import { fill, t, type Language } from '../../lib/i18n';
import { Icon } from '../Icon';
import { getErrorMessage, reportError } from '../../lib/errors';

export interface RsvpInput {
  guestId: string | null;
  name: string;
  answer: RsvpAnswer;
  seats: number;
  message: string;
}

interface RsvpCardProps {
  guest?: Guest;
  /** Resolves when the answer is stored; rejects when delivery failed. */
  onSubmit: (input: RsvpInput) => Promise<{ queued?: boolean } | void> | { queued?: boolean } | void;
  /**
   * Session key for this guest's answer. With it, a refresh shows the saved
   * confirmation instead of an empty form; without it the card is stateless.
   */
  storageKey?: string;
  language?: Language;
  /** Sample mode for catalogue previews: shows the options, never saves. */
  preview?: boolean;
}

interface SavedAnswer {
  name: string;
  answer: RsvpAnswer;
  seats: number;
  queued?: boolean;
}

function readSaved(key?: string): SavedAnswer | null {
  if (!key) return null;
  try {
    const raw = window.sessionStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedAnswer>;
    if (!parsed.name || !parsed.answer) return null;
    return {
      name: parsed.name,
      answer: parsed.answer,
      seats: typeof parsed.seats === 'number' ? parsed.seats : 1,
      queued: parsed.queued === true,
    };
  } catch {
    return null;
  }
}

/** Guest RSVP with a real seat stepper, commit and an edit path. */
export function RsvpCard({ guest, onSubmit, storageKey, language = 'uz', preview = false }: RsvpCardProps) {
  const tr = (key: Parameters<typeof t>[1]) => t(language, key);
  const options: { id: RsvpAnswer; label: string; note: string }[] = [
    { id: 'yes', label: tr('rsvpYes'), note: tr('rsvpYesNote') },
    { id: 'maybe', label: tr('rsvpMaybe'), note: tr('rsvpMaybeNote') },
    { id: 'no', label: tr('rsvpNo'), note: tr('rsvpNoNote') },
  ];
  const saved = readSaved(storageKey);
  const [name, setName] = useState(saved?.name ?? guest?.name ?? '');
  const [answer, setAnswer] = useState<RsvpAnswer>(saved?.answer ?? 'yes');
  const [seats, setSeats] = useState(saved?.seats ?? guest?.seats ?? 1);
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(Boolean(saved));
  const [queued, setQueued] = useState(Boolean(saved?.queued));
  const [sending, setSending] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);
  const seatsRef = useRef<HTMLDivElement>(null);
  const doneRef = useRef<HTMLHeadingElement>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const editedRef = useRef(false);

  useEffect(() => {
    if (submitted) doneRef.current?.focus();
    else if (editedRef.current) nameRef.current?.focus();
  }, [submitted]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (sending) return;
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setError(tr('rsvpNameError'));
      nameRef.current?.focus();
      return;
    }
    if (answer !== 'no' && (seats < 1 || seats > 12)) {
      setError(tr('rsvpSeatsError'));
      seatsRef.current?.focus();
      return;
    }
    setError(null);
    setSending(true);
    try {
      const result = await onSubmit({
        guestId: guest?.id ?? null,
        name: trimmed,
        answer,
        seats: answer === 'no' ? 0 : seats,
        message: note.trim(),
      });
      const isQueued = Boolean(result && typeof result === 'object' && result.queued);
      setQueued(isQueued);
      setSubmitted(true);
      if (storageKey) {
        try {
          window.sessionStorage.setItem(
            storageKey,
            JSON.stringify({ name: trimmed, answer, seats: answer === 'no' ? 0 : seats, queued: isQueued }),
          );
        } catch {
          /* private mode: the confirmation still shows for this visit */
        }
      }
    } catch (failure) {
      reportError(failure, { area: 'rsvp', action: 'guest-submit' });
      setError(getErrorMessage(failure, tr('rsvpSendError')));
    } finally {
      setSending(false);
    }
  };

  const onOptionKeyDown = (event: React.KeyboardEvent, index: number) => {
    let next = index;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      next = (index + 1) % options.length;
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      next = (index - 1 + options.length) % options.length;
    } else if (event.key === 'Home') {
      next = 0;
    } else if (event.key === 'End') {
      next = options.length - 1;
    } else {
      return;
    }
    event.preventDefault();
    setAnswer(options[next].id);
    optionRefs.current[next]?.focus();
  };

  if (preview) {
    return (
      <div className="xp-rsvp xp-rsvp--preview">
        <div className="xp-options" aria-hidden="true">
          {options.map((option, index) => (
            <span key={option.id} className={`xp-option${index === 0 ? ' is-active' : ''}`}>
              <span className="xp-option__dot" />
              <span className="xp-option__body">
                <strong>{option.label}</strong>
                <span>{option.note}</span>
              </span>
            </span>
          ))}
        </div>
        <p className="xp-rsvp__privacy xp-rsvp__preview-note" role="note">
          {tr('rsvpPreviewNote')}
        </p>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="xp-rsvp xp-rsvp--done" role="status" aria-live="polite">
        <span className="xp-rsvp__seal" aria-hidden="true">
          <Icon name="check" size={22} />
        </span>
        <span className="xp-eyebrow">
          {queued ? tr('pwaOfflineQueuedTitle') : tr('rsvpSaved')}
        </span>
        <h3 className="xp-rsvp__done-title" ref={doneRef} tabIndex={-1}>
          {queued
            ? fill(tr('rsvpSavedYes'), { name: name.trim() })
            : answer === 'yes'
              ? fill(tr('rsvpSavedYes'), { name: name.trim() })
              : answer === 'maybe'
                ? tr('rsvpSavedMaybe')
                : tr('rsvpSavedNo')}
        </h3>
        <p className="xp-rsvp__done-note">
          {queued
            ? tr('pwaOfflineQueuedNote')
            : answer === 'yes'
              ? fill(tr('rsvpSavedYesNote'), { seats })
              : answer === 'maybe'
                ? tr('rsvpSavedMaybeNote')
                : tr('rsvpSavedNoNote')}
        </p>
        <button
          type="button"
          className="xp-btn xp-btn--ghost"
          onClick={() => {
            editedRef.current = true;
            setSubmitted(false);
          }}
        >
          {tr('rsvpEdit')}
        </button>
      </div>
    );
  }

  return (
    <form className="xp-rsvp" onSubmit={submit} noValidate>
      <div className="xp-rsvp__field">
        <label className="xp-label" htmlFor="xp-rsvp-name">
          {tr('rsvpGuestLabel')}
        </label>
        <input
          id="xp-rsvp-name"
          ref={nameRef}
          className={`xp-input${error && name.trim().length < 2 ? ' is-error' : ''}`}
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder={tr('rsvpNamePlaceholder')}
          autoComplete="name"
          maxLength={80}
          required
          aria-invalid={error && name.trim().length < 2 ? true : undefined}
          aria-describedby={error ? 'xp-rsvp-error' : undefined}
        />
      </div>

      <div className="xp-rsvp__field">
        <span className="xp-label">{tr('rsvpAttendance')}</span>
        <div className="xp-options" role="radiogroup" aria-label={tr('rsvpAttendance')}>
          {options.map((option, index) => (
            <button
              key={option.id}
              ref={(node) => {
                optionRefs.current[index] = node;
              }}
              type="button"
              role="radio"
              aria-checked={answer === option.id}
              tabIndex={answer === option.id ? 0 : -1}
              className={`xp-option${answer === option.id ? ' is-active' : ''}`}
              onClick={() => setAnswer(option.id)}
              onKeyDown={(event) => onOptionKeyDown(event, index)}
            >
              <span className="xp-option__dot" aria-hidden="true" />
              <span className="xp-option__body">
                <strong>{option.label}</strong>
                <span>{option.note}</span>
              </span>
            </button>
          ))}
        </div>
      </div>

      {answer !== 'no' ? (
        <div className="xp-rsvp__field">
          <span className="xp-label">{tr('rsvpSeats')}</span>
          <div
            className="xp-stepper"
            ref={seatsRef}
            tabIndex={-1}
            role="group"
            aria-label={tr('rsvpSeats')}
          >
            <button
              type="button"
              className="xp-stepper__btn"
              onClick={() => setSeats((value) => Math.max(1, value - 1))}
              aria-label={tr('rsvpDecrease')}
              disabled={seats <= 1}
            >
              −
            </button>
            <span className="xp-stepper__value" aria-live="polite">
              {seats} <small>{tr('rsvpPeople')}</small>
            </span>
            <button
              type="button"
              className="xp-stepper__btn"
              onClick={() => setSeats((value) => Math.min(12, value + 1))}
              aria-label={tr('rsvpIncrease')}
              disabled={seats >= 12}
            >
              +
            </button>
          </div>
        </div>
      ) : null}

      <div className="xp-rsvp__field">
        <label className="xp-label" htmlFor="xp-rsvp-note">
          {tr('rsvpNoteField')} <span>{tr('rsvpNoteOptional')}</span>
        </label>
        <textarea
          id="xp-rsvp-note"
          className="xp-input xp-input--area"
          rows={3}
          maxLength={300}
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder={tr('rsvpNotePlaceholder')}
        />
      </div>

      {error ? (
        <p className="xp-error" id="xp-rsvp-error" role="alert">
          {error}
        </p>
      ) : null}

      <button type="submit" className="xp-btn xp-btn--solid xp-btn--block" disabled={sending}>
        {sending ? tr('rsvpSending') : tr('rsvpSend')}
        <Icon name="arrow-right" size={16} />
      </button>
      <p className="xp-rsvp__privacy">{tr('rsvpPrivacy')}</p>
    </form>
  );
}
