import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import type { Guest, Invitation } from '../../lib/types';
import { formatLongDate, formatWeekday, initials } from '../../lib/format';
import { mapLinks } from '../../lib/experience';
import { resolveQuiz, tvCopy } from '../../lib/templates/experiences';
import { useReducedMotion } from '../../hooks/useEnvironment';
import { fill, useLanguage } from '../../lib/i18n';
import { Icon } from '../Icon';
import { RsvpCard, type RsvpInput } from './RsvpCard';
import '../../styles/vintage-tv.css';

interface VintageTvProps {
  invitation: Invitation;
  guest?: Guest;
  onRsvp?: (input: RsvpInput) => Promise<{ queued?: boolean } | void> | { queued?: boolean } | void;
  hasMusic?: boolean;
  musicPlaying?: boolean;
  onToggleMusic?: () => void;
  onShare?: () => void;
  shareNote?: string | null;
  /** Rendered inside the catalogue preview: the room fills its container. */
  embedded?: boolean;
}

/**
 * Four moments, one continuous scene:
 *   1. the sepia room with the couple's names,
 *   2. the old television switching on,
 *   3. four short questions with visible progress,
 *   4. the real invitation on the screen.
 *
 * The set is built from DOM and CSS — no video and no screenshot — so the
 * names, date and place are always the host's own data.
 */
export function VintageTvInvitation({
  invitation,
  guest,
  onRsvp,
  hasMusic = false,
  musicPlaying = false,
  onToggleMusic,
  onShare,
  shareNote,
  embedded = false,
}: VintageTvProps) {
  const { content, design } = invitation;
  const { language } = useLanguage();
  const copy = tvCopy(language);
  const quiz = useMemo(() => resolveQuiz(content), [content]);
  const reduced = useReducedMotion();

  const [stage, setStage] = useState<'welcome' | 'tuning' | 'quiz' | 'reveal'>('welcome');
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(() =>
    quiz.questions.map(() => null),
  );
  const [rsvpOpen, setRsvpOpen] = useState(false);

  const timers = useRef<number[]>([]);
  const questionRef = useRef<HTMLHeadingElement | null>(null);
  const timersAlive = useRef(true);
  // One tap at a time: a double tap must not skip a question.
  const busy = useRef(false);

  const schedule = useCallback((run: () => void, delay: number) => {
    const id = window.setTimeout(() => {
      if (timersAlive.current) run();
    }, reduced ? Math.min(delay, 260) : delay);
    timers.current.push(id);
    return id;
  }, [reduced]);

  useEffect(() => {
    timersAlive.current = true;
    const list = timers.current;
    return () => {
      timersAlive.current = false;
      list.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  // A new question takes focus, so a screen reader and a keyboard both land on
  // the text instead of staying on the button that advanced the flow.
  useEffect(() => {
    if (stage !== 'quiz') return;
    questionRef.current?.focus({ preventScroll: true });
  }, [stage, index]);

  const start = () => {
    if (busy.current) return;
    busy.current = true;
    onToggleMusic?.();
    setStage('tuning');
    schedule(() => {
      busy.current = false;
      if (quiz.enabled && quiz.questions.length > 0) setStage('quiz');
      else setStage('reveal');
    }, 1250);
  };

  const decide = (option: number) => {
    if (busy.current) return;
    busy.current = true;
    setAnswers((current) => {
      const next = [...current];
      next[index] = option;
      return next;
    });
    const last = index >= quiz.questions.length - 1;
    schedule(() => {
      busy.current = false;
      if (last) {
        setStage('tuning');
        schedule(() => setStage('reveal'), 1050);
      } else {
        setIndex((current) => current + 1);
      }
    }, 640);
  };

  const back = () => {
    if (busy.current) return;
    setIndex((current) => Math.max(0, current - 1));
  };

  const skipToInvitation = () => {
    if (busy.current) return;
    busy.current = true;
    setStage('tuning');
    schedule(() => {
      busy.current = false;
      setStage('reveal');
    }, 1050);
  };

  const replay = () => {
    busy.current = false;
    setIndex(0);
    setAnswers(quiz.questions.map(() => null));
    setRsvpOpen(false);
    setStage('welcome');
  };

  const question = quiz.questions[index];
  const progress = quiz.questions.length;
  const links = mapLinks(content.venue, content.address);
  const monogram = initials(content.firstName, content.secondName);
  const messageLines = content.message
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);

  const style = {
    '--vtv-accent': design.palette.accent,
    '--vtv-paper': design.palette.paper,
    '--vtv-ink': design.palette.ink,
    '--vtv-muted': design.palette.muted,
  } as CSSProperties;

  const powered = stage !== 'welcome';

  return (
    <div
      className={[
        'vtv',
        `vtv--${stage}`,
        powered ? 'is-powered' : '',
        reduced ? 'is-still' : '',
        embedded ? 'vtv--embedded' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      style={style}
      data-stage={stage}
    >
      <div className="vtv__room" aria-hidden="true">
        <span className="vtv__room-img" />
        <span className="vtv__lamp-glow" />
        <span className="vtv__screen-glow" />
        <span className="vtv__vignette" />
        <span className="vtv__grain" />
      </div>

      <header className="vtv__bar">
        <span className="vtv__mark">{monogram}</span>
        <div className="vtv__tools">
          {hasMusic && onToggleMusic ? (
            <button
              type="button"
              className={`vtv__icon${musicPlaying ? ' is-on' : ''}`}
              onClick={onToggleMusic}
              aria-label={musicPlaying ? copy.musicOff : copy.musicOn}
              aria-pressed={musicPlaying}
            >
              <Icon name={musicPlaying ? 'pause' : 'music'} size={16} />
            </button>
          ) : null}
          {onShare ? (
            <button type="button" className="vtv__icon" onClick={onShare} aria-label={copy.share}>
              <Icon name="share" size={16} />
            </button>
          ) : null}
        </div>
      </header>

      {shareNote ? (
        <div className="vtv__toast" role="status" aria-live="polite">
          {shareNote}
        </div>
      ) : null}

      <div className="vtv__stage">
        {stage === 'welcome' ? (
          <section className="vtv__welcome" aria-labelledby="vtv-names">
            <span className="vtv__arch" aria-hidden="true" />
            <div className="vtv__welcome-copy">
              <span className="vtv__kicker">
                <span aria-hidden="true">✦</span> {copy.kicker} <span aria-hidden="true">✦</span>
              </span>
              <h1 className="vtv__names" id="vtv-names">
                <span>{content.firstName || copy.nameFallback}</span>
                {content.secondName ? (
                  <>
                    <em>{copy.and}</em>
                    <span>{content.secondName}</span>
                  </>
                ) : null}
              </h1>
              <p className="vtv__date">
                {formatLongDate(content.dateISO, language)}
                {content.timeText ? <span> · {content.timeText}</span> : null}
              </p>
              <span className="vtv__rule" aria-hidden="true">
                <span />
                <Icon name="heart" size={12} />
                <span />
              </span>
              <p className="vtv__lede">{quiz.enabled ? quiz.intro : content.eventTitle}</p>
              <div className="vtv__welcome-actions">
                <button type="button" className="vtv__btn" onClick={start}>
                  <Icon name="play" size={14} />
                  {copy.start}
                </button>
                <button type="button" className="vtv__text-btn" onClick={skipToInvitation}>
                  {copy.skip}
                  <Icon name="arrow-right" size={13} />
                </button>
              </div>
            </div>
            <figure className="vtv__bouquet" aria-hidden="true">
              <img src="/images/vintage-tv-bouquet.jpg" alt="" />
            </figure>
          </section>
        ) : null}

        {stage !== 'welcome' ? (
          <section className="vtv__scene" aria-label={copy.details}>
            <div className="vtv__set">
              <div className="vtv__antenna" aria-hidden="true">
                <span />
                <span />
                <i />
              </div>

              <div className="vtv__cabinet">
                <div className="vtv__bezel">
                  <div className="vtv__screen">
                    <div className="vtv__static" aria-hidden="true" />
                    <div className="vtv__scanlines" aria-hidden="true" />
                    <div className="vtv__screen-inner">
                      {stage === 'quiz' && question ? (
                        <div className="vtv__quiz" key={index}>
                          <div className="vtv__quiz-head">
                            <span className="vtv__quiz-count">
                              {copy.question} {index + 1} {copy.of} {progress}
                            </span>
                            <span className="vtv__dots" aria-hidden="true">
                              {quiz.questions.map((item, dot) => (
                                <i
                                  key={item.id}
                                  className={
                                    answers[dot] !== null
                                      ? 'is-done'
                                      : dot === index
                                        ? 'is-now'
                                        : ''
                                  }
                                />
                              ))}
                            </span>
                          </div>

                          <h2 className="vtv__question" ref={questionRef} tabIndex={-1}>
                            {question.text}
                          </h2>

                          <div className="vtv__options" role="group" aria-label={question.text}>
                            {question.options.map((option, optionIndex) => {
                              const chosen = answers[index] === optionIndex;
                              return (
                                <button
                                  key={`${question.id}-${optionIndex}`}
                                  type="button"
                                  className={`vtv__option${chosen ? ' is-chosen' : ''}`}
                                  aria-pressed={chosen}
                                  onClick={() => decide(optionIndex)}
                                >
                                  <span className="vtv__option-mark" aria-hidden="true">
                                    {String.fromCharCode(65 + optionIndex)}
                                  </span>
                                  <span className="vtv__option-text">{option}</span>
                                  <span className="vtv__option-tick" aria-hidden="true">
                                    {chosen ? <Icon name="check" size={13} /> : null}
                                  </span>
                                </button>
                              );
                            })}
                          </div>

                          <div className="vtv__quiz-foot">
                            <button
                              type="button"
                              className="vtv__text-btn"
                              onClick={back}
                              disabled={index === 0}
                            >
                              <Icon name="arrow-left" size={13} />
                              {copy.back}
                            </button>
                            <button type="button" className="vtv__text-btn" onClick={skipToInvitation}>
                              {copy.skipToInvitation}
                              <Icon name="arrow-right" size={13} />
                            </button>
                          </div>
                        </div>
                      ) : stage === 'reveal' ? (
                        <div className="vtv__reveal">
                          <span className="vtv__reveal-kicker">{content.eventTitle}</span>
                          <h2 className="vtv__reveal-names">
                            <span>{content.firstName}</span>
                            {content.secondName ? (
                              <>
                                <em>&amp;</em>
                                <span>{content.secondName}</span>
                              </>
                            ) : null}
                          </h2>
                          {guest ? (
                            <p className="vtv__reveal-guest">
                              {fill(copy.salutation, { name: guest.name })}
                            </p>
                          ) : null}
                          <span className="vtv__reveal-rule" aria-hidden="true" />

                          <p className="vtv__reveal-date">
                            {formatLongDate(content.dateISO, language)}
                            {content.timeText ? <span> · {content.timeText}</span> : null}
                          </p>
                          <p className="vtv__reveal-weekday">
                            {formatWeekday(content.dateISO, language)}
                          </p>

                          <div className="vtv__reveal-meta">
                            <span className="vtv__reveal-label">{copy.place}</span>
                            <strong>{content.venue}</strong>
                            {content.address ? <span>{content.address}</span> : null}
                          </div>

                          {content.ceremony?.trim() || content.reception?.trim() ? (
                            <div className="vtv__reveal-meta">
                              {content.ceremony?.trim() ? (
                                <p>
                                  <span className="vtv__reveal-label">{copy.ceremony}</span>
                                  {content.ceremony}
                                </p>
                              ) : null}
                              {content.reception?.trim() ? (
                                <p>
                                  <span className="vtv__reveal-label">{copy.reception}</span>
                                  {content.reception}
                                </p>
                              ) : null}
                            </div>
                          ) : null}

                          {messageLines.length > 0 ? (
                            <div className="vtv__reveal-message">
                              {messageLines.slice(0, 3).map((line, lineIndex) => (
                                <p key={lineIndex}>{line}</p>
                              ))}
                            </div>
                          ) : null}

                          {content.closing?.trim() ? (
                            <p className="vtv__reveal-closing">{content.closing}</p>
                          ) : null}
                        </div>
                      ) : (
                        <div className="vtv__tuning" aria-live="polite">
                          <span>{quiz.resultTitle}</span>
                        </div>
                      )}
                    </div>
                    <div className="vtv__glare" aria-hidden="true" />
                  </div>
                </div>

                <div className="vtv__console">
                  <span className="vtv__brand">{copy.brand}</span>
                  <span className="vtv__grill" aria-hidden="true" />
                  <span className="vtv__knobs" aria-hidden="true">
                    <i />
                    <i />
                  </span>
                </div>
              </div>

              <div className="vtv__feet" aria-hidden="true">
                <span />
                <span />
              </div>
            </div>

            {stage === 'reveal' && quiz.enabled && quiz.resultNote ? (
              <p className="vtv__caption">{quiz.resultNote}</p>
            ) : null}

            <div className="vtv__actions">
              {stage === 'reveal' ? (
                <>
                  <a
                    className="vtv__btn vtv__btn--small"
                    href={links.google}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Icon name="map-pin" size={14} />
                    {copy.openMap}
                  </a>
                  {onRsvp ? (
                    <button
                      type="button"
                      className="vtv__btn vtv__btn--small vtv__btn--solid"
                      onClick={() => setRsvpOpen(true)}
                    >
                      <Icon name="heart" size={14} />
                      {copy.rsvp}
                    </button>
                  ) : null}
                </>
              ) : null}
              <button type="button" className="vtv__text-btn vtv__text-btn--light" onClick={replay}>
                <Icon name="undo" size={13} />
                {copy.replay}
              </button>
            </div>

            {rsvpOpen && onRsvp ? (
              <div
                className="vtv__rsvp"
                role="dialog"
                aria-label="RSVP"
                onKeyDown={(event) => {
                  if (event.key === 'Escape') {
                    event.stopPropagation();
                    setRsvpOpen(false);
                  }
                }}
              >
                <div className="vtv__rsvp-head">
                  <span className="vtv__reveal-label">RSVP</span>
                  <button
                    type="button"
                    className="vtv__icon vtv__icon--dark"
                    onClick={() => setRsvpOpen(false)}
                    aria-label={copy.close}
                  >
                    <Icon name="close" size={16} />
                  </button>
                </div>
                <RsvpCard
                  guest={guest}
                  language={language}
                  onSubmit={(input) => (onRsvp ? onRsvp(input) : undefined)}
                  storageKey={`taklifnoma.rsvp.${invitation.id}.${guest?.id ?? 'guest'}`}
                />
              </div>
            ) : null}
          </section>
        ) : null}
      </div>
    </div>
  );
}
