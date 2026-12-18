import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Icon } from '../Icon';
import {
  AI_ENDPOINT_CONTRACT,
  AI_LANGUAGES,
  AI_LENGTHS,
  AI_STYLES,
  AI_TASKS,
  AiError,
  checkAiStatus,
  runAiTask,
  type AiLanguage,
  type AiLength,
  type AiStatus,
  type AiStyle,
  type AiTask,
} from '../../lib/ai';
import { useLanguage } from '../../lib/i18n';

type FieldKey = 'message' | 'messageRu' | 'messageEn';

const FIELD_BY_LANGUAGE: Record<AiLanguage, FieldKey> = {
  uz: 'message',
  ru: 'messageRu',
  en: 'messageEn',
};

const FIELD_LABEL: Record<FieldKey, string> = {
  message: 'Asosiy matn maydoni',
  messageRu: 'Ruscha matn maydoni',
  messageEn: 'Inglizcha matn maydoni',
};

interface AiAssistantProps {
  categoryId: string;
  categoryLabel: string;
  eventTitle: string;
  names: string;
  hosts: string;
  dateISO: string;
  timeText: string;
  venue: string;
  message: string;
  messageRu: string;
  messageEn: string;
  onApply: (field: FieldKey, value: string) => void;
}

function words(text: string): number {
  const clean = text.trim();
  return clean ? clean.split(/\s+/).length : 0;
}

export function AiAssistant({
  categoryId,
  categoryLabel,
  eventTitle,
  names,
  hosts,
  dateISO,
  timeText,
  venue,
  message,
  messageRu,
  messageEn,
  onApply,
}: AiAssistantProps) {
  const { tr } = useLanguage();
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<AiStatus | null>(null);
  const [checking, setChecking] = useState(false);
  const [task, setTask] = useState<AiTask>('message');
  const [language, setLanguage] = useState<AiLanguage>('uz');
  const [style, setStyle] = useState<AiStyle>('sincere');
  const [length, setLength] = useState<AiLength>('medium');
  const [targetLanguage, setTargetLanguage] = useState<AiLanguage>('ru');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<{ message: string; hint: string } | null>(null);
  const [result, setResult] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const requestId = useRef(0);

  const refresh = useCallback(async () => {
    setChecking(true);
    const next = await checkAiStatus();
    setStatus(next);
    setChecking(false);
  }, []);

  useEffect(() => {
    if (open) void refresh();
  }, [open, refresh]);

  const fieldText = useCallback(
    (lang: AiLanguage) => (lang === 'ru' ? messageRu : lang === 'en' ? messageEn : message),
    [message, messageRu, messageEn],
  );

  const targetField: FieldKey =
    task === 'translate' ? FIELD_BY_LANGUAGE[targetLanguage] : FIELD_BY_LANGUAGE[language];

  const translateSource = useMemo((): { field: FieldKey; text: string } => {
    if (targetLanguage === 'uz') {
      if (messageRu.trim()) return { field: 'messageRu', text: messageRu.trim() };
      if (messageEn.trim()) return { field: 'messageEn', text: messageEn.trim() };
      return { field: 'message', text: message.trim() };
    }
    if (message.trim()) return { field: 'message', text: message.trim() };
    if (targetLanguage === 'ru' && messageEn.trim()) {
      return { field: 'messageEn', text: messageEn.trim() };
    }
    if (targetLanguage === 'en' && messageRu.trim()) {
      return { field: 'messageRu', text: messageRu.trim() };
    }
    return { field: 'message', text: '' };
  }, [targetLanguage, message, messageRu, messageEn]);

  const sourceText =
    task === 'translate'
      ? translateSource.text
      : task === 'rewrite' || task === 'fix'
        ? fieldText(language).trim()
        : '';
  const sourceLabel =
    task === 'translate'
      ? FIELD_LABEL[translateSource.field]
      : FIELD_LABEL[FIELD_BY_LANGUAGE[language]];

  const hasContext = Boolean(eventTitle.trim() || names.trim() || hosts.trim());
  const needsSource = task !== 'message';
  const missingSource = needsSource && sourceText.length === 0;
  const missingContext = task === 'message' && !hasContext;
  const available = status?.available === true;
  const canRun = available && !loading && !missingSource && !missingContext;

  const hint = missingContext
    ? 'Avval tadbir nomi yoki ismlarni to‘ldiring.'
    : missingSource
      ? task === 'translate'
        ? 'Tarjima uchun manba matn bo‘sh.'
        : task === 'fix'
          ? 'Tuzatish uchun bu tildagi matn maydoni bo‘sh.'
          : `Bu tilda matn hali yo‘q. Avval «Yangi matn» yoki «Tarjima»dan foydalaning.`
      : null;

  const resetOutput = () => {
    setResult(null);
    setError(null);
    setNote(null);
  };

  const chooseTask = (next: AiTask) => {
    if (loading) return;
    setTask(next);
    resetOutput();
  };

  const run = async () => {
    if (!canRun) return;
    const id = requestId.current + 1;
    requestId.current = id;
    setLoading(true);
    setError(null);
    setResult(null);
    setNote(null);
    try {
      const text = await runAiTask({
        task,
        language: task === 'translate' ? targetLanguage : language,
        targetLanguage,
        style,
        length,
        category: categoryId,
        text: needsSource ? sourceText : undefined,
        context: { eventTitle, names, hosts, dateISO, timeText, venue },
      });
      if (id !== requestId.current) return;
      setResult(text);
    } catch (caught) {
      if (id !== requestId.current) return;
      const messageText = caught instanceof AiError ? caught.message : 'AI xatosi yuz berdi.';
      const hintText =
        caught instanceof AiError && caught.kind === 'not-configured'
          ? 'Serverda AI kaliti o‘rnatilmagan. Matn maydoni qo‘lda tahrirlash uchun ochiq.'
          : 'Mavjud matningiz o‘zgarmadi. Uni qo‘lda tahrirlashda davom etishingiz mumkin.';
      setError({ message: messageText, hint: hintText });
      if (caught instanceof AiError && caught.kind === 'not-configured') {
        setStatus((previous) =>
          previous
            ? { ...previous, available: false, configured: false, reason: caught.message }
            : previous,
        );
      }
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  };

  const apply = () => {
    if (!result || !result.trim()) return;
    onApply(targetField, result.trim());
    setNote(`${FIELD_LABEL[targetField]} yangilandi.`);
    setResult(null);
    setError(null);
  };

  const targetIsTranslate = task === 'translate';
  const targetCurrent = targetIsTranslate ? fieldText(targetLanguage) : fieldText(language);
  const applyLabel = targetCurrent.trim() ? 'Mavjud matnni almashtirish' : 'Matnni joylash';
  const resultWords = result ? words(result) : 0;

  return (
    <>
      <button
        type="button"
        className="ai-trigger"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <Icon name="sparkles" size={16} />
        <span>{tr('edAiWrite')}</span>
        <Icon name="chevron-down" size={14} />
      </button>

      {open ? (
        <div className="ai-panel">
          {checking && (!status || !status.available) ? (
            <div className="ai-panel__loading" role="status">
              <span className="spinner" /> AI serveri tekshirilmoqda…
            </div>
          ) : null}

          {status && !available && !checking ? (
            <>
              <div className="ai-panel__state">
                <Icon name="lock" size={16} />
                <div>
                  <strong>AI xizmati hozir ishlamaydi</strong>
                  <p>
                    {status.reason ??
                      'AI serveri sozlanmagan. Matn maydoni qo‘lda tahrirlash uchun ochiq.'}{' '}
                    Qo‘lda yozish rejimi to‘liq ishlaydi.
                  </p>
                </div>
              </div>
              {error ? (
                <div className="ai-panel__error" role="alert">
                  <strong>{error.message}</strong>
                  <span>{error.hint}</span>
                </div>
              ) : null}
              <p className="ai-panel__hint">
                Serverda <code>AI_API_KEY</code> (yoki <code>OPENAI_API_KEY</code>) o‘rnatilsin.
                Batafsil: README → «AI yordamchi».
              </p>
              <details className="ai-panel__details">
                <summary>Server shartnomasi</summary>
                <pre className="ai-panel__contract">{AI_ENDPOINT_CONTRACT}</pre>
              </details>
              <div className="ai-panel__result-actions">
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  onClick={() => void refresh()}
                  disabled={checking}
                >
                  {checking ? 'Tekshirilmoqda…' : 'Qayta tekshirish'}
                </button>
              </div>
            </>
          ) : null}

          {!checking && available ? (
            <>
              <div className="ai-field">
                <span className="ai-field__label">Vazifa</span>
                <div className="ai-chips" role="group" aria-label="AI vazifasi">
                  {AI_TASKS.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className={`chip${task === item.id ? ' is-active' : ''}`}
                      aria-pressed={task === item.id}
                      onClick={() => chooseTask(item.id)}
                      disabled={loading}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="ai-grid">
                <div className="ai-field">
                  <span className="ai-field__label">
                    {targetIsTranslate ? 'Qaysi tilga tarjima' : 'Matn tili'}
                  </span>
                  <div className="ai-chips" role="group" aria-label="Matn tili">
                    {AI_LANGUAGES.map((item) => {
                      const active = targetIsTranslate ? targetLanguage === item.id : language === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          className={`chip${active ? ' is-active' : ''}`}
                          aria-pressed={active}
                          onClick={() => {
                            if (loading) return;
                            if (targetIsTranslate) setTargetLanguage(item.id);
                            else setLanguage(item.id);
                            resetOutput();
                          }}
                          disabled={loading}
                        >
                          {item.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {task === 'message' || task === 'rewrite' ? (
                  <div className="ai-field">
                    <span className="ai-field__label">Uslub</span>
                    <div className="ai-chips" role="group" aria-label="Matn uslubi">
                      {AI_STYLES.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          className={`chip${style === item.id ? ' is-active' : ''}`}
                          aria-pressed={style === item.id}
                          onClick={() => {
                            if (loading) return;
                            setStyle(item.id);
                            resetOutput();
                          }}
                          disabled={loading}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}

                {task === 'message' || task === 'rewrite' ? (
                  <div className="ai-field">
                    <span className="ai-field__label">Matn uzunligi</span>
                    <div className="ai-chips" role="group" aria-label="Matn uzunligi">
                      {AI_LENGTHS.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          className={`chip${length === item.id ? ' is-active' : ''}`}
                          aria-pressed={length === item.id}
                          title={item.hint}
                          onClick={() => {
                            if (loading) return;
                            setLength(item.id);
                            resetOutput();
                          }}
                          disabled={loading}
                        >
                          {item.label}
                          <span className="ai-chip__hint"> · {item.hint}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>

              {needsSource ? (
                <div className="ai-source">
                  <span className="ai-field__label">
                    Manba: {sourceLabel}
                  </span>
                  <p className="ai-source__text">{sourceText || '—'}</p>
                </div>
              ) : (
                <p className="ai-panel__hint">
                  {categoryLabel}
                  {eventTitle.trim() && eventTitle.trim() !== categoryLabel
                    ? ` · ${eventTitle.trim()}`
                    : ''}
                  {names.trim() ? ` · ${names.trim()}` : ''}
                  {hosts.trim() ? ` · ${hosts.trim()}` : ''}
                </p>
              )}

              {task === 'translate' ? (
                <p className="ai-panel__hint">
                  Tarjima «{FIELD_LABEL[FIELD_BY_LANGUAGE[targetLanguage]]}»ga yoziladi. Natija
                  avtomatik qo‘llanmaydi.
                </p>
              ) : null}

              {hint ? <p className="ai-panel__hint">{hint}</p> : null}

              <div className="ai-panel__actions">
                <button
                  type="button"
                  className="btn btn--sm"
                  onClick={() => void run()}
                  disabled={!canRun}
                >
                  <Icon name="sparkles" size={14} />
                  {task === 'message'
                    ? 'Matn yozish'
                    : task === 'rewrite'
                      ? 'Qayta yozish'
                      : task === 'fix'
                        ? 'Imloni tuzatish'
                        : 'Tarjima qilish'}
                </button>
                {result ? (
                  <button
                    type="button"
                    className="btn btn--secondary btn--sm"
                    onClick={resetOutput}
                    disabled={loading}
                  >
                    Natijani tozalash
                  </button>
                ) : null}
              </div>

              {loading ? (
                <div className="ai-panel__loading" role="status" aria-live="polite">
                  <span className="spinner" /> Yozilmoqda… odatda 5–15 soniya, ko‘pi bilan 25
                  soniya.
                </div>
              ) : null}

              {error ? (
                <div className="ai-panel__error" role="alert">
                  <strong>{error.message}</strong>
                  <span>{error.hint}</span>
                </div>
              ) : null}

              {note ? (
                <p className="ai-panel__note" role="status">
                  {note}
                </p>
              ) : null}

              {result !== null ? (
                <div className="ai-preview">
                  <div className="ai-preview__head">
                    <span className="ai-preview__kicker">Ko‘rib chiqish</span>
                    <span className="ai-preview__meta">
                      {resultWords} so‘z · {result.length} belgi
                    </span>
                  </div>
                  <div className="ai-preview__paper">
                    <span className="ai-preview__kicker">
                      {categoryLabel || eventTitle || 'Taklifnoma'}
                    </span>
                    {names.trim() ? (
                      <span className="ai-preview__names">{names.trim()}</span>
                    ) : null}
                    <p className="ai-preview__text">
                      {result.trim() || 'Natija bo‘sh. Matnni tahrirlashingiz mumkin.'}
                    </p>
                  </div>
                  <label className="ai-field" htmlFor="ai-result-edit">
                    <span className="ai-field__label">Natijani tahrirlash (ixtiyoriy)</span>
                    <textarea
                      id="ai-result-edit"
                      className="textarea ai-preview__edit"
                      rows={5}
                      value={result}
                      onChange={(event) => setResult(event.target.value)}
                      disabled={loading}
                    />
                  </label>
                  <p className="ai-panel__hint">
                    Hozirgi matn faqat «{applyLabel}» bosilganda o‘zgaradi. Bu tugma{' '}
                    {FIELD_LABEL[targetField]}ni yangilaydi. Bekor qilsangiz, matningiz
                    o‘zgarmaydi.
                  </p>
                  <div className="ai-panel__result-actions">
                    <button
                      type="button"
                      className="btn btn--sm"
                      onClick={apply}
                      disabled={!result.trim() || loading}
                    >
                      {applyLabel}
                    </button>
                    <button
                      type="button"
                      className="btn btn--secondary btn--sm"
                      onClick={() => {
                        setResult(null);
                        setNote(null);
                      }}
                      disabled={loading}
                    >
                      Bekor qilish
                    </button>
                  </div>
                </div>
              ) : null}
            </>
          ) : null}
        </div>
      ) : null}
    </>
  );
}
