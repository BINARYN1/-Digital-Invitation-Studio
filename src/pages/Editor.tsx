import {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { Link, useParams } from 'react-router-dom';
import { useStudio } from '../state/StudioContext';
import { useHistory } from '../hooks/useHistory';
import { useReducedMotion } from '../hooks/useEnvironment';
import { Seo } from '../components/Seo';
import { Icon } from '../components/Icon';
import { Modal } from '../components/Modal';
import { ScaledFrame } from '../components/invitation/ScaledFrame';
import { InvitationCanvas } from '../components/invitation/InvitationCanvas';
import { getQualityProfile } from '../lib/quality';
const EnvelopeScene = lazy(() =>
  import('../components/three/EnvelopeScene').then((module) => ({ default: module.EnvelopeScene })),
);
const BookScene = lazy(() =>
  import('../components/three/BookScene').then((module) => ({ default: module.BookScene })),
);
import {
  LAYOUT_OPTIONS,
  FONT_OPTIONS,
  THREE_D_OPTIONS,
  PALETTE_SUGGESTIONS,
  isPublishable,
  validateInvitation,
} from '../lib/invitation';
import { PALETTE_LIST, FONTS, getCategory, getTemplate } from '../lib/templates/catalog';
import {
  moveSection,
  reorderSections,
  sectionPlan,
  sectionsOf,
  toggleSection,
} from '../lib/templates/blueprint';
import { MUSIC_CATEGORIES, TRACKS, musicEngine, recommendedTrackFor } from '../lib/music';
import { prepareImage, cropToAspect } from '../lib/image';
import { DesignControls } from '../components/editor/DesignControls';
import { dataUrlToBlob, uploadMedia } from '../lib/remote';
import { qrDataUrl, downloadDataUrl } from '../lib/qr';
import { AI_ENDPOINT_CONTRACT, aiConfig, isAiConfigured, runAiTask, type AiTask } from '../lib/ai';
import type {
  Invitation,
  InvitationContent,
  PhotoKey,
  QuizConfig,
  SectionId,
  ValidationErrors,
} from '../lib/types';
import { defaultQuiz, isVintageTvId } from '../lib/templates/experiences';
import { formatLongDate } from '../lib/format';
import '../styles/editor-extra.css';

type EditorTab = 'content' | 'design' | 'program' | 'media' | 'music' | 'share';

const TABS: { id: EditorTab; label: string }[] = [
  { id: 'content', label: 'Kontent' },
  { id: 'design', label: 'Dizayn' },
  { id: 'program', label: 'Dastur' },
  { id: 'media', label: 'Media' },
  { id: 'music', label: 'Musiqa' },
  { id: 'share', label: 'Ulashish' },
];

interface FieldProps {
  label: string;
  htmlFor?: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}

function Field({ label, htmlFor, hint, error, children }: FieldProps) {
  return (
    <div className="field">
      <label className="field__label" htmlFor={htmlFor}>
        {label}
      </label>
      {children}
      {error ? <span className="field__error">{error}</span> : null}
      {hint && !error ? <span className="field__hint">{hint}</span> : null}
    </div>
  );
}

export function EditorPage() {
  const { id } = useParams<{ id: string }>();
  const {
    findInvitation,
    updateInvitation,
    setStatus,
    saving,
    lastSavedAt,
    invitations,
    templates,
    account,
    pushToCloud,
    saveNow,
  } = useStudio();

  const source = id ? findInvitation(id) : undefined;
  const [activeTab, setActiveTab] = useState<EditorTab>('content');
  const [zoom, setZoom] = useState(1);
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [showScene, setShowScene] = useState(false);
  const [publishOpen, setPublishOpen] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [galleryBusy, setGalleryBusy] = useState(false);
  const [qr, setQr] = useState<string | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [aiOpen, setAiOpen] = useState(false);
  const [aiTask, setAiTask] = useState<AiTask>('message');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiResult, setAiResult] = useState<string | null>(null);
  const [dragSection, setDragSection] = useState<SectionId | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);
  const reduced = useReducedMotion();

  const { value: draft, commit, undo, redo, canUndo, canRedo } = useHistory<Invitation | null>(
    source ?? null,
  );

  /**
   * True while the editor holds changes the store has not written yet.
   * `updatedAt` is set by the store itself, so it never counts as user work.
   */
  const dirty = useMemo(() => {
    if (!draft || !source) return false;
    const { updatedAt: _draftStamp, ...draftBody } = draft;
    const { updatedAt: _sourceStamp, ...sourceBody } = source;
    return JSON.stringify(draftBody) !== JSON.stringify(sourceBody);
  }, [draft, source]);

  const errors: ValidationErrors = useMemo(
    () => (draft ? validateInvitation(draft) : {}),
    [draft],
  );
  const errorCount = Object.keys(errors).length;

  const flash = useCallback((message: string) => {
    setToast(message);
    if (toastTimer.current !== null) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  useEffect(
    () => () => {
      if (toastTimer.current !== null) window.clearTimeout(toastTimer.current);
      musicEngine.pause();
    },
    [],
  );

  const update = useCallback(
    (updater: (invitation: Invitation) => Invitation) => {
      if (!draft) return;
      const next = updater(draft);
      commit(next);
      updateInvitation(draft.id, () => next);
    },
    [draft, commit, updateInvitation],
  );

  const setContent = useCallback(
    <K extends keyof InvitationContent>(key: K, value: InvitationContent[K]) => {
      update((invitation) => ({
        ...invitation,
        content: { ...invitation.content, [key]: value },
      }));
    },
    [update],
  );

  /** Click a printed line in the preview → the matching field is focused. */
  const handlePick = useCallback((field: string) => {
    setActiveTab('content');
    // The panel re-renders after the tab switch, so focus on the next tick.
    window.setTimeout(() => {
      const element = document.getElementById(field) as HTMLInputElement | HTMLTextAreaElement | null;
      if (!element) return;
      element.scrollIntoView({ block: 'center', behavior: 'smooth' });
      element.focus({ preventScroll: true });
    }, 90);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const modifier = event.metaKey || event.ctrlKey;
      if (!modifier) return;
      const key = event.key.toLowerCase();
      if (key === 'z') {
        event.preventDefault();
        if (event.shiftKey) redo();
        else undo();
      } else if (key === 's') {
        event.preventDefault();
        saveNow();
        flash('Saqlandi.');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [undo, redo, flash, saveNow]);

  const slug = draft?.slug ?? '';
  useEffect(() => {
    let active = true;
    if (!slug) return;
    qrDataUrl(`${window.location.origin}/i/${slug}`, 320)
      .then((value) => {
        if (active) setQr(value);
      })
      .catch(() => setQr(null));
    return () => {
      active = false;
    };
  }, [slug]);

  /** Bounded styling controls write into `design.custom`. */
  const setDesignCustom = useCallback(
    (patch: Partial<NonNullable<Invitation['design']['custom']>>) => {
      update((invitation) => ({
        ...invitation,
        design: {
          ...invitation.design,
          custom: { ...(invitation.design.custom ?? {}), ...patch },
        },
      }));
    },
    [update],
  );

  /** Edits the four-question quiz of the interactive story template. */
  const setQuiz = useCallback(
    (updater: (quiz: QuizConfig) => QuizConfig) => {
      update((invitation) => ({
        ...invitation,
        content: {
          ...invitation.content,
          quiz: updater(invitation.content.quiz ?? defaultQuiz()),
        },
      }));
    },
    [update],
  );

  const setGallery = useCallback(
    (gallery: string[]) => setContent('gallery', gallery),
    [setContent],
  );

  if (!draft) {
    return (
      <div className="page page-head">
        <Seo title="Loyiha topilmadi — Taklifnoma Studio" />
        <span className="eyebrow">Loyiha</span>
        <h1 className="display display--lg">Loyiha topilmadi</h1>
        <p className="lede">
          Bu loyiha o&apos;chirilgan yoki havola noto&apos;g&apos;ri. Loyihalar ro&apos;yxatidan
          yangisini tanlang.
        </p>
        <Link to="/boshqaruv" className="btn" style={{ marginTop: 20 }}>
          Loyihalarim
        </Link>
      </div>
    );
  }

  const template = getTemplate(draft.templateId) ?? templates[0];
  const category = template ? getCategory(template.category) : getCategory('boshqa');
  const isVintageTv = isVintageTvId(draft.templateId);
  const quizDraft: QuizConfig = draft.content.quiz ?? defaultQuiz();
  const publicUrl = `${window.location.origin}/i/${draft.slug}`;
  const invitationErrors = errors;

  const handlePublish = () => {
    if (!isPublishable(draft)) {
      setActiveTab('content');
      flash("Nashr etishdan oldin majburiy maydonlarni to'ldiring.");
      return;
    }
    const publishedAt = new Date().toISOString();
    setStatus(draft.id, 'published');
    commit({ ...draft, status: 'published', publishedAt });
    setPublishOpen(true);
    // A signed-in host gets a really reachable link: push the published row so
    // another device can open it. A failure is shown, never hidden.
    if (account) {
      void pushToCloud(draft.id, { status: 'published', publishedAt }).then((message) => {
        if (message) flash(`Havola bulutga yuklanmadi: ${message}`);
      });
    }
  };

  const handleUnpublish = () => {
    setStatus(draft.id, 'draft');
    commit({ ...draft, status: 'draft', publishedAt: null });
    flash('Havola vaqtincha yopildi.');
  };

  const uploadPhoto = async (file: File, slot: PhotoKey) => {
    try {
      const dataUrl = await prepareImage(file, 1400, 0.8);
      // Signed in: the photo goes to Supabase Storage so guests on other
      // devices can see it. Failure falls back to the local copy.
      let src = dataUrl;
      let stored = false;
      if (account) {
        try {
          const blob = dataUrlToBlob(dataUrl);
          src = await uploadMedia(
            account.id,
            `${draft?.id ?? 'inv'}-${slot}-${Date.now()}.jpg`,
            blob,
          );
          stored = true;
        } catch {
          src = dataUrl;
        }
      }
      update((invitation) => ({
        ...invitation,
        design: { ...invitation.design, photos: { ...invitation.design.photos, [slot]: src } },
      }));
      setUploadError(null);
      flash(stored ? 'Rasm bulutga yuklandi.' : 'Rasm yuklandi.');
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : "Rasm yuklanmadi.");
    }
  };

  const addGalleryPhotos = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const existing = draft?.content.gallery ?? [];
    const room = 8 - existing.length;
    if (room <= 0) {
      setUploadError('Galereyaga ko‘pi bilan 8 ta surat sig‘adi.');
      return;
    }
    setGalleryBusy(true);
    setUploadError(null);
    const added: string[] = [];
    for (const file of Array.from(files).slice(0, room)) {
      try {
        const dataUrl = await prepareImage(file, 1400, 0.8);
        added.push(await cropToAspect(dataUrl, 4 / 5, 1000));
      } catch (error) {
        setUploadError(error instanceof Error ? error.message : 'Surat yuklanmadi.');
      }
    }
    if (added.length > 0) setGallery([...existing, ...added]);
    setGalleryBusy(false);
  };

  const replaceGalleryPhoto = async (file: File | undefined, index: number) => {
    if (!file) return;
    setGalleryBusy(true);
    setUploadError(null);
    try {
      const dataUrl = await prepareImage(file, 1400, 0.8);
      const cropped = await cropToAspect(dataUrl, 4 / 5, 1000);
      const gallery = [...(draft?.content.gallery ?? [])];
      gallery[index] = cropped;
      setGallery(gallery);
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : 'Surat almashtirilmadi.');
    } finally {
      setGalleryBusy(false);
    }
  };

  const moveGalleryPhoto = (index: number, direction: -1 | 1) => {
    const gallery = [...(draft?.content.gallery ?? [])];
    const target = index + direction;
    if (target < 0 || target >= gallery.length) return;
    const [item] = gallery.splice(index, 1);
    gallery.splice(target, 0, item);
    setGallery(gallery);
  };

  const removeGalleryPhoto = (index: number) => {
    setGallery((draft?.content.gallery ?? []).filter((_, i) => i !== index));
  };

  const cropSlot = async (slot: PhotoKey) => {
    const current = draft?.design.photos[slot];
    if (!current) return;
    setUploadError(null);
    try {
      const aspect = slot === 'secondary' ? 4 / 3 : slot === 'portrait' ? 4 / 5 : 3 / 4;
      const cropped = await cropToAspect(current, aspect, 1200);
      update((invitation) => ({
        ...invitation,
        design: {
          ...invitation.design,
          photos: { ...invitation.design.photos, [slot]: cropped },
        },
      }));
      flash('Surat kadrga moslandi.');
    } catch {
      setUploadError('Suratni kesib bo‘lmadi.');
    }
  };

  const toggleTrack = async (trackId: string) => {
    if (playingId === trackId) {
      musicEngine.pause();
      setPlayingId(null);
      return;
    }
    const started = await musicEngine.play(trackId, draft.music.volume);
    setPlayingId(started ? trackId : null);
    if (!started) flash("Brauzer ovozni blokladi. Yana bir marta bosing.");
  };

  const runAi = async (task: AiTask) => {
    setAiTask(task);
    setAiLoading(true);
    setAiError(null);
    setAiResult(null);
    try {
      const text = await runAiTask(task, {
        eventTitle: draft.content.eventTitle,
        category: category.name,
        names: `${draft.content.firstName} ${draft.content.secondName}`.trim(),
        tone: 'iliq',
        existing:
          task === 'improve'
            ? draft.content.message
            : task === 'translate-ru'
              ? draft.content.messageRu || draft.content.message
              : task === 'translate-en'
                ? draft.content.messageEn || draft.content.message
                : task === 'translate-uz'
                  ? draft.content.message
                  : draft.content.message,
      });
      setAiResult(text);
    } catch (error) {
      setAiError(error instanceof Error ? error.message : "AI xatosi.");
    } finally {
      setAiLoading(false);
    }
  };

  const applyAi = () => {
    if (!aiResult) return;
    if (aiTask === 'message' || aiTask === 'improve') setContent('message', aiResult);
    else if (aiTask === 'translate-ru') setContent('messageRu', aiResult);
    else if (aiTask === 'translate-en') setContent('messageEn', aiResult);
    else if (aiTask === 'translate-uz') setContent('message', aiResult);
    flash('Matn maydonga qo`llandi.');
    setAiOpen(false);
  };

  return (
    <div className="editor">
      <Seo title={`${draft.title} — Taklifnoma Studio`} />

      <header className="editor__bar">
        <div className="editor__bar-left">
          <Link to="/boshqaruv" className="icon-btn" aria-label="Loyihalarga qaytish">
            <Icon name="arrow-left" size={17} />
          </Link>
          <div className="editor__title">
            <input
              className="editor__title-input"
              value={draft.title}
              onChange={(event) =>
                update((invitation) => ({ ...invitation, title: event.target.value }))
              }
              aria-label="Loyiha nomi"
            />
            <span className="editor__save">
              <span
                className={`status-dot${draft.status === 'published' ? ' status-dot--live' : ''}`}
              />
              {draft.status === 'published' ? 'Nashr etilgan' : 'Qoralama'}
              <span className="editor__save-sep">·</span>
              {saving
                ? 'Saqlanmoqda…'
                : dirty
                  ? 'Saqlanmagan o‘zgarish'
                  : lastSavedAt
                    ? 'Saqlandi'
                    : 'Avtomatik saqlash'}
            </span>
          </div>
        </div>

        <div className="editor__bar-right">
          <button
            type="button"
            className="btn btn--secondary btn--sm editor__save-btn"
            onClick={() => {
              saveNow();
              flash('Saqlandi.');
            }}
            disabled={!dirty && Boolean(lastSavedAt)}
            title="Qo‘lda saqlash (Ctrl+S)"
          >
            <Icon name="check" size={14} />
            Saqlash
          </button>
          <div className="editor__history">
            <button
              type="button"
              className="icon-btn"
              onClick={undo}
              disabled={!canUndo}
              aria-label="Orqaga qaytarish"
              title="Bekor qilish (Ctrl+Z)"
            >
              <Icon name="undo" size={16} />
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={redo}
              disabled={!canRedo}
              aria-label="Qayta bajarish"
              title="Qayta bajarish"
            >
              <Icon name="redo" size={16} />
            </button>
          </div>
          <a href={`/i/${draft.slug}?preview=1`} target="_blank" rel="noreferrer" className="btn btn--secondary btn--sm">
            <Icon name="eye" size={14} />
            Ko&apos;rish
          </a>
          {draft.status === 'published' ? (
            <button type="button" className="btn btn--secondary btn--sm" onClick={handleUnpublish}>
              Yopish
            </button>
          ) : (
            <button type="button" className="btn btn--sm" onClick={handlePublish}>
              Nashr etish
            </button>
          )}
        </div>
      </header>

      <div className="editor__body">
        <aside className="editor__panel scroll-thin">
          <div className="seg seg--panel">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`seg__item${activeTab === tab.id ? ' is-active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {errorCount > 0 ? (
            <div className="editor__alert" role="status">
              <Icon name="alert" size={15} />
              <span>
                {errorCount} ta maydon to&apos;ldirilmagan. Nashr etish uchun ularni to&apos;ldiring.
              </span>
            </div>
          ) : null}

          {activeTab === 'content' ? (
            <div className="editor__section">
              <Field label="Tadbir nomi" htmlFor="eventTitle" error={invitationErrors.eventTitle}>
                <input
                  id="eventTitle"
                  className={`input${invitationErrors.eventTitle ? ' input--error' : ''}`}
                  value={draft.content.eventTitle}
                  onChange={(event) => setContent('eventTitle', event.target.value)}
                />
              </Field>

              <div className="grid-2">
                <Field label="Birinchi ism" htmlFor="firstName" error={invitationErrors.firstName}>
                  <input
                    id="firstName"
                    className={`input${invitationErrors.firstName ? ' input--error' : ''}`}
                    value={draft.content.firstName}
                    onChange={(event) => setContent('firstName', event.target.value)}
                  />
                </Field>
                <Field label="Ikkinchi ism" htmlFor="secondName">
                  <input
                    id="secondName"
                    className="input"
                    value={draft.content.secondName}
                    onChange={(event) => setContent('secondName', event.target.value)}
                  />
                </Field>
              </div>

              <div className="grid-2">
                <Field label="Birinchi oila" htmlFor="firstParents">
                  <input
                    id="firstParents"
                    className="input"
                    value={draft.content.firstParents}
                    onChange={(event) => setContent('firstParents', event.target.value)}
                  />
                </Field>
                <Field label="Ikkinchi oila" htmlFor="secondParents">
                  <input
                    id="secondParents"
                    className="input"
                    value={draft.content.secondParents}
                    onChange={(event) => setContent('secondParents', event.target.value)}
                  />
                </Field>
              </div>

              <div className="grid-2">
                <Field label="Sana" htmlFor="dateISO" error={invitationErrors.dateISO}>
                  <input
                    id="dateISO"
                    type="date"
                    className={`input${invitationErrors.dateISO ? ' input--error' : ''}`}
                    value={draft.content.dateISO}
                    onChange={(event) => setContent('dateISO', event.target.value)}
                  />
                </Field>
                <Field label="Vaqt" htmlFor="timeText" error={invitationErrors.timeText}>
                  <input
                    id="timeText"
                    className={`input${invitationErrors.timeText ? ' input--error' : ''}`}
                    placeholder="18:00"
                    value={draft.content.timeText}
                    onChange={(event) => setContent('timeText', event.target.value)}
                  />
                </Field>
              </div>

              <Field label="Joy nomi" htmlFor="venue" error={invitationErrors.venue}>
                <input
                  id="venue"
                  className={`input${invitationErrors.venue ? ' input--error' : ''}`}
                  value={draft.content.venue}
                  onChange={(event) => setContent('venue', event.target.value)}
                />
              </Field>

              <Field label="Manzil" htmlFor="address" hint="Shahar, ko'cha va uy raqami">
                <input
                  id="address"
                  className="input"
                  value={draft.content.address}
                  onChange={(event) => setContent('address', event.target.value)}
                />
              </Field>

              <Field
                label="Taklif matni"
                htmlFor="message"
                error={invitationErrors.message}
                hint={`${draft.content.message.length}/900 belgi`}
              >
                <textarea
                  id="message"
                  className={`textarea${invitationErrors.message ? ' textarea--error' : ''}`}
                  value={draft.content.message}
                  rows={5}
                  onChange={(event) => setContent('message', event.target.value)}
                />
              </Field>

              <div className="grid-2">
                <Field label="Marosim" htmlFor="ceremony" hint="Masalan: Nikoh marosimi">
                  <input
                    id="ceremony"
                    className="input"
                    value={draft.content.ceremony ?? ''}
                    onChange={(event) => setContent('ceremony', event.target.value)}
                  />
                </Field>
                <Field label="Ziyofat" htmlFor="reception" hint="Masalan: Kechki ziyofat">
                  <input
                    id="reception"
                    className="input"
                    value={draft.content.reception ?? ''}
                    onChange={(event) => setContent('reception', event.target.value)}
                  />
                </Field>
              </div>

              <Field
                label="Yakuniy so‘z"
                htmlFor="closing"
                hint="Sahifa oxirida ko‘rinadigan qisqa minnatdorchilik."
              >
                <textarea
                  id="closing"
                  className="textarea"
                  rows={2}
                  value={draft.content.closing ?? ''}
                  onChange={(event) => setContent('closing', event.target.value)}
                />
              </Field>

              {isVintageTv ? (
                <div className="quiz-editor">
                  <div className="quiz-editor__head">
                    <span className="eyebrow">Interaktiv televizor</span>
                    <label className="quiz-editor__toggle">
                      <input
                        type="checkbox"
                        checked={quizDraft.enabled}
                        onChange={(event) =>
                          setQuiz((quiz) => ({ ...quiz, enabled: event.target.checked }))
                        }
                      />
                      <span>Mehmonlarga 4 savol berilsin</span>
                    </label>
                  </div>
                  <p className="field__hint">
                    Mehmon ekranni yoqqach savollar chiqadi. Har savolga 2–4 javob yozing;
                    bo‘sh javob ko‘rsatilmaydi.
                  </p>

                  <Field label="Kirish matni" htmlFor="quiz-intro">
                    <textarea
                      id="quiz-intro"
                      className="textarea"
                      rows={2}
                      value={quizDraft.intro}
                      onChange={(event) =>
                        setQuiz((quiz) => ({ ...quiz, intro: event.target.value }))
                      }
                    />
                  </Field>

                  {quizDraft.questions.map((question, questionIndex) => (
                    <div className="quiz-editor__q" key={question.id}>
                      <span className="quiz-editor__num">Savol {questionIndex + 1}</span>
                      <input
                        className="input"
                        aria-label={`Savol ${questionIndex + 1} matni`}
                        value={question.text}
                        onChange={(event) =>
                          setQuiz((quiz) => ({
                            ...quiz,
                            questions: quiz.questions.map((entry, index) =>
                              index === questionIndex
                                ? { ...entry, text: event.target.value }
                                : entry,
                            ),
                          }))
                        }
                      />
                      <div className="grid-2">
                        {[0, 1, 2, 3].map((optionIndex) => (
                          <input
                            key={optionIndex}
                            className="input"
                            aria-label={`Savol ${questionIndex + 1}, javob ${optionIndex + 1}`}
                            placeholder={`Javob ${optionIndex + 1}`}
                            value={question.options[optionIndex] ?? ''}
                            onChange={(event) =>
                              setQuiz((quiz) => ({
                                ...quiz,
                                questions: quiz.questions.map((entry, index) => {
                                  if (index !== questionIndex) return entry;
                                  const options = Array.from(
                                    { length: 4 },
                                    (_, slot) => entry.options[slot] ?? '',
                                  );
                                  options[optionIndex] = event.target.value;
                                  return { ...entry, options };
                                }),
                              }))
                            }
                          />
                        ))}
                      </div>
                    </div>
                  ))}

                  <div className="grid-2">
                    <Field label="Natija sarlavhasi" htmlFor="quiz-result-title">
                      <input
                        id="quiz-result-title"
                        className="input"
                        value={quizDraft.resultTitle}
                        onChange={(event) =>
                          setQuiz((quiz) => ({ ...quiz, resultTitle: event.target.value }))
                        }
                      />
                    </Field>
                    <Field label="Natija izohi" htmlFor="quiz-result-note">
                      <input
                        id="quiz-result-note"
                        className="input"
                        value={quizDraft.resultNote}
                        onChange={(event) =>
                          setQuiz((quiz) => ({ ...quiz, resultNote: event.target.value }))
                        }
                      />
                    </Field>
                  </div>
                </div>
              ) : null}

              <button
                type="button"
                className="ai-trigger"
                onClick={() => setAiOpen((value) => !value)}
              >
                <Icon name="sparkles" size={16} />
                <span>AI yordamchi bilan matn yozish</span>
                <Icon name="chevron-down" size={14} />
              </button>

              {aiOpen ? (
                <div className="ai-panel">
                  {!isAiConfigured() ? (
                    <>
                      <div className="ai-panel__state">
                        <Icon name="lock" size={16} />
                        <div>
                          <strong>AI provayderi ulanmagan</strong>
                          <p>
                            Kalitlar brauzerga yozilmaydi. Serverdagi proksi manzilini{' '}
                            <code>VITE_AI_ENDPOINT</code> o&apos;zgaruvchisiga qo&apos;ying.
                          </p>
                        </div>
                      </div>
                      <pre className="ai-panel__contract">{AI_ENDPOINT_CONTRACT}</pre>
                      <p className="field__hint">
                        Provayder: {aiConfig().model}. Batafsil: README → «AI yordamchi».
                      </p>
                    </>
                  ) : (
                    <>
                      <div className="ai-panel__actions">
                        {(
                          [
                            { id: 'message', label: 'Matn yozish' },
                            { id: 'improve', label: 'Sayqallash' },
                            { id: 'description', label: 'Tavsif' },
                            { id: 'translate-ru', label: 'Ruscha' },
                            { id: 'translate-en', label: 'Inglizcha' },
                          ] as { id: AiTask; label: string }[]
                        ).map((action) => (
                          <button
                            key={action.id}
                            type="button"
                            className={`chip${aiTask === action.id ? ' is-active' : ''}`}
                            onClick={() => runAi(action.id)}
                            disabled={aiLoading}
                          >
                            {action.label}
                          </button>
                        ))}
                      </div>
                      {aiLoading ? (
                        <div className="ai-panel__loading">
                          <span className="spinner" /> Yozilmoqda…
                        </div>
                      ) : null}
                      {aiError ? <p className="field__error">{aiError}</p> : null}
                      {aiResult ? (
                        <div className="ai-panel__result">
                          <p>{aiResult}</p>
                          <div className="ai-panel__result-actions">
                            <button type="button" className="btn btn--sm" onClick={applyAi}>
                              Qo&apos;llash
                            </button>
                            <button
                              type="button"
                              className="btn btn--secondary btn--sm"
                              onClick={() => setAiResult(null)}
                            >
                              O&apos;chirish
                            </button>
                          </div>
                        </div>
                      ) : null}
                    </>
                  )}
                </div>
              ) : null}

              <Field label="Dress code" htmlFor="dressCode">
                <input
                  id="dressCode"
                  className="input"
                  value={draft.content.dressCode}
                  onChange={(event) => setContent('dressCode', event.target.value)}
                />
              </Field>

              <details className="editor__details">
                <summary>To&apos;yona (ixtiyoriy)</summary>
                <Field label="Qabul qiluvchi" htmlFor="giftHolder">
                  <input
                    id="giftHolder"
                    className="input"
                    value={draft.content.giftHolder ?? ''}
                    onChange={(event) => setContent('giftHolder', event.target.value)}
                    placeholder="Karta egasining ismi"
                  />
                </Field>
                <Field label="Karta raqami" htmlFor="giftCard">
                  <input
                    id="giftCard"
                    className="input"
                    value={draft.content.giftCard ?? ''}
                    onChange={(event) => setContent('giftCard', event.target.value)}
                    placeholder="8600 0000 0000 0000"
                    inputMode="numeric"
                  />
                </Field>
                <Field label="Izoh" htmlFor="giftNote">
                  <input
                    id="giftNote"
                    className="input"
                    value={draft.content.giftNote ?? ''}
                    onChange={(event) => setContent('giftNote', event.target.value)}
                    placeholder="Masalan: gul va sovg'alarsiz"
                  />
                </Field>
                <p className="field__hint">
                  Karta raqami bo&apos;sh bo&apos;lsa, to&apos;yona bo&apos;limi taklifnomada
                  umuman ko&apos;rinmaydi.
                </p>
              </details>

              <details className="editor__details">
                <summary>Tillar bo&apos;yicha matn (qo&apos;lda)</summary>
                <Field label="Rus tilidagi matn" htmlFor="messageRu">
                  <textarea
                    id="messageRu"
                    className="textarea"
                    rows={3}
                    value={draft.content.messageRu}
                    onChange={(event) => setContent('messageRu', event.target.value)}
                  />
                </Field>
                <Field label="Ingliz tilidagi matn" htmlFor="messageEn">
                  <textarea
                    id="messageEn"
                    className="textarea"
                    rows={3}
                    value={draft.content.messageEn}
                    onChange={(event) => setContent('messageEn', event.target.value)}
                  />
                </Field>
                <p className="field__hint">
                  Tarjima avtomatik emas. Maydon bo&apos;sh bo&apos;lsa, mehmon o&apos;zbek
                  tilidagi matnni ko&apos;radi.
                </p>
              </details>
            </div>
          ) : null}

          {activeTab === 'design' ? (
            <div className="editor__section">
              <Field
                label="Shablon"
                htmlFor="template-switch"
                hint="Butun shablonni almashtiradi: kompozitsiya, palitra va tipografiya yangilanadi. Matn, sana va mehmonlar saqlanadi."
              >
                <div className="select-wrap">
                  <select
                    id="template-switch"
                    className="select"
                    value={draft.templateId}
                    onChange={(event) => {
                      const next = getTemplate(event.target.value);
                      if (!next) return;
                      update((invitation) => ({
                        ...invitation,
                        templateId: next.id,
                        design: {
                          ...invitation.design,
                          layout: next.layout,
                          palette: next.palette,
                          font: next.font,
                        },
                      }));
                      flash(`«${next.name}» shabloni qo'llandi.`);
                    }}
                  >
                    {templates.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name} — {getCategory(item.category).name}
                      </option>
                    ))}
                  </select>
                </div>
              </Field>

              <Field label="Kompozitsiya">
                <div className="layout-pick">
                  {LAYOUT_OPTIONS.map((layout) => (
                    <button
                      key={layout.id}
                      type="button"
                      className={`layout-pick__item${
                        draft.design.layout === layout.id ? ' is-active' : ''
                      }`}
                      onClick={() =>
                        update((invitation) => ({
                          ...invitation,
                          design: { ...invitation.design, layout: layout.id },
                        }))
                      }
                    >
                      {layout.name}
                    </button>
                  ))}
                </div>
              </Field>

              <Field label="Tipografiya">
                <div className="select-wrap">
                  <select
                    className="select"
                    value={draft.design.font}
                    onChange={(event) =>
                      update((invitation) => ({
                        ...invitation,
                        design: {
                          ...invitation.design,
                          font: event.target.value as typeof invitation.design.font,
                        },
                      }))
                    }
                  >
                    {FONT_OPTIONS.map((font) => (
                      <option key={font.id} value={font.id}>
                        {font.label}
                      </option>
                    ))}
                  </select>
                </div>
                <span className="field__hint">
                  {FONTS[draft.design.font]?.note ?? 'Klassik serif'}
                </span>
              </Field>

              <Field label="Palitra">
                <div className="palette-grid">
                  {PALETTE_LIST.map((palette) => (
                    <button
                      key={palette.id}
                      type="button"
                      className={`palette${draft.design.palette.id === palette.id ? ' is-active' : ''}`}
                      onClick={() =>
                        update((invitation) => ({
                          ...invitation,
                          design: { ...invitation.design, palette },
                        }))
                      }
                      aria-pressed={draft.design.palette.id === palette.id}
                    >
                      <span className="palette__chips">
                        <span style={{ background: palette.paper }} />
                        <span style={{ background: palette.accent }} />
                        <span style={{ background: palette.ink }} />
                      </span>
                      <span className="palette__name">{palette.name}</span>
                    </button>
                  ))}
                </div>
              </Field>

              <div className="suggest-block">
                <span className="field__label">Tavsiya etilgan uyg&apos;unliklar</span>
                {PALETTE_SUGGESTIONS.map((suggestion) => (
                  <div key={suggestion.label} className="suggest-row">
                    <span>{suggestion.label}</span>
                    <div className="suggest-row__chips">
                      {suggestion.paletteIds.map((paletteId) => {
                        const palette = PALETTE_LIST.find((item) => item.id === paletteId);
                        if (!palette) return null;
                        return (
                          <button
                            key={paletteId}
                            type="button"
                            title={palette.name}
                            className="chip-swatch"
                            style={{ background: palette.accent }}
                            onClick={() =>
                              update((invitation) => ({
                                ...invitation,
                                design: { ...invitation.design, palette },
                              }))
                            }
                            aria-label={`${palette.name} palitrasini qo'llash`}
                          />
                        );
                      })}
                    </div>
                  </div>
                ))}
                <p className="field__hint">
                  Bu tavsiyalar mahalliy ro&apos;yxatdan olinadi, AI ishlatilmaydi.
                </p>
              </div>

              <hr className="rule" />
              <span className="field__label">Nozik sozlash</span>
              <DesignControls design={draft.design} onChange={setDesignCustom} />

              <Field label="Ochilish effekti">
                <div className="select-wrap">
                  <select
                    className="select"
                    value={draft.threeD}
                    onChange={(event) =>
                      update((invitation) => ({
                        ...invitation,
                        threeD: event.target.value as typeof invitation.threeD,
                      }))
                    }
                  >
                    {THREE_D_OPTIONS.map((option) => (
                      <option key={option.id} value={option.id}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
                <span className="field__hint">
                  {THREE_D_OPTIONS.find((option) => option.id === draft.threeD)?.note}
                </span>
              </Field>

              <label className="checkbox">
                <input
                  type="checkbox"
                  checked={draft.design.ornament}
                  onChange={(event) =>
                    update((invitation) => ({
                      ...invitation,
                      design: { ...invitation.design, ornament: event.target.checked },
                    }))
                  }
                />
                Bezak elementlarini ko&apos;rsatish (uzuklar, chiziqlar)
              </label>

              <Field
                label="Sahifa bo‘limlari"
                hint="Tartib va ko‘rinish mehmon sahifasida ham aynan shunday bo‘ladi."
              >
                <div className="section-manager">
                  {sectionPlan(draft).map((section, index, all) => (
                    <div
                      key={section.id}
                      className={`section-row${section.enabled ? '' : ' is-off'}${
                        dragSection === section.id ? ' is-dragging' : ''
                      }`}
                      draggable
                      onDragStart={(event) => {
                        setDragSection(section.id);
                        event.dataTransfer.effectAllowed = 'move';
                        event.dataTransfer.setData('text/plain', section.id);
                      }}
                      onDragOver={(event) => {
                        event.preventDefault();
                        event.dataTransfer.dropEffect = 'move';
                      }}
                      onDrop={(event) => {
                        event.preventDefault();
                        const from = (dragSection ??
                          event.dataTransfer.getData('text/plain')) as SectionId | null;
                        if (from && from !== section.id) {
                          update((invitation) => ({
                            ...invitation,
                            design: {
                              ...invitation.design,
                              sections: reorderSections(
                                sectionsOf(invitation.design),
                                from,
                                section.id,
                              ),
                            },
                          }));
                        }
                        setDragSection(null);
                      }}
                      onDragEnd={() => setDragSection(null)}
                    >
                      <span className="section-row__grip" aria-hidden="true">
                        ⋮⋮
                      </span>
                      <label className="checkbox section-row__check">
                        <input
                          type="checkbox"
                          checked={section.enabled}
                          onChange={() =>
                            update((invitation) => ({
                              ...invitation,
                              design: {
                                ...invitation.design,
                                sections: toggleSection(
                                  sectionsOf(invitation.design),
                                  section.id,
                                ),
                              },
                            }))
                          }
                        />
                        <span className="section-row__text">
                          <strong>{section.label}</strong>
                          <small>{section.description}</small>
                        </span>
                      </label>
                      <div className="section-row__move">
                        <button
                          type="button"
                          className="icon-btn"
                          aria-label={`${section.label} — yuqoriga`}
                          disabled={index === 0}
                          onClick={() =>
                            update((invitation) => ({
                              ...invitation,
                              design: {
                                ...invitation.design,
                                sections: moveSection(
                                  sectionsOf(invitation.design),
                                  section.id,
                                  -1,
                                ),
                              },
                            }))
                          }
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          className="icon-btn"
                          aria-label={`${section.label} — pastga`}
                          disabled={index === all.length - 1}
                          onClick={() =>
                            update((invitation) => ({
                              ...invitation,
                              design: {
                                ...invitation.design,
                                sections: moveSection(
                                  sectionsOf(invitation.design),
                                  section.id,
                                  1,
                                ),
                              },
                            }))
                          }
                        >
                          ↓
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </Field>

              {draft.threeD !== 'none' ? (
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  onClick={() => setShowScene(true)}
                  disabled={reduced}
                >
                  <Icon name="book" size={15} />
                  {reduced ? 'Harakat kamaytirilgan rejim' : '3D ochilishni sinash'}
                </button>
              ) : null}
            </div>
          ) : null}

          {activeTab === 'program' ? (
            <div className="editor__section">
              <div className="editor__section-head">
                <span className="field__label">Marosim dasturi</span>
                <button
                  type="button"
                  className="btn btn--ghost btn--sm"
                  onClick={() =>
                    update((invitation) => ({
                      ...invitation,
                      content: {
                        ...invitation.content,
                        program: [
                          ...invitation.content.program,
                          {
                            id: `p_${Math.random().toString(36).slice(2, 8)}`,
                            time: '',
                            title: '',
                          },
                        ],
                      },
                    }))
                  }
                >
                  <Icon name="plus" size={13} />
                  Qo&apos;shish
                </button>
              </div>

              {draft.content.program.length === 0 ? (
                <p className="field__hint">Dastur bo&apos;sh. «Qo&apos;shish» orqali bosqichlarni kiriting.</p>
              ) : null}

              <div className="program-list">
                {draft.content.program.map((item, index) => (
                  <div key={item.id} className="program-row">
                    <input
                      className="input program-row__time"
                      value={item.time}
                      placeholder="18:00"
                      aria-label={`${index + 1}-bosqich vaqti`}
                      onChange={(event) =>
                        update((invitation) => ({
                          ...invitation,
                          content: {
                            ...invitation.content,
                            program: invitation.content.program.map((entry) =>
                              entry.id === item.id ? { ...entry, time: event.target.value } : entry,
                            ),
                          },
                        }))
                      }
                    />
                    <input
                      className="input"
                      value={item.title}
                      placeholder="Bosqich nomi"
                      aria-label={`${index + 1}-bosqich nomi`}
                      onChange={(event) =>
                        update((invitation) => ({
                          ...invitation,
                          content: {
                            ...invitation.content,
                            program: invitation.content.program.map((entry) =>
                              entry.id === item.id ? { ...entry, title: event.target.value } : entry,
                            ),
                          },
                        }))
                      }
                    />
                    <button
                      type="button"
                      className="icon-btn"
                      aria-label="Bosqichni o'chirish"
                      onClick={() =>
                        update((invitation) => ({
                          ...invitation,
                          content: {
                            ...invitation.content,
                            program: invitation.content.program.filter(
                              (entry) => entry.id !== item.id,
                            ),
                          },
                        }))
                      }
                    >
                      <Icon name="close" size={15} />
                    </button>
                  </div>
                ))}
              </div>

              <hr className="rule" />

              <div className="editor__section-head">
                <span className="field__label">Aloqa uchun</span>
                <button
                  type="button"
                  className="btn btn--ghost btn--sm"
                  onClick={() =>
                    update((invitation) => ({
                      ...invitation,
                      content: {
                        ...invitation.content,
                        contacts: [
                          ...invitation.content.contacts,
                          { id: `c_${Math.random().toString(36).slice(2, 8)}`, name: '', phone: '' },
                        ],
                      },
                    }))
                  }
                >
                  <Icon name="plus" size={13} />
                  Qo&apos;shish
                </button>
              </div>

              {draft.content.contacts.map((contact) => (
                <div key={contact.id} className="program-row">
                  <input
                    className="input"
                    value={contact.name}
                    placeholder="Ism"
                    aria-label="Aloqa ismi"
                    onChange={(event) =>
                      update((invitation) => ({
                        ...invitation,
                        content: {
                          ...invitation.content,
                          contacts: invitation.content.contacts.map((entry) =>
                            entry.id === contact.id ? { ...entry, name: event.target.value } : entry,
                          ),
                        },
                      }))
                    }
                  />
                  <input
                    className="input"
                    value={contact.phone}
                    placeholder="+998 90 000 00 00"
                    aria-label="Telefon raqami"
                    onChange={(event) =>
                      update((invitation) => ({
                        ...invitation,
                        content: {
                          ...invitation.content,
                          contacts: invitation.content.contacts.map((entry) =>
                            entry.id === contact.id ? { ...entry, phone: event.target.value } : entry,
                          ),
                        },
                      }))
                    }
                  />
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label="Aloqani o'chirish"
                    onClick={() =>
                      update((invitation) => ({
                        ...invitation,
                        content: {
                          ...invitation.content,
                          contacts: invitation.content.contacts.filter(
                            (entry) => entry.id !== contact.id,
                          ),
                        },
                      }))
                    }
                  >
                    <Icon name="close" size={15} />
                  </button>
                </div>
              ))}
            </div>
          ) : null}

          {activeTab === 'media' ? (
            <div className="editor__section">
              <p className="field__hint">
                Suratlar brauzerda 1400px gacha kichraytiriladi va shu qurilmada saqlanadi. Yirik
                fayllar xotira chegarasiga yaqinlashtirishi mumkin.
              </p>

              {uploadError ? <p className="field__error">{uploadError}</p> : null}

              {(
                [
                  { key: 'cover', label: 'Asosiy surat' },
                  { key: 'portrait', label: 'Portret' },
                  { key: 'secondary', label: 'Qo\'shimcha detal' },
                ] as { key: PhotoKey; label: string }[]
              ).map((slot) => (
                <div key={slot.key} className="media-slot">
                  <div className="media-slot__preview">
                    {draft.design.photos[slot.key] ? (
                      <img src={draft.design.photos[slot.key]} alt="" />
                    ) : (
                      <span className="media-slot__empty">
                        <Icon name="image" size={18} />
                        Standart surat
                      </span>
                    )}
                  </div>
                  <div className="media-slot__body">
                    <span className="field__label">{slot.label}</span>
                    <div className="media-slot__actions">
                      <label className="btn btn--secondary btn--sm">
                        <Icon name="upload" size={13} />
                        Yuklash
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="visually-hidden"
                          onChange={(event) => {
                            const file = event.target.files?.[0];
                            if (file) void uploadPhoto(file, slot.key);
                            event.target.value = '';
                          }}
                        />
                      </label>
                      {draft.design.photos[slot.key] ? (
                        <>
                          <button
                            type="button"
                            className="btn btn--ghost btn--sm"
                            onClick={() => void cropSlot(slot.key)}
                            title="Suratni ramka nisbatiga kesish"
                          >
                            Kadrlash
                          </button>
                          <button
                            type="button"
                            className="btn btn--ghost btn--sm"
                            onClick={() =>
                              update((invitation) => ({
                                ...invitation,
                                design: {
                                  ...invitation.design,
                                  photos: { ...invitation.design.photos, [slot.key]: '' },
                                },
                              }))
                            }
                          >
                            Olib tashlash
                          </button>
                        </>
                      ) : null}
                    </div>
                  </div>
                </div>
              ))}

              <hr className="rule" />

              <Field
                label={`Galereya — ${(draft.content.gallery ?? []).length}/8 surat`}
                hint="Har bir surat 4:5 nisbatda kesiladi. Tartibni o‘q bilan o‘zgartiring."
              >
                {(draft.content.gallery ?? []).length > 0 ? (
                  <ol className="gallery-grid">
                    {(draft.content.gallery ?? []).map((src, index, all) => (
                      <li className="gallery-card" key={`${index}-${src.slice(-16)}`}>
                        <img src={src} alt={`Galereya surati ${index + 1}`} />
                        <div className="gallery-card__tools">
                          <button
                            type="button"
                            className="icon-btn"
                            aria-label={`${index + 1}-suratni chapga surish`}
                            disabled={index === 0}
                            onClick={() => moveGalleryPhoto(index, -1)}
                          >
                            <Icon name="arrow-left" size={13} />
                          </button>
                          <button
                            type="button"
                            className="icon-btn"
                            aria-label={`${index + 1}-suratni o‘ngga surish`}
                            disabled={index === all.length - 1}
                            onClick={() => moveGalleryPhoto(index, 1)}
                          >
                            <Icon name="arrow-right" size={13} />
                          </button>
                          <label className="icon-btn gallery-card__replace" title="Almashtirish">
                            <Icon name="upload" size={13} />
                            <span className="visually-hidden">Suratni almashtirish</span>
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              className="visually-hidden"
                              onChange={(event) => {
                                void replaceGalleryPhoto(event.target.files?.[0], index);
                                event.target.value = '';
                              }}
                            />
                          </label>
                          <button
                            type="button"
                            className="icon-btn"
                            aria-label={`${index + 1}-suratni o‘chirish`}
                            onClick={() => removeGalleryPhoto(index)}
                          >
                            <Icon name="close" size={13} />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p className="field__hint">
                    Hali surat yo‘q. Galereya mehmon sahifasida taklif matnidan keyin chiqadi.
                  </p>
                )}

                <label className="btn btn--secondary btn--sm gallery-add">
                  <Icon name="plus" size={13} />
                  {galleryBusy ? 'Yuklanmoqda…' : 'Surat qo‘shish'}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    className="visually-hidden"
                    disabled={galleryBusy || (draft.content.gallery ?? []).length >= 8}
                    onChange={(event) => {
                      void addGalleryPhotos(event.target.files);
                      event.target.value = '';
                    }}
                  />
                </label>
              </Field>

              <hr className="rule" />

              <Field
                label="Video (scroll)"
                hint="To‘g‘ridan-to‘g‘ri .mp4 yoki .webm havolasi. Video sahifada o‘zi boshlanmaydi: blok ekranga kelganda o‘ynaydi, scroll to‘xtasa pauza bo‘ladi. Harakatni kamaytirish rejimida faqat surat ko‘rinadi."
              >
                <input
                  className="input"
                  id="film-src"
                  value={draft.design.film?.src ?? ''}
                  placeholder="https://…/taklifnoma.mp4"
                  onChange={(event) =>
                    update((invitation) => ({
                      ...invitation,
                      design: {
                        ...invitation.design,
                        film: { ...(invitation.design.film ?? { caption: '' }), src: event.target.value },
                      },
                    }))
                  }
                />
              </Field>

              <Field label="Video izohi">
                <input
                  className="input"
                  id="film-caption"
                  value={draft.design.film?.caption ?? ''}
                  placeholder="Masalan: Bizning birinchi raqsimiz"
                  onChange={(event) =>
                    update((invitation) => ({
                      ...invitation,
                      design: {
                        ...invitation.design,
                        film: { ...(invitation.design.film ?? { src: '' }), caption: event.target.value },
                      },
                    }))
                  }
                />
              </Field>

              {draft.design.film?.src ? (
                <div className="inline-notice">
                  <Icon name="check" size={14} />
                  <span>
                    Video qo‘shildi. Ko‘rinishi uchun «Dizayn → Sahifa bo‘limlari»da «Video
                    (scroll)» yoqilgan bo‘lishi kerak.
                  </span>
                </div>
              ) : null}

              <p className="field__hint">
                Video fayl sifatida yuklanmaydi — faqat havola saqlanadi. Yirik videoni hostingga
                (masalan, o‘z serveringiz yoki media xizmatingizga) joylab, havolasini kiriting;
                shunda brauzer xotirasi to‘lmaydi va mehmon sahifasi tez ochiladi.
              </p>

              <hr className="rule" />
              <p className="field__hint">
                Mehmonlar yuklagan surat emas, siz tanlagan surat ko&apos;rinadi. Suratlar 3D
                konvert kartasi va sahifalariga ham qo&apos;llanadi.
              </p>
            </div>
          ) : null}

          {activeTab === 'music' ? (
            <div className="editor__section">
              <div className="music-head">
                <span className="field__label">Musiqa tanlash</span>
                <span className="small">
                  {TRACKS.length} ta trek · 6 turkum ·{' '}
                  <a className="link-underline" href="/musiqa">
                    tinglash xonasi
                  </a>
                </span>
              </div>

              <div className="tracks">
                {MUSIC_CATEGORIES.map((category) => (
                  <div key={category.id} className="tracks__group">
                    <div className="tracks__group-head">
                      <span className="tracks__group-title">{category.label}</span>
                      <span className="tracks__group-note">{category.note}</span>
                    </div>
                    {TRACKS.filter((track) => track.category === category.id).map((track) => (
                  <div
                    key={track.id}
                    className={`track${draft.music.trackId === track.id ? ' is-selected' : ''}`}
                  >
                    <button
                      type="button"
                      className="track__play"
                      onClick={() => void toggleTrack(track.id)}
                      aria-label={
                        playingId === track.id ? `${track.title}ni to'xtatish` : `${track.title}ni eshitish`
                      }
                    >
                      <Icon name={playingId === track.id ? 'pause' : 'play'} size={14} />
                    </button>
                    <div className="track__body">
                      <span className="track__title">
                        {track.title}
                        {track.id === recommendedTrackFor(draft.templateId) ? (
                          <span className="track__pick">Tavsiya</span>
                        ) : null}
                      </span>
                      <span className="track__meta">
                        {track.subtitle} · {track.mood}
                      </span>
                    </div>
                    <button
                      type="button"
                      className={`chip${draft.music.trackId === track.id ? ' is-active' : ''}`}
                      onClick={() =>
                        update((invitation) => ({
                          ...invitation,
                          music: { ...invitation.music, trackId: track.id },
                        }))
                      }
                    >
                      {draft.music.trackId === track.id ? 'Tanlangan' : 'Tanlash'}
                    </button>
                  </div>
                    ))}
                  </div>
                ))}
              </div>

              <Field label={`Ovoz balandligi — ${Math.round(draft.music.volume * 100)}%`}>
                <input
                  type="range"
                  className="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={draft.music.volume}
                  onChange={(event) => {
                    const volume = Number(event.target.value);
                    musicEngine.setVolume(volume);
                    update((invitation) => ({
                      ...invitation,
                      music: { ...invitation.music, volume },
                    }));
                  }}
                />
              </Field>

              <label className="checkbox">
                <input
                  type="checkbox"
                  checked={draft.music.enabled}
                  onChange={(event) =>
                    update((invitation) => ({
                      ...invitation,
                      music: { ...invitation.music, enabled: event.target.checked },
                    }))
                  }
                />
                Mehmon sahifasida musiqa boshqaruvi ko&apos;rinsin
              </label>

              <div className="note-box">
                <Icon name="alert" size={15} />
                <p>
                  Brauzerlar ovozni faqat foydalanuvchi harakatidan keyin boshlaydi. Shu sababli
                  musiqa «Konvertni ochish» bosilganda qo&apos;yiladi, avtomatik emas.
                </p>
              </div>
              <p className="field__hint">
                Barcha treklar brauzerda sintezlanadi (Web Audio) — mualliflik huquqi bilan
                cheklangan tijoriy qo&apos;shiqlar ishlatilmaydi.
              </p>
            </div>
          ) : null}

          {activeTab === 'share' ? (
            <div className="editor__section">
              <div className="share-status">
                <div>
                  <span className={`tag ${draft.status === 'published' ? 'tag--green' : ''}`}>
                    <span
                      className={`status-dot${draft.status === 'published' ? ' status-dot--live' : ''}`}
                    />
                    {draft.status === 'published' ? 'Nashr etilgan' : 'Qoralama'}
                  </span>
                  <p className="field__hint" style={{ marginTop: 8 }}>
                    {draft.status === 'published'
                      ? "Havola ochiq. Uni mehmonlarga yuborishingiz mumkin."
                      : "Havola hali ochilmagan. Mehmonlar qoralamani ko'ra olmaydi."}
                  </p>
                </div>
                {qr ? <img className="share-qr" src={qr} alt="Taklifnoma QR kodi" /> : null}
              </div>

              <Field label="Ommaviy havola" hint="Barcha mehmonlar uchun bir xil havola">
                <input className="input" readOnly value={publicUrl} onFocus={(event) => event.currentTarget.select()} />
              </Field>
              <div className="button-row">
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  onClick={() => {
                    void navigator.clipboard.writeText(publicUrl).then(
                      () => flash('Havola nusxalandi.'),
                      () => flash("Havolani nusxalab bo'lmadi."),
                    );
                  }}
                >
                  <Icon name="copy" size={14} />
                  Nusxalash
                </button>
                {qr ? (
                  <button
                    type="button"
                    className="btn btn--secondary btn--sm"
                    onClick={() => downloadDataUrl(qr, `${draft.slug}-qr.png`)}
                  >
                    <Icon name="download" size={14} />
                    QR yuklab olish
                  </button>
                ) : null}
                <Link to={`/boshqaruv/mehmonlar/${draft.id}`} className="btn btn--secondary btn--sm">
                  <Icon name="users" size={14} />
                  Mehmonlar
                </Link>
              </div>

              <div className="note-box">
                <Icon name="lock" size={15} />
                <p>
                  Havolani bilgan har qanday odam taklifnomani ocha oladi. Shaxsiy kuzatuv faqat
                  mehmonlarga alohida havola berilganda ishlaydi.
                </p>
              </div>

              <hr className="rule" />
              <dl className="share-facts">
                <div>
                  <dt>Slug</dt>
                  <dd>{draft.slug}</dd>
                </div>
                <div>
                  <dt>Sana</dt>
                  <dd>{formatLongDate(draft.content.dateISO)}</dd>
                </div>
                <div>
                  <dt>Ko&apos;rishlar</dt>
                  <dd>{draft.views.length}</dd>
                </div>
                <div>
                  <dt>RSVP</dt>
                  <dd>{draft.rsvps.length}</dd>
                </div>
              </dl>
            </div>
          ) : null}

          <div className="editor__panel-foot">
            <span className="small">
              {template ? getCategory(template.category).name : ''} · {invitations.length} loyiha
            </span>
          </div>
        </aside>

        <section className="editor__stage">
          <div className="editor__stage-bar">
            <div className="seg seg--sm">
              <button
                type="button"
                className={`icon-btn${device === 'desktop' ? ' is-active' : ''}`}
                onClick={() => setDevice('desktop')}
                aria-label="Kompyuter"
              >
                <Icon name="laptop" size={15} />
              </button>
              <button
                type="button"
                className={`icon-btn${device === 'mobile' ? ' is-active' : ''}`}
                onClick={() => setDevice('mobile')}
                aria-label="Telefon"
              >
                <Icon name="phone" size={15} />
              </button>
            </div>
            <span className="small editor__stage-hint">Jonli ko&apos;rinish · 820 × 1180</span>
            <div className="editor__zoom" role="group" aria-label="Masshtab">
              <button
                type="button"
                className="editor__zoom-btn"
                onClick={() => setZoom((value) => Math.max(0.6, Number((value - 0.1).toFixed(2))))}
                aria-label="Kichraytirish"
              >
                −
              </button>
              <button
                type="button"
                className="editor__zoom-value"
                onClick={() => setZoom(1)}
                title="Asl masshtabga qaytish"
              >
                {Math.round(zoom * 100)}%
              </button>
              <button
                type="button"
                className="editor__zoom-btn"
                onClick={() => setZoom((value) => Math.min(1.6, Number((value + 0.1).toFixed(2))))}
                aria-label="Kattalashtirish"
              >
                +
              </button>
            </div>
          </div>

          <div className={`editor__canvas editor__canvas--${device}`}>
            <div className="editor__zoombox" style={{ transform: `scale(${zoom})` }}>
              <ScaledFrame
                baseWidth={820}
                baseHeight={1180}
                maxWidth={device === 'mobile' ? 380 : 520}
                className="editor__frame"
              >
                <InvitationCanvas invitation={draft} qrSrc={qr ?? undefined} onPick={handlePick} />
              </ScaledFrame>
            </div>
          </div>
        </section>

        {/* Third column: the controls touched most often while looking at the
            preview. Long-form fields stay in the left tabs. */}
        <aside className="editor__inspect" aria-label="Tezkor sozlamalar">
          <div className="editor__inspect-head">
            <span className="eyebrow">Tezkor sozlash</span>
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={() => setActiveTab('design')}
            >
              Barchasi
            </button>
          </div>

          <div className="editor__inspect-group">
            <span className="field__label">Palitra</span>
            <div className="inspect-palettes">
              {PALETTE_LIST.map((palette) => (
                <button
                  key={palette.id}
                  type="button"
                  className={`inspect-palette${
                    draft.design.palette.id === palette.id ? ' is-active' : ''
                  }`}
                  title={palette.name}
                  aria-label={palette.name}
                  aria-pressed={draft.design.palette.id === palette.id}
                  onClick={() =>
                    update((invitation) => ({
                      ...invitation,
                      design: { ...invitation.design, palette },
                    }))
                  }
                >
                  <span style={{ background: palette.paper }} />
                  <span style={{ background: palette.ink }} />
                  <span style={{ background: palette.accent }} />
                </button>
              ))}
            </div>
          </div>

          <div className="editor__inspect-group">
            <span className="field__label">Shrift</span>
            <div className="inspect-seg">
              {FONT_OPTIONS.map((font) => (
                <button
                  key={font.id}
                  type="button"
                  className={draft.design.font === font.id ? 'is-active' : ''}
                  onClick={() =>
                    update((invitation) => ({
                      ...invitation,
                      design: {
                        ...invitation.design,
                        font: font.id as typeof invitation.design.font,
                      },
                    }))
                  }
                >
                  {font.label}
                </button>
              ))}
            </div>
          </div>

          <div className="editor__inspect-group">
            <span className="field__label">Kompozitsiya</span>
            <div className="select-wrap">
              <select
                className="select"
                value={draft.design.layout}
                onChange={(event) =>
                  update((invitation) => ({
                    ...invitation,
                    design: {
                      ...invitation.design,
                      layout: event.target.value as typeof invitation.design.layout,
                    },
                  }))
                }
                aria-label="Kompozitsiya"
              >
                {LAYOUT_OPTIONS.map((layout) => (
                  <option key={layout.id} value={layout.id}>
                    {layout.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="editor__inspect-group">
            <span className="field__label">Ochilish</span>
            <div className="select-wrap">
              <select
                className="select"
                value={draft.threeD}
                onChange={(event) =>
                  update((invitation) => ({
                    ...invitation,
                    threeD: event.target.value as typeof invitation.threeD,
                  }))
                }
                aria-label="Ochilish effekti"
              >
                {THREE_D_OPTIONS.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <label className="checkbox">
            <input
              type="checkbox"
              checked={draft.design.ornament}
              onChange={(event) =>
                update((invitation) => ({
                  ...invitation,
                  design: { ...invitation.design, ornament: event.target.checked },
                }))
              }
            />
            Bezak elementlari
          </label>

          <DesignControls design={draft.design} onChange={setDesignCustom} compact />

          <button
            type="button"
            className="btn btn--secondary btn--sm editor__inspect-music"
            onClick={() => setActiveTab('music')}
          >
            <Icon name="music" size={14} />
            {draft.music.enabled ? `Musiqa · ${draft.music.trackId ?? 'tanlanmagan'}` : 'Musiqa o‘chirilgan'}
          </button>
        </aside>
      </div>

      {toast ? <div className="toast">{toast}</div> : null}

      <Modal
        open={showScene}
        onClose={() => setShowScene(false)}
        title="3D ochilish"
        eyebrow={draft.threeD === 'book' ? 'Kitob' : 'Konvert'}
        size="lg"
      >
        <div className="scene-modal">
          <Suspense fallback={<div className="scene-modal__loading"><span className="spinner" /> 3D yuklanmoqda…</div>}>
            {draft.threeD === 'book' ? (
              <BookScene invitation={draft} opened page={1} quality={getQualityProfile()} />
            ) : (
              <EnvelopeScene invitation={draft} opened quality={getQualityProfile()} />
            )}
          </Suspense>
          <p className="field__hint">
            Bu — mehmon ko&apos;radigan ochilish effekti. «Harakatni kamaytirish» yoqilgan
            qurilmalarda taklifnoma to&apos;g&apos;ridan-to&apos;g&apos;ri ochiladi.
          </p>
        </div>
      </Modal>

      <Modal
        open={publishOpen}
        onClose={() => setPublishOpen(false)}
        title="Taklifnoma nashr etildi"
        eyebrow="Ulashish"
        size="sm"
        footer={
          <>
            <button type="button" className="btn btn--secondary" onClick={() => setPublishOpen(false)}>
              Yopish
            </button>
            <a href={`/i/${draft.slug}`} target="_blank" rel="noreferrer" className="btn">
              Havolani ochish
            </a>
          </>
        }
      >
        <div className="publish">
          {qr ? <img src={qr} alt="Taklifnoma QR kodi" className="publish__qr" /> : null}
          <p className="lede">Mehmonlar ushbu havola orqali taklifnomani ochadi:</p>
          <input className="input" readOnly value={publicUrl} onFocus={(event) => event.currentTarget.select()} />
          <button
            type="button"
            className="btn btn--secondary btn--block"
            onClick={() => {
              void navigator.clipboard.writeText(publicUrl).then(() => flash('Havola nusxalandi.'));
            }}
          >
            <Icon name="copy" size={14} />
            Havolani nusxalash
          </button>
          <p className="field__hint">
            Shaxsiy kuzatuv uchun har bir mehmonga alohida havola bering — «Mehmonlar» bo&apos;limi.
          </p>
        </div>
      </Modal>
    </div>
  );
}
