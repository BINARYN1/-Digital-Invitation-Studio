import {
  Suspense,
  cloneElement,
  isValidElement,
  lazy,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactElement,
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
  defaultDesign,
  applyTemplateToInvitation,
} from '../lib/invitation';
import { googleCalendarUrl, downloadIcs } from '../lib/event-timeline';
import { PALETTE_LIST, FONTS, getCategory, getTemplate } from '../lib/templates/catalog';
import {
  moveSection,
  reorderSections,
  sectionPlan,
  sectionsOf,
  toggleSection,
} from '../lib/templates/blueprint';
import {
  MUSIC_CATEGORIES,
  TRACKS,
  musicEngine,
  recommendedTrackFor,
  trackLengthLabel,
  trackRights,
} from '../lib/music';
import { MediaLibrary } from '../components/editor/MediaLibrary';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { getErrorMessage, reportError, withRetry } from '../lib/errors';
import {
  appendVersion,
  createSnapshot,
  hasUnpublishedChanges,
  nextPublishVersion,
  publishedSlugOf,
} from '../lib/publish';
import { migrateLegacyDataUrl } from '../lib/media';
import { ensureUniqueSlug } from '../lib/url-infrastructure';
import { DesignControls } from '../components/editor/DesignControls';
import { PersonalizationPanel } from '../components/editor/PersonalizationPanel';
import { SupportPanel } from '../components/editor/SupportPanel';
import { uploadMedia } from '../lib/remote';
import {
  copyText,
  downloadDataUrl,
  downloadSvg,
  qrDataUrl,
  qrSvg,
  safePublicInvitationUrl,
  telegramShareUrl,
  whatsappShareUrl,
} from '../lib/qr';
import { AiAssistant } from '../components/editor/AiAssistant';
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
import { fill, useLanguage } from '../lib/i18n';
import { trackProductEvent } from '../lib/product-analytics';
import type { IconName } from '../components/Icon';
import '../styles/editor-extra.css';
import '../styles/workspace.css';

type EditorTab = 'content' | 'design' | 'program' | 'media' | 'music' | 'share';

function autoInvitationTitle(content: InvitationContent): string {
  const parts = [content.firstName, content.secondName, content.eventTitle]
    .map((part) => (part ?? '').trim())
    .filter(Boolean);
  return parts.join(' — ');
}

const TABS: { id: EditorTab; label: 'edTabContent'|'edTabDesign'|'edTabProgram'|'edTabMedia'|'edTabMusic'|'edTabShare'; icon: IconName; hint: 'edHintContent'|'edHintDesign'|'edHintProgram'|'edHintMedia'|'edHintMusic'|'edHintShare' }[] = [
  { id: 'content', label: 'edTabContent', icon: 'type', hint: 'edHintContent' },
  { id: 'design', label: 'edTabDesign', icon: 'palette', hint: 'edHintDesign' },
  { id: 'program', label: 'edTabProgram', icon: 'list', hint: 'edHintProgram' },
  { id: 'media', label: 'edTabMedia', icon: 'image', hint: 'edHintMedia' },
  { id: 'music', label: 'edTabMusic', icon: 'music', hint: 'edHintMusic' },
  { id: 'share', label: 'edTabShare', icon: 'share', hint: 'edHintShare' },
];

/**
 * One collapsible card in the editing panel. Each group covers a single idea,
 * so a tab never shows a wall of fields at once.
 */
function Panel({
  title,
  icon,
  hint,
  defaultOpen = true,
  children,
}: {
  title: string;
  icon: IconName;
  hint?: string;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  return (
    <details className="ws-group" open={defaultOpen}>
      <summary className="ws-group__head">
        <span className="ws-group__icon">
          <Icon name={icon} size={14} />
        </span>
        <span className="ws-group__titles">
          <span className="ws-group__title">{title}</span>
          {hint ? <span className="ws-group__hint">{hint}</span> : null}
        </span>
        <Icon name="chevron-down" size={15} className="ws-group__chevron" />
      </summary>
      <div className="ws-group__body">{children}</div>
    </details>
  );
}

interface FieldProps {
  label: string;
  htmlFor?: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}

function Field({ label, htmlFor, hint, error, children }: FieldProps) {
  const errorId = htmlFor ? `${htmlFor}-error` : undefined;
  const hintId = htmlFor ? `${htmlFor}-hint` : undefined;
  const describedBy = error ? errorId : hint ? hintId : undefined;
  const control = isValidElement(children)
    ? cloneElement(children as ReactElement<Record<string, unknown>>, {
        'aria-invalid': error ? true : undefined,
        'aria-describedby': describedBy,
      })
    : children;
  return (
    <div className="field">
      <label className="field__label" htmlFor={htmlFor}>
        {label}
      </label>
      {control}
      {error ? (
        <span className="field__error" id={errorId} role="alert">
          {error}
        </span>
      ) : null}
      {hint && !error ? (
        <span className="field__hint" id={hintId}>
          {hint}
        </span>
      ) : null}
    </div>
  );
}

export function EditorPage() {
  const { language, tr } = useLanguage();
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
    cloudReady,
    pushToCloud,
    saveNow,
  } = useStudio();

  const source = id ? findInvitation(id) : undefined;
  const [activeTab, setActiveTab] = useState<EditorTab>('content');
  const [zoom, setZoom] = useState(1);
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [showScene, setShowScene] = useState(false);
  const [publishOpen, setPublishOpen] = useState(false);
  const [checkOpen, setCheckOpen] = useState(false);
  const [publishCloud, setPublishCloud] = useState<'idle' | 'saving' | 'saved' | 'failed' | 'local'>('idle');
  const [publishCloudError, setPublishCloudError] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [galleryBusy, setGalleryBusy] = useState(false);
  const [qr, setQr] = useState<string | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [musicPendingId, setMusicPendingId] = useState<string | null>(null);
  const [musicError, setMusicError] = useState<string | null>(null);
  const [musicNotice, setMusicNotice] = useState<string | null>(null);
  const [dragSection, setDragSection] = useState<SectionId | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);
  const editStarted = useRef(false);
  const manualTitleRef = useRef(false);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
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
    () => (draft ? validateInvitation(draft, language) : {}),
    [draft, language],
  );
  const errorCount = Object.keys(errors).length;

  /** Missing fields, with the tab and input that fix each one. */
  const issueList = useMemo(() => {
    if (!draft) return [];
    const meta: Record<string, { label: string; tab: EditorTab; target: string }> = {
      title: { label: tr('edTitleLabel'), tab: 'content', target: 'invitation-title' },
      eventTitle: { label: tr('edEventName'), tab: 'content', target: 'eventTitle' },
      firstName: { label: tr('edFirstName'), tab: 'content', target: 'firstName' },
      dateISO: { label: tr('edDate'), tab: 'content', target: 'dateISO' },
      timeText: { label: tr('edTime'), tab: 'content', target: 'timeText' },
      venue: { label: tr('edVenueName'), tab: 'content', target: 'venue' },
      message: { label: tr('edMessageLabel'), tab: 'content', target: 'message' },
    };
    return (Object.keys(errors) as (keyof ValidationErrors)[]).map((key) => ({
      key: String(key),
      message: errors[key] as string,
      ...(meta[key] ?? { label: String(key), tab: 'content' as EditorTab, target: 'eventTitle' }),
    }));
  }, [errors, draft, tr]);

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

  // The engine is the only source of truth for playback state. When a file
  // fails mid-play or the browser blocks it, the buttons and the message
  // follow the real result instead of a local guess.
  useEffect(
    () =>
      musicEngine.subscribe((state) => {
        setMusicPendingId((current) => (state.loading ? current : null));
        if (!state.loading) setPlayingId(state.playing ? state.trackId : null);
        setMusicError(state.error);
        setMusicNotice(state.notice);
      }),
    [],
  );

  const update = useCallback(
    (updater: (invitation: Invitation) => Invitation) => {
      if (!draft) return;
      if (!editStarted.current) {
        editStarted.current = true;
        trackProductEvent('edit_started', { route: 'editor' });
      }
      const next = updater(draft);
      commit(next);
      updateInvitation(draft.id, () => next);
    },
    [draft, commit, updateInvitation],
  );

  const setContent = useCallback(
    <K extends keyof InvitationContent>(key: K, value: InvitationContent[K]) => {
      update((invitation) => {
        const content: InvitationContent = { ...invitation.content, [key]: value };
        const next = { ...invitation, content };
        if (
          !manualTitleRef.current &&
          (key === 'firstName' || key === 'secondName' || key === 'eventTitle')
        ) {
          next.title = autoInvitationTitle(next.content);
        }
        return next;
      });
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

  /** Jump from the publish checklist to the field that needs work. */
  const goToIssue = useCallback((tab: EditorTab, target: string) => {
    setCheckOpen(false);
    setActiveTab(tab);
    window.setTimeout(() => {
      const element = document.getElementById(target) as HTMLElement | null;
      if (!element) return;
      element.scrollIntoView({ block: 'center', behavior: 'smooth' });
      element.focus({ preventScroll: true });
    }, 140);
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
        flash(tr('edSavedFlash'));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [undo, redo, flash, saveNow]);

  // A published project shares its live snapshot slug, not an edited draft slug.
  const publicUrl = draft ? safePublicInvitationUrl(publishedSlugOf(draft)) : null;
  const shareReady = Boolean(draft && draft.status === 'published' && publicUrl);

  // Keep the editor copy in step with a cloud row created after publishing,
  // otherwise the next edit would write a project without its remote id.
  useEffect(() => {
    if (!source?.remoteId || !draft || draft.remoteId === source.remoteId) return;
    commit({ ...draft, remoteId: source.remoteId }, { immediate: true });
  }, [source?.remoteId, draft, commit]);
  useEffect(() => {
    let active = true;
    if (!publicUrl || !shareReady) {
      setQr(null);
      return;
    }
    qrDataUrl(publicUrl, 512)
      .then((value) => {
        if (active) setQr(value);
      })
      .catch((error: unknown) => {
        reportError(error, { area: 'editor', action: 'qr-preview' });
        setQr(null);
      });
    return () => {
      active = false;
    };
  }, [publicUrl, shareReady]);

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

  const legacyMediaTried = useRef(false);

  // Move old base64 images out of the invitation JSON into the media library
  // (IndexedDB, or Supabase Storage when signed in). Runs once per editor mount.
  useEffect(() => {
    if (!draft || legacyMediaTried.current) return;
    const photoEntries = Object.entries(draft.design.photos).filter(([, value]) =>
      value.startsWith('data:image/'),
    ) as Array<[PhotoKey, string]>;
    const galleryEntries = (draft.content.gallery ?? [])
      .map((value, index) => ({ value, index }))
      .filter((entry) => entry.value.startsWith('data:image/'));
    if (photoEntries.length === 0 && galleryEntries.length === 0) {
      legacyMediaTried.current = true;
      return;
    }
    legacyMediaTried.current = true;
    let cancelled = false;
    void (async () => {
      const nextPhotos = { ...draft.design.photos };
      const nextGallery = [...(draft.content.gallery ?? [])];
      let moved = 0;
      let cloudWarning = false;
      const migrateOptions = {
        accountId: account?.id ?? null,
        invitationId: draft.id,
        onCloudError: () => {
          cloudWarning = true;
        },
      };
      for (const [key, value] of photoEntries) {
        try {
          const ref = await migrateLegacyDataUrl(value, `${draft.id}-${key}`, migrateOptions);
          if (cancelled) return;
          nextPhotos[key] = ref;
          moved += 1;
        } catch {
          // Leave an unreadable legacy value in place; validation will flag it.
        }
      }
      for (const entry of galleryEntries) {
        try {
          const ref = await migrateLegacyDataUrl(
            entry.value,
            `${draft.id}-gallery-${entry.index + 1}`,
            migrateOptions,
          );
          if (cancelled) return;
          nextGallery[entry.index] = ref;
          moved += 1;
        } catch {
          // Same as above.
        }
      }
      if (cancelled || moved === 0) return;
      update((invitation) => ({
        ...invitation,
        design: { ...invitation.design, photos: nextPhotos },
        content: { ...invitation.content, gallery: nextGallery },
      }));
      flash(
        `${moved} ta eski surat media kutubxonaga ko‘chirildi${
          cloudWarning ? ' (ba’zilari bulutga yuklanmadi)' : ''
        }.`,
      );
    })();
    return () => {
      cancelled = true;
    };
  }, [draft, account?.id, update, flash]);

  // If the host publishes locally and then signs in, upload that published
  // invitation once so the link really opens on the guest's phone.
  // Kept above the early return so hooks always run in the same order.
  useEffect(() => {
    if (!account || !cloudReady || !draft) return;
    if (draft.status !== 'published' || draft.remoteId) return;
    if (publishCloud !== 'local' && publishCloud !== 'idle') return;
    setPublishCloud('saving');
    setPublishCloudError(null);
    void pushToCloud(draft.id, {
      status: 'published',
      publishedAt: draft.publishedAt ?? new Date().toISOString(),
    }).then((message) => {
      if (message) {
        setPublishCloud('failed');
        setPublishCloudError(message);
      } else {
        setPublishCloud('saved');
      }
    });
  }, [account, cloudReady, draft, publishCloud, pushToCloud]);

  if (!draft) {
    return (
      <div className="page page-head">
        <Seo title={tr('edSeoNotFound')} noindex />
        <span className="eyebrow">{tr('edProjectEyebrow')}</span>
        <h1 className="display display--lg">{tr('edNotFound')}</h1>
        <p className="lede">{tr('edNotFoundDesc')}</p>
        <div className="notfound__actions" style={{ justifyContent: 'flex-start' }}>
          <Link to="/boshqaruv" className="btn">
            {tr('navProjects')}
          </Link>
          <Link to="/shablonlar" className="btn btn--secondary">
            {tr('navTemplates')}
          </Link>
        </div>
      </div>
    );
  }

  const template =
    templates.find((item) => item.id === draft.templateId) ??
    getTemplate(draft.templateId) ??
    templates[0];
  const category = template ? getCategory(template.category) : getCategory('boshqa');
  const isVintageTv = isVintageTvId(draft.templateId);
  const selectedTrack = TRACKS.find((track) => track.id === draft.music.trackId) ?? null;
  const quizDraft: QuizConfig = draft.content.quiz ?? defaultQuiz();
  const invitationErrors = errors;
  const shareTitle = draft.content.eventTitle
    ? `${draft.title} — ${draft.content.eventTitle}` : draft.title;
  const hasLiveUpdates = hasUnpublishedChanges(draft);
  const whatsappHref = publicUrl && shareReady ? whatsappShareUrl(publicUrl, shareTitle) : null;
  const telegramHref = publicUrl && shareReady ? telegramShareUrl(publicUrl, shareTitle) : null;

  const copyPublicLink = () => {
    if (!publicUrl || !shareReady) {
      flash(tr('edShareNotReady'));
      return;
    }
    void copyText(publicUrl).then((ok) => {
      flash(ok ? tr('edShareCopied') : tr('edShareCopyFailed'));
      if (ok) trackProductEvent('share_action', { source: 'editor-copy' });
    });
  };

  const downloadQrSvg = () => {
    if (!publicUrl || !shareReady) return;
    trackProductEvent('share_action', { source: 'editor-qr' });
    void qrSvg(publicUrl, 512)
      .then((svg) => {
        downloadSvg(svg, `${draft.slug}-qr.svg`);
        flash(tr('edShareQrSvg'));
      })
      .catch(() => flash(tr('edShareQrFailed')));
  };

  const cloudPublished = Boolean(account && cloudReady && draft.remoteId);
  const localOnly = draft.status === 'published' && !cloudPublished && publishCloud !== 'saved';

  const handlePublish = () => {
    trackProductEvent('publish_attempted', { route: 'editor' });
    if (!safePublicInvitationUrl(draft.slug)) {
      flash(tr('edShareBadSlug'));
      return;
    }
    if (!isPublishable(draft)) {
      setCheckOpen(true);
      return;
    }
    const publishedAt = new Date().toISOString();
    const firstPublish = !draft.publishedSnapshot && !draft.remoteId;
    const templateName = getTemplate(draft.templateId)?.name ?? '';
    const takenSlugs = new Set(
      invitations
        .filter((item) => item.id !== draft.id)
        .flatMap((item) =>
          item.publishedSnapshot?.slug ? [item.slug, item.publishedSnapshot.slug] : [item.slug],
        ),
    );
    const slugBase = [
      draft.content.firstName,
      draft.content.secondName,
      draft.content.eventTitle || templateName,
    ]
      .map((part) => part.trim())
      .filter(Boolean)
      .join(' ');
    const slug = firstPublish
      ? ensureUniqueSlug(slugBase || draft.title || templateName || 'taklifnoma', takenSlugs)
      : draft.slug;
    const version = nextPublishVersion(draft, slug);
    const snapshot = createSnapshot(draft, slug, version, publishedAt);
    const publishedDraft: Invitation = {
      ...draft,
      slug,
      status: 'published',
      publishedAt,
      publishedSnapshot: snapshot,
      revision: version,
      versions: appendVersion(draft, {
        version,
        publishedAt,
        title: draft.title,
        slug,
      }),
    };
    commit(publishedDraft);
    updateInvitation(draft.id, () => publishedDraft);
    setCheckOpen(false);
    setPublishOpen(true);
    setPublishCloudError(null);
    trackProductEvent('publish_completed', { result: account && cloudReady ? 'cloud-pending' : 'local' });
    // A signed-in host gets a really reachable link: push the published row so
    // another device can open it. A failure is shown, never hidden.
    if (account && cloudReady) {
      setPublishCloud('saving');
      void pushToCloud(draft.id, { status: 'published', publishedAt }).then((message) => {
        if (message) {
          setPublishCloud('failed');
          setPublishCloudError(message);
          flash(fill(tr('edLinkCloudFail'), { error: message }));
        } else {
          setPublishCloud('saved');
        }
      });
    } else {
      setPublishCloud('local');
    }
  };

  const handleUnpublish = () => {
    setStatus(draft.id, 'draft');
    commit({ ...draft, status: 'draft', publishedAt: null });
    setPublishCloud('idle');
    setPublishCloudError(null);
    flash(tr('edLinkClosed'));
    // Closing a hosted link must also close it in the cloud, not only here.
    if (account && cloudReady && draft.remoteId) {
      void pushToCloud(draft.id, { status: 'draft', publishedAt: null }).then((message) => {
        if (message) flash(fill(tr('edLinkCloudFail'), { error: message }));
      });
    }
  };

  const onTabKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    const keys = ['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft', 'Home', 'End'];
    if (!keys.includes(event.key)) return;
    event.preventDefault();
    let next = index;
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
      next = (index + 1) % TABS.length;
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
      next = (index - 1 + TABS.length) % TABS.length;
    } else if (event.key === 'Home') {
      next = 0;
    } else if (event.key === 'End') {
      next = TABS.length - 1;
    }
    setActiveTab(TABS[next].id);
    tabRefs.current[next]?.focus();
  };

  const uploadFilm = async (file: File) => {
    if (!draft) return;
    if (!/^video\/(mp4|webm)$/.test(file.type)) {
      setUploadError(tr('edUploadErrorMp4'));
      return;
    }
    if (file.size > 60 * 1024 * 1024) {
      setUploadError(tr('edUploadErrorSize'));
      return;
    }
    if (!account) {
      setUploadError(tr('edUploadErrorSignIn'));
      return;
    }
    setUploadError(null);
    setGalleryBusy(true);
    try {
      const extension = file.type === 'video/webm' ? 'webm' : 'mp4';
      const url = await withRetry(
        () =>
          uploadMedia(account.id, `film-${draft.id}-${Date.now()}.${extension}`, file),
        { attempts: 2, baseDelayMs: 900, context: { area: 'media', action: 'upload-film' } },
      );
      update((invitation) => ({
        ...invitation,
        design: {
          ...invitation.design,
          film: { ...(invitation.design.film ?? { caption: '' }), src: url },
        },
      }));
      flash(tr('edUploaded'));
    } catch (error) {
      reportError(error, { area: 'media', action: 'upload-film' });
      setUploadError(getErrorMessage(error, tr('edUploadError')));
    } finally {
      setGalleryBusy(false);
    }
  };

  const toggleTrack = async (trackId: string) => {
    if (playingId === trackId) {
      musicEngine.pause();
      setPlayingId(null);
      return;
    }
    if (musicPendingId === trackId) {
      musicEngine.pause();
      setMusicPendingId(null);
      return;
    }
    setMusicPendingId(trackId);
    setMusicError(null);
    const started = await musicEngine.play(trackId, draft.music.volume);
    setMusicPendingId(null);
    if (!started) {
      setPlayingId(null);
      setMusicError(musicEngine.lastError ?? "Bu trekni hozir ijro etib bo'lmadi.");
    }
  };

  const cloudNotice = localOnly ? (
    <div className="ws-alert" role="status">
      <Icon name="alert" size={15} />
      <div>
        <strong>{tr('edPublishLocalTitle')}</strong>
        <span>
          {publishCloud === 'saving'
            ? tr('edPublishCloudSaving')
            : publishCloud === 'failed'
              ? fill(tr('edPublishCloudFailed'), { error: publishCloudError ?? '' })
              : !account
                ? tr('edPublishLocalText')
                : !cloudReady
                  ? tr('edPublishCloudUnconfigured')
                  : tr('edPublishNotUploaded')}
        </span>
      </div>
      {!account ? (
        <Link to="/kirish" className="ws-alert__link">
          {tr('edPublishSignIn')}
        </Link>
      ) : null}
    </div>
  ) : null;

  return (
    <div className="editor">
      <Seo title={`${draft.title} — Taklifnoma Studio`} noindex />

      <header className="editor__bar">
        <SupportPanel
          onTicketUpdate={() => {}}
        />

      <div className="editor__bar-left">
          <Link to="/boshqaruv" className="icon-btn" aria-label={tr('edBackProjects')}>
            <Icon name="arrow-left" size={17} />
          </Link>
          <div className="editor__title">
            <input
              id="invitation-title"
              className="editor__title-input"
              value={draft.title}
              onChange={(event) => {
                manualTitleRef.current = true;
                update((invitation) => ({ ...invitation, title: event.target.value }));
              }}
              aria-label={tr('edTitleAria')}
              aria-invalid={Boolean(errors.title)}
            />
            <span className="editor__save">
              <span
                className={`ws-save${saving ? ' is-saving' : dirty ? ' is-dirty' : ''}`}
                role="status"
                aria-live="polite"
              >
                <Icon name={saving ? 'clock' : dirty ? 'edit' : 'check'} size={12} />
                <span>
                  {saving
                    ? tr('edSaving')
                    : dirty
                      ? tr('edUnsaved')
                      : lastSavedAt
                        ? fill(tr('edSavedAt'), { time: new Date(lastSavedAt).toLocaleTimeString(language === 'ru' ? 'ru-RU' : language === 'en' ? 'en-GB' : 'uz-UZ', { hour: '2-digit', minute: '2-digit' }) })
                        : tr('edAutosave')}
                </span>
              </span>
              <span className="editor__save-sep">·</span>
              <span>{draft.status === 'published' ? tr('edPublished') : tr('edDraft')}</span>
            </span>
          </div>
        </div>

        <div className="editor__bar-right">
          <button
            type="button"
            className="btn btn--secondary btn--sm editor__save-btn"
            onClick={() => {
              saveNow();
              flash(tr('edSavedFlash'));
            }}
            disabled={!dirty && Boolean(lastSavedAt)}
            title={tr('edSaveTitle')}
          >
            <Icon name="check" size={14} />
            <span>{tr('edSave')}</span>
          </button>
          <div className="editor__history">
            <button
              type="button"
              className="icon-btn"
              onClick={undo}
              disabled={!canUndo}
              aria-label={tr('edUndo')}
              title={tr('edUndoTitle')}
            >
              <Icon name="undo" size={16} />
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={redo}
              disabled={!canRedo}
              aria-label={tr('edRedo')}
              title={tr('edRedo')}
            >
              <Icon name="redo" size={16} />
            </button>
          </div>
          <a
            href={`/i/${encodeURIComponent(draft.slug)}?preview=1`}
            target="_blank"
            rel="noreferrer"
            className="btn btn--secondary btn--sm"
            onClick={() => {
              saveNow();
              trackProductEvent('preview_generated', { route: 'editor' });
            }}
          >
            <Icon name="eye" size={14} />
            {tr('edPreview')}
          </a>
          {draft.status === 'published' ? (
            <>
              {hasLiveUpdates ? (
                <button
                  type="button"
                  className="btn btn--sm ws-publish-btn"
                  onClick={() => setCheckOpen(true)}
                >
                  <Icon name="share" size={14} />
                  {tr('edRepublish')}
                </button>
              ) : null}
              <button type="button" className="btn btn--secondary btn--sm" onClick={handleUnpublish}>
                {tr('edUnpublish')}
              </button>
            </>
          ) : (
            <button
              type="button"
              className="btn btn--sm ws-publish-btn"
              onClick={() => setCheckOpen(true)}
            >
              <Icon name="share" size={14} />
              {tr('edPublish')}
            </button>
          )}
        </div>
      </header>

      <div className="editor__body">
        <aside className="editor__panel scroll-thin">
          <nav className="ws-nav" role="tablist" aria-label={tr('edPublishAria')}>
            {TABS.map((tab, index) => {
              const tabIssues = issueList.filter((issue) => issue.tab === tab.id).length;
              return (
                <button
                  key={tab.id}
                  ref={(node) => {
                    tabRefs.current[index] = node;
                  }}
                  type="button"
                  id={`editor-tab-${tab.id}`}
                  role="tab"
                  className={`ws-nav__item${activeTab === tab.id ? ' is-active' : ''}`}
                  aria-selected={activeTab === tab.id}
                  aria-controls={`editor-panel-${tab.id}`}
                  tabIndex={activeTab === tab.id ? 0 : -1}
                  onClick={() => setActiveTab(tab.id)}
                  onKeyDown={(event) => onTabKeyDown(event, index)}
                >
                  <Icon name={tab.icon} size={16} />
                  <span className="ws-nav__text">
                    <span className="ws-nav__label">{tr(tab.label)}</span>
                    <span className="ws-nav__hint">{tr(tab.hint)}</span>
                  </span>
                  {tabIssues > 0 ? <span className="ws-nav__badge">{tabIssues}</span> : null}
                </button>
              );
            })}
          </nav>

          <p className="field__hint" style={{ margin: '10px 14px 0' }}>
            {tr('edOnboarding')}
          </p>

          {errorCount > 0 ? (
            <div className="ws-alert" role="status">
              <Icon name="alert" size={15} />
              <div>
                <strong>{fill(tr('edErrorCount'), { count: errorCount })}</strong>
                <span>{tr('edFillBeforePublish')}</span>
              </div>
              <button type="button" className="ws-alert__link" onClick={() => setCheckOpen(true)}>
                {tr('edCheck')}
              </button>
            </div>
          ) : null}

          {activeTab === 'content' ? (
            <div
              className="editor__section"
              id="editor-panel-content"
              role="tabpanel"
              aria-labelledby="editor-tab-content"
            >
              <Panel title={tr('edMainInfo')} icon="type" hint={tr('edMainInfoHint')}>
              <Field label={tr('edEventName')} htmlFor="eventTitle" error={invitationErrors.eventTitle}>
                <input
                  id="eventTitle"
                  className={`input${invitationErrors.eventTitle ? ' input--error' : ''}`}
                  value={draft.content.eventTitle}
                  onChange={(event) => setContent('eventTitle', event.target.value)}
                />
              </Field>

              <div className="grid-2">
                <Field label={tr('edFirstName')} htmlFor="firstName" error={invitationErrors.firstName}>
                  <input
                    id="firstName"
                    className={`input${invitationErrors.firstName ? ' input--error' : ''}`}
                    value={draft.content.firstName}
                    onChange={(event) => setContent('firstName', event.target.value)}
                  />
                </Field>
                <Field label={tr('edSecondName')} htmlFor="secondName">
                  <input
                    id="secondName"
                    className="input"
                    value={draft.content.secondName}
                    onChange={(event) => setContent('secondName', event.target.value)}
                  />
                </Field>
              </div>

              <div className="grid-2">
                <Field label={tr('edFirstFamily')} htmlFor="firstParents">
                  <input
                    id="firstParents"
                    className="input"
                    value={draft.content.firstParents}
                    onChange={(event) => setContent('firstParents', event.target.value)}
                  />
                </Field>
                <Field label={tr('edSecondFamily')} htmlFor="secondParents">
                  <input
                    id="secondParents"
                    className="input"
                    value={draft.content.secondParents}
                    onChange={(event) => setContent('secondParents', event.target.value)}
                  />
                </Field>
              </div>
              </Panel>

              <Panel title={tr('edDateTime')} icon="calendar" hint={tr('edDateTimeHint')}>
              <div className="grid-2">
                <Field label={tr('edDate')} htmlFor="dateISO" error={invitationErrors.dateISO}>
                  <input
                    id="dateISO"
                    type="date"
                    className={`input${invitationErrors.dateISO ? ' input--error' : ''}`}
                    value={draft.content.dateISO}
                    onChange={(event) => setContent('dateISO', event.target.value)}
                  />
                </Field>
                <Field label={tr('edTime')} htmlFor="timeText" error={invitationErrors.timeText}>
                  <input
                    id="timeText"
                    className={`input${invitationErrors.timeText ? ' input--error' : ''}`}
                    placeholder="18:00"
                    value={draft.content.timeText}
                    onChange={(event) => setContent('timeText', event.target.value)}
                  />
                </Field>
              </div>

              <Field label={tr('edVenueName')} htmlFor="venue" error={invitationErrors.venue}>
                <input
                  id="venue"
                  className={`input${invitationErrors.venue ? ' input--error' : ''}`}
                  value={draft.content.venue}
                  onChange={(event) => setContent('venue', event.target.value)}
                />
              </Field>

              <Field label={tr('edAddress')} htmlFor="address" hint={tr('edAddressHint')}>
                <input
                  id="address"
                  className="input"
                  value={draft.content.address}
                  onChange={(event) => setContent('address', event.target.value)}
                />
              </Field>
              </Panel>

              <Panel title={tr('edMessageTitle')} icon="list" hint={tr('edMessageHint')}>
              <Field
                label={tr('edMessageLabel')}
                htmlFor="message"
                error={invitationErrors.message}
                hint={fill(tr('edChars'), { count: draft.content.message.length })}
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
                <Field label={tr('edCeremony')} htmlFor="ceremony" hint={tr('edCeremonyHint')}>
                  <input
                    id="ceremony"
                    className="input"
                    value={draft.content.ceremony ?? ''}
                    onChange={(event) => setContent('ceremony', event.target.value)}
                  />
                </Field>
                <Field label={tr('edReception')} htmlFor="reception" hint={tr('edReceptionHint')}>
                  <input
                    id="reception"
                    className="input"
                    value={draft.content.reception ?? ''}
                    onChange={(event) => setContent('reception', event.target.value)}
                  />
                </Field>
              </div>

              <Field
                label={tr('edFinalWord')}
                htmlFor="closing"
                hint={tr('edFinalWordHint')}
              >
                <textarea
                  id="closing"
                  className="textarea"
                  rows={2}
                  value={draft.content.closing ?? ''}
                  onChange={(event) => setContent('closing', event.target.value)}
                />
              </Field>
              </Panel>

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

                  <Field label={tr('edQuizIntro')} htmlFor="quiz-intro">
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

              <ErrorBoundary
                variant="section"
                context="editor-ai-assistant"
                title={tr('edAiError')}
                resetKeys={[draft.id]}
              >
              <AiAssistant
                categoryId={template.category}
                categoryLabel={category.name}
                eventTitle={draft.content.eventTitle}
                names={`${draft.content.firstName} ${draft.content.secondName}`.trim()}
                hosts={`${draft.content.firstParents ?? ''} ${draft.content.secondParents ?? ''}`.trim()}
                dateISO={draft.content.dateISO}
                timeText={draft.content.timeText}
                venue={draft.content.venue}
                message={draft.content.message}
                messageRu={draft.content.messageRu ?? ''}
                messageEn={draft.content.messageEn ?? ''}
                onApply={(field, value) => {
                  setContent(field, value);
                  flash(
                    field === 'message'
                      ? tr('edAiAppliedMain')
                      : field === 'messageRu'
                        ? tr('edAiAppliedRu')
                        : tr('edAiAppliedEn'),
                  );
                }}
              />
              </ErrorBoundary>

              <Panel
                title={tr('edPanelExtra')}
                icon="star"
                hint={tr('edPanelExtraHint')}
                defaultOpen={false}
              >
              <Field label={tr('edDressCode')} htmlFor="dressCode">
                <input
                  id="dressCode"
                  className="input"
                  value={draft.content.dressCode}
                  onChange={(event) => setContent('dressCode', event.target.value)}
                />
              </Field>

              <details className="editor__details">
                <summary>{tr('edGiftTitle')}</summary>
                <Field label={tr('edGiftHolder')} htmlFor="giftHolder">
                  <input
                    id="giftHolder"
                    className="input"
                    value={draft.content.giftHolder ?? ''}
                    onChange={(event) => setContent('giftHolder', event.target.value)}
                    placeholder={tr('edGiftHolderPlaceholder')}
                  />
                </Field>
                <Field label={tr('edGiftCard')} htmlFor="giftCard">
                  <input
                    id="giftCard"
                    className="input"
                    value={draft.content.giftCard ?? ''}
                    onChange={(event) => setContent('giftCard', event.target.value)}
                    placeholder="8600 0000 0000 0000"
                    inputMode="numeric"
                  />
                </Field>
                <Field label={tr('edGiftNote')} htmlFor="giftNote">
                  <input
                    id="giftNote"
                    className="input"
                    value={draft.content.giftNote ?? ''}
                    onChange={(event) => setContent('giftNote', event.target.value)}
                    placeholder={tr('edGiftNotePlaceholder')}
                  />
                </Field>
                <p className="field__hint">{tr('edGiftHint')}</p>
              </details>

              <details className="editor__details">
                <summary>{tr('edTranslationsTitle')}</summary>
                <Field label={tr('edMessageRu')} htmlFor="messageRu">
                  <textarea
                    id="messageRu"
                    className="textarea"
                    rows={3}
                    value={draft.content.messageRu}
                    onChange={(event) => setContent('messageRu', event.target.value)}
                  />
                </Field>
                <Field label={tr('edMessageEn')} htmlFor="messageEn">
                  <textarea
                    id="messageEn"
                    className="textarea"
                    rows={3}
                    value={draft.content.messageEn}
                    onChange={(event) => setContent('messageEn', event.target.value)}
                  />
                </Field>
                <p className="field__hint">{tr('edTranslationsHint')}</p>
              </details>
              </Panel>
            </div>
          ) : null}

          {activeTab === 'design' ? (
            <div
              className="editor__section"
              id="editor-panel-design"
              role="tabpanel"
              aria-labelledby="editor-tab-design"
            >
              <Panel title={tr('edPanelDesign')} icon="palette" hint={tr('edPanelDesignHint')}>
              <Field
                label={tr('edTemplateLabel')}
                htmlFor="template-switch"
                hint={tr('edTemplateHint')}
              >
                <div className="select-wrap">
                  <select
                    id="template-switch"
                    className="select"
                    value={draft.templateId}
                    onChange={(event) => {
                      const next =
                        templates.find((item) => item.id === event.target.value) ??
                        getTemplate(event.target.value);
                      if (!next) return;
                      update((invitation) => {
                        const applied = applyTemplateToInvitation(invitation, next);
                        if (isVintageTvId(invitation.templateId) && !isVintageTvId(next.id) && applied.content.quiz) {
                          const content = { ...applied.content };
                          delete content.quiz;
                          return { ...applied, content };
                        }
                        return applied;
                      });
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

              <Field label={tr('edLayout')}>
                <div className="layout-pick" role="group" aria-label={tr('edLayout')}>
                  {LAYOUT_OPTIONS.map((layout) => (
                    <button
                      key={layout.id}
                      type="button"
                      aria-pressed={draft.design.layout === layout.id}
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

              <Field label={tr('edTypography')} htmlFor="design-font">
                <div className="select-wrap">
                  <select
                    id="design-font"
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
                <div className="ws-type-sample" aria-label={tr('edFontSample')}>
                  <span className="ws-type-sample__eyebrow">{tr('edSample')}</span>
                  <span
                    className="ws-type-sample__names"
                    style={{ fontFamily: FONTS[draft.design.font]?.family }}
                  >
                    {draft.content.firstName || 'Ism'}
                    {draft.content.secondName ? ` va ${draft.content.secondName}` : ''}
                  </span>
                  <span
                    className="ws-type-sample__meta"
                    style={{ fontFamily: FONTS[draft.design.font]?.family }}
                  >
                    {formatLongDate(draft.content.dateISO, language)}
                  </span>
                </div>
              </Field>

              <Field label={tr('edPalette')}>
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
                <span className="field__label">{tr('edSuggestedPairs')}</span>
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
                            aria-label={fill(tr('edPaletteApply'), { name: palette.name })}
                          />
                        );
                      })}
                    </div>
                  </div>
                ))}
                <p className="field__hint">{tr('edSuggestedPairsHint')}</p>
              </div>
              </Panel>

              <Panel title={tr('edPanelFine')} icon="settings" hint={tr('edPanelFineHint')}>
              <DesignControls design={draft.design} onChange={setDesignCustom} />

              <PersonalizationPanel
                invitation={draft}
                onChange={setDesignCustom}
                onReset={() =>
                  update((invitation) => ({
                    ...invitation,
                    design:                   {...defaultDesign(
                        templates.find((item) => item.id === invitation.templateId) ??
                          getTemplate(invitation.templateId) ??
                          templates[0],
                      ),
                      photos: invitation.design.photos,
                      sections: invitation.design.sections,
                      film: invitation.design.film,
                      cinematic: invitation.design.cinematic,
                      custom: {},
                    },
                  }))
                }
              />

              <Field label={tr('edOpeningEffect')}>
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
                        {option.id === 'book'
                          ? tr('edOpenBook')
                          : option.id === 'envelope'
                            ? tr('edOpenEnvelope')
                            : tr('edOptNone')}
                      </option>
                    ))}
                  </select>
                </div>
                <span className="field__hint">
                  {draft.threeD === 'book'
                    ? tr('edThreeNoteBook')
                    : draft.threeD === 'envelope'
                      ? tr('edThreeNoteEnvelope')
                      : tr('edThreeNoteNone')}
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
                {tr('edOrnamentShow')}
              </label>
              </Panel>

              <Panel
                title={tr('edPagesTitle')}
                icon="list"
                hint={tr('edPagesHint')}
              >
              <Field label={tr('edPagesLabel')}>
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
                                sectionsOf(invitation.design, invitation.templateId),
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
                                  sectionsOf(invitation.design, invitation.templateId),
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
                                  sectionsOf(invitation.design, invitation.templateId),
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
                                  sectionsOf(invitation.design, invitation.templateId),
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
                  {reduced ? tr('edReducedMotion') : tr('edTry3d')}
                </button>
                              ) : null}
              </Panel>
            </div>
          ) : null}

          {activeTab === 'program' ? (
            <div
              className="editor__section"
              id="editor-panel-program"
              role="tabpanel"
              aria-labelledby="editor-tab-program"
            >
              <Panel title={tr('edProgramTitle')} icon="clock" hint={tr('edProgramHint')}>
              <div className="editor__section-head">
                <span className="field__label">{tr('edProgramTitle')}</span>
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
                  {tr('edAdd')}
                </button>
              </div>

              {draft.content.program.length === 0 ? (
                <p className="field__hint">{tr('edProgramEmpty')}</p>
              ) : null}

              <div className="program-list">
                {draft.content.program.map((item, index) => (
                  <div key={item.id} className="program-row program-row--detailed">
                    <div className="grid-2">
                      <input
                        className="input program-row__time"
                        value={item.time}
                        placeholder="18:00"
                        aria-label={fill(tr('edStepTimeAria'), { n: index + 1 })}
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
                        value={item.endTime ?? ''}
                        placeholder="19:00"
                        aria-label="Tugash vaqti"
                        onChange={(event) =>
                          update((invitation) => ({
                            ...invitation,
                            content: {
                              ...invitation.content,
                              program: invitation.content.program.map((entry) =>
                                entry.id === item.id ? { ...entry, endTime: event.target.value } : entry,
                              ),
                            },
                          }))
                        }
                      />
                    </div>
                    <input
                      className="input"
                      value={item.title}
                      placeholder={tr('edStepNamePlaceholder')}
                      aria-label={fill(tr('edStepNameAria'), { n: index + 1 })}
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
                    <div className="grid-2">
                      <input
                        className="input"
                        value={item.day ?? ''}
                        placeholder="1-kun"
                        aria-label="Tadbir kuni"
                        onChange={(event) =>
                          update((invitation) => ({
                            ...invitation,
                            content: {
                              ...invitation.content,
                              program: invitation.content.program.map((entry) =>
                                entry.id === item.id ? { ...entry, day: event.target.value } : entry,
                              ),
                            },
                          }))
                        }
                      />
                      <input
                        className="input"
                        value={item.icon ?? ''}
                        placeholder="ikonka (masalan: ring)"
                        aria-label="Bosqich ikonasi"
                        onChange={(event) =>
                          update((invitation) => ({
                            ...invitation,
                            content: {
                              ...invitation.content,
                              program: invitation.content.program.map((entry) =>
                                entry.id === item.id ? { ...entry, icon: event.target.value } : entry,
                              ),
                            },
                          }))
                        }
                      />
                    </div>
                    <select
                      className="select"
                      value={item.venueId ?? ''}
                      aria-label="Bosqich manzili"
                      onChange={(event) =>
                        update((invitation) => ({
                          ...invitation,
                          content: {
                            ...invitation.content,
                            program: invitation.content.program.map((entry) =>
                              entry.id === item.id ? { ...entry, venueId: event.target.value } : entry,
                            ),
                          },
                        }))
                      }
                    >
                      <option value="">Asosiy manzil</option>
                      {(draft.content.venues ?? []).map((venue) => (
                        <option key={venue.id} value={venue.id}>
                          {venue.name}
                        </option>
                      ))}
                    </select>
                    <textarea
                      className="textarea"
                      rows={2}
                      value={item.note ?? ''}
                      placeholder="Izoh"
                      aria-label="Izoh"
                      onChange={(event) =>
                        update((invitation) => ({
                          ...invitation,
                          content: {
                            ...invitation.content,
                            program: invitation.content.program.map((entry) =>
                              entry.id === item.id ? { ...entry, note: event.target.value } : entry,
                            ),
                          },
                        }))
                      }
                    />
                    <button
                      type="button"
                      className="icon-btn"
                      aria-label={tr('edDeleteStep')}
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
              </Panel>

              <Panel title="Manzillar" icon="map-pin" hint="Tadbir manzillari va xarita havolalari">
              <div className="editor__section-head">
                <span className="field__label">Manzillar</span>
                <button
                  type="button"
                  className="btn btn--ghost btn--sm"
                  onClick={() =>
                    update((invitation) => ({
                      ...invitation,
                      content: {
                        ...invitation.content,
                        venues: [
                          ...(invitation.content.venues ?? []),
                          {
                            id: `v_${Math.random().toString(36).slice(2, 8)}`,
                            name: '',
                            address: '',
                          },
                        ],
                      },
                    }))
                  }
                >
                  <Icon name="plus" size={13} /> Qo‘shish
                </button>
              </div>
              {(draft.content.venues ?? []).map((venue) => (
                <div key={venue.id} className="program-row program-row--detailed">
                  <input
                    className="input"
                    value={venue.name}
                    placeholder="Joy nomi"
                    onChange={(event) =>
                      update((invitation) => ({
                        ...invitation,
                        content: {
                          ...invitation.content,
                          venues: (invitation.content.venues ?? []).map((entry) =>
                            entry.id === venue.id ? { ...entry, name: event.target.value } : entry,
                          ),
                        },
                      }))
                    }
                  />
                  <input
                    className="input"
                    value={venue.address}
                    placeholder="Manzil"
                    onChange={(event) =>
                      update((invitation) => ({
                        ...invitation,
                        content: {
                          ...invitation.content,
                          venues: (invitation.content.venues ?? []).map((entry) =>
                            entry.id === venue.id ? { ...entry, address: event.target.value } : entry,
                          ),
                        },
                      }))
                    }
                  />
                  <div className="grid-2">
                    <input
                      className="input"
                      type="number"
                      step="any"
                      value={venue.lat ?? ''}
                      placeholder="Kenglik (lat)"
                      onChange={(event) =>
                        update((invitation) => ({
                          ...invitation,
                          content: {
                            ...invitation.content,
                            venues: (invitation.content.venues ?? []).map((entry) =>
                              entry.id === venue.id
                                ? { ...entry, lat: event.target.value ? Number(event.target.value) : undefined }
                                : entry,
                            ),
                          },
                        }))
                      }
                    />
                    <input
                      className="input"
                      type="number"
                      step="any"
                      value={venue.lng ?? ''}
                      placeholder="Uzunlik (lng)"
                      onChange={(event) =>
                        update((invitation) => ({
                          ...invitation,
                          content: {
                            ...invitation.content,
                            venues: (invitation.content.venues ?? []).map((entry) =>
                              entry.id === venue.id
                                ? { ...entry, lng: event.target.value ? Number(event.target.value) : undefined }
                                : entry,
                            ),
                          },
                        }))
                      }
                    />
                  </div>
                  <input
                    className="input"
                    value={venue.mapUrl ?? ''}
                    placeholder="Xarita havolasi (https://...)"
                    onChange={(event) =>
                      update((invitation) => ({
                        ...invitation,
                        content: {
                          ...invitation.content,
                          venues: (invitation.content.venues ?? []).map((entry) =>
                            entry.id === venue.id ? { ...entry, mapUrl: event.target.value } : entry,
                          ),
                        },
                      }))
                    }
                  />
                  <textarea
                    className="textarea"
                    rows={2}
                    value={venue.notes ?? ''}
                    placeholder="Izoh"
                    onChange={(event) =>
                      update((invitation) => ({
                        ...invitation,
                        content: {
                          ...invitation.content,
                          venues: (invitation.content.venues ?? []).map((entry) =>
                            entry.id === venue.id ? { ...entry, notes: event.target.value } : entry,
                          ),
                        },
                      }))
                    }
                  />
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label="Manzilni o‘chirish"
                    onClick={() =>
                      update((invitation) => ({
                        ...invitation,
                        content: {
                          ...invitation.content,
                          venues: (invitation.content.venues ?? []).filter(
                            (entry) => entry.id !== venue.id,
                          ),
                        },
                      }))
                    }
                  >
                    <Icon name="close" size={15} />
                  </button>
                </div>
              ))}
              </Panel>

              <Panel title={tr('edPanelContact')} icon="users" hint={tr('edPanelContactHint')}>
              <div className="editor__section-head">
                <span className="field__label">{tr('edContactFor')}</span>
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
                  {tr('edAdd')}
                </button>
              </div>

              {draft.content.contacts.map((contact) => (
                <div key={contact.id} className="program-row">
                  <input
                    className="input"
                    value={contact.name}
                    placeholder={tr('edContactName')}
                    aria-label={tr('edContactNameAria')}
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
                    aria-label={tr('edContactPhoneAria')}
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
                    aria-label={tr('edDeleteContact')}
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
              </Panel>
            </div>
          ) : null}

          {activeTab === 'media' ? (
            <div
              className="editor__section"
              id="editor-panel-media"
              role="tabpanel"
              aria-labelledby="editor-tab-media"
            >
              <ErrorBoundary
                variant="section"
                context="editor-media-library"
                title={tr('edMediaPanelError')}
                resetKeys={[draft.id]}
              >
              <MediaLibrary
                accountId={account?.id ?? null}
                invitationId={draft.id}
                photos={draft.design.photos}
                gallery={draft.content.gallery ?? []}
                onPhotosChange={(photos) =>
                  update((invitation) => ({
                    ...invitation,
                    design: { ...invitation.design, photos },
                  }))
                }
                onGalleryChange={(gallery) => setContent('gallery', gallery)}
                onNotify={flash}
              />
              </ErrorBoundary>

              {uploadError ? <p className="field__error" role="alert">{uploadError}</p> : null}

              <hr className="rule" />

              <Field label={tr('edFilmLabel')} hint={tr('edMediaHint')}>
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
                <div className="ws-film-file">
                  <label className="btn btn--secondary btn--sm">
                    <Icon name="upload" size={13} />
                    {galleryBusy ? tr('edFilmUploading') : tr('edFilmUpload')}
                    <input
                      type="file"
                      accept="video/mp4,video/webm"
                      className="visually-hidden"
                      onChange={(event) => {
                        const file = event.target.files?.[0];
                        if (file) void uploadFilm(file);
                        event.target.value = '';
                      }}
                    />
                  </label>
                  {draft.design.film?.src ? (
                    <button
                      type="button"
                      className="btn btn--ghost btn--sm"
                      onClick={() =>
                        update((invitation) => ({
                          ...invitation,
                          design: {
                            ...invitation.design,
                            film: { ...(invitation.design.film ?? { caption: '' }), src: '' },
                          },
                        }))
                      }
                    >
                      {tr('edRemove')}
                    </button>
                  ) : null}
                </div>
                {draft.design.film?.src ? (
                  <video
                    className="ws-video"
                    src={draft.design.film.src}
                    controls
                    muted
                    playsInline
                    preload="metadata"
                    onError={() => {
                      reportError(new Error('Editor video preview failed to load'), {
                        area: 'video',
                        action: 'editor-preview',
                      });
                      setUploadError(tr('edFilmPreviewError'));
                    }}
                  />
                ) : null}
              </Field>

              <Field label={tr('edFilmCaption')} htmlFor="film-caption">
                <input
                  className="input"
                  id="film-caption"
                  value={draft.design.film?.caption ?? ''}
                  placeholder={tr('edFilmCaptionPlaceholder')}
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
                  <span>{tr('edVideoAdded')}</span>
                </div>
              ) : null}

              <p className="field__hint">{tr('edFilmHostHint')}</p>

              <hr className="rule" />
              <p className="field__hint">{tr('edMediaNote')}</p>
            </div>
          ) : null}

          {activeTab === 'music' ? (
            <div
              className="editor__section"
              id="editor-panel-music"
              role="tabpanel"
              aria-labelledby="editor-tab-music"
            >
              <div className="music-head">
                <span className="field__label">{tr('edMusicChoose')}</span>
                <span className="small">
                  {fill(tr('edTracksMeta'), {
                    tracks: TRACKS.length,
                    recordings: TRACKS.filter((track) => track.src).length,
                  })}{' '}
                  <Link className="link-underline" to="/musiqa">
                    {tr('edListeningRoom')}
                  </Link>
                </span>
              </div>

              <div className="ws-now">
                <span className="ws-now__icon">
                  <Icon name="music" size={15} />
                </span>
                <div className="ws-now__text">
                  <strong>
                    {selectedTrack?.title ?? tr('edNoTrack')}
                  </strong>
                  <span>
                    {selectedTrack
                      ? `${trackRights(selectedTrack).kind === 'recording' ? tr('edTrackKindRecording') : tr('edTrackKindSynth')} · ${trackLengthLabel(selectedTrack)} · ${selectedTrack.subtitle}`
                      : tr('edMusicPick')}
                  </span>
                  <span>
                    {draft.music.enabled
                      ? fill(tr('edVolumeStatus'), { volume: Math.round(draft.music.volume * 100) })
                      : tr('edMusicOffHint')}
                  </span>
                </div>
                <button
                  type="button"
                  className="btn btn--ghost btn--sm"
                  onClick={() => {
                    if (!draft.music.trackId) return;
                    void toggleTrack(draft.music.trackId);
                  }}
                  disabled={!draft.music.trackId || musicPendingId === draft.music.trackId}
                >
                  {musicPendingId === draft.music.trackId ? (
                    <span className="spinner track__spinner" />
                  ) : (
                    <Icon
                      name={playingId === draft.music.trackId ? 'pause' : 'play'}
                      size={13}
                    />
                  )}
                  {musicPendingId === draft.music.trackId
                    ? tr('edLoading')
                    : playingId === draft.music.trackId
                      ? tr('edStop')
                      : tr('edListen')}
                </button>
              </div>

              {musicError ? (
                <p className="music-message is-error" role="alert">
                  {musicError}
                </p>
              ) : musicNotice ? (
                <p className="music-message" role="status">
                  {musicNotice}
                </p>
              ) : null}

              <Panel
                title={tr('edTrackPickTitle')}
                icon="music"
                hint={tr('edTrackPickHint')}
              >
              <div className="tracks">
                {MUSIC_CATEGORIES.map((category) => (
                  <div key={category.id} className="tracks__group">
                    <div className="tracks__group-head">
                      <span className="tracks__group-title">{category.label}</span>
                      <span className="tracks__group-note">{category.note}</span>
                    </div>
                    {TRACKS.filter((track) => track.category === category.id).map((track) => {
                      const rights = trackRights(track);
                      const isSelected = draft.music.trackId === track.id;
                      const isPlaying = playingId === track.id;
                      const isPending = musicPendingId === track.id;
                      return (
                  <div
                    key={track.id}
                    className={`track${isSelected ? ' is-selected' : ''}`}
                  >
                    <button
                      type="button"
                      className={`track__play${isPlaying ? ' is-on' : ''}`}
                      onClick={() => void toggleTrack(track.id)}
                      aria-label={
                        isPlaying
                          ? fill(tr('edStopTrackAria'), { title: track.title })
                          : fill(tr('edPlayTrackAria'), { title: track.title })
                      }
                      aria-busy={isPending}
                    >
                      {isPending ? (
                        <span className="spinner track__spinner" />
                      ) : (
                        <Icon name={isPlaying ? 'pause' : 'play'} size={14} />
                      )}
                    </button>
                    <div className="track__body">
                      <span className="track__title">
                        {track.title}
                        <span
                          className={`track__badge${rights.kind === 'recording' ? ' is-recording' : ''}`}
                        >
                          {rights.kind === 'recording' ? tr('edTrackKindRecording') : tr('edTrackKindSynth')}
                        </span>
                        {track.id === recommendedTrackFor(draft.templateId) ? (
                          <span className="track__pick">{tr('edRecommended')}</span>
                        ) : null}
                      </span>
                      <span className="track__meta">
                        {track.subtitle} · {track.mood} · {trackLengthLabel(track)}
                      </span>
                      <span className="track__rights">
                        {rights.licenceUrl ? (
                          <a
                            href={rights.licenceUrl}
                            target="_blank"
                            rel="noreferrer noopener"
                          >
                            {rights.licence}
                          </a>
                        ) : (
                          rights.licence
                        )}
                        {rights.attributionRequired ? tr('edAuthorCredit') : ''}
                      </span>
                    </div>
                    <button
                      type="button"
                      className={`chip${isSelected ? ' is-active' : ''}`}
                      aria-pressed={isSelected}
                      onClick={() =>
                        update((invitation) => ({
                          ...invitation,
                          music: { ...invitation.music, trackId: track.id },
                        }))
                      }
                    >
                      {isSelected ? tr('edSelected') : tr('edSelect')}
                    </button>
                  </div>
                      );
                    })}
                  </div>
                ))}
              </div>
              </Panel>

              <Panel title={tr('edPanelMusic')} icon="volume" hint={tr('edPanelMusicHint')}>
              <Field label={fill(tr('edVolumeLabel'), { volume: Math.round(draft.music.volume * 100) })} htmlFor="music-volume">
                <input
                  id="music-volume"
                  type="range"
                  className="range"
                  aria-valuetext={`${Math.round(draft.music.volume * 100)}%`}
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
                {tr('edShowMusicControls')}
              </label>

              <div className="note-box">
                <Icon name="alert" size={15} />
                <p>{tr('edMusicAutoplayNote')}</p>
              </div>
              <p className="field__hint">{tr('edMusicLicenseHint')}</p>
              </Panel>
            </div>
          ) : null}

          {activeTab === 'share' ? (
            <div
              className="editor__section"
              id="editor-panel-share"
              role="tabpanel"
              aria-labelledby="editor-tab-share"
            >
              <div className="share-status">
                <div>
                  <span className={`tag ${draft.status === 'published' ? 'tag--green' : ''}`}>
                    <span
                      className={`status-dot${draft.status === 'published' ? ' status-dot--live' : ''}`}
                    />
                    {draft.status === 'published' ? tr('edPublished') : tr('edDraft')}
                  </span>
                  <p className="field__hint" style={{ marginTop: 8 }}>
                    {draft.status === 'published' ? tr('edPreviewPublished') : tr('edShareDraftHint')}
                  </p>
                </div>
                {shareReady && qr ? <img className="share-qr" src={qr} alt={tr('edShareQrAlt')} /> : null}
              </div>

              {cloudNotice}

              {hasLiveUpdates ? (
                <div className="note-box" role="status">
                  <Icon name="alert" size={15} />
                  <div>
                    <p>{tr('edUnpublishedChanges')}</p>
                    <button
                      type="button"
                      className="btn btn--sm ws-publish-btn"
                      onClick={() => setCheckOpen(true)}
                      style={{ marginTop: 10 }}
                    >
                      <Icon name="share" size={14} />
                      {tr('edRepublish')}
                    </button>
                  </div>
                </div>
              ) : null}

              <Field label={tr('edPublicLink')} htmlFor="public-link" hint={tr('edPublicLinkHint')}>
                <input
                  id="public-link"
                  className="input"
                  readOnly
                  value={publicUrl ?? ''}
                  onFocus={(event) => event.currentTarget.select()}
                />
              </Field>
              {!publicUrl ? (
                <p className="field__error" role="alert">
                  {tr('edShareSlugError')}
                </p>
              ) : !shareReady ? (
                <p className="field__hint">{tr('edShareNotPublishedHint')}</p>
              ) : null}
              <div className="button-row">
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  disabled={!shareReady}
                  onClick={copyPublicLink}
                >
                  <Icon name="copy" size={14} />
                  {tr('edShareCopy')}
                </button>
                {shareReady && qr ? (
                  <button
                    type="button"
                    className="btn btn--secondary btn--sm"
                    onClick={() => {
                      try {
                        downloadDataUrl(qr, `${draft.slug}-qr.png`);
                        flash(tr('edShareQrPng'));
                      } catch {
                        flash(tr('edShareQrFailed'));
                      }
                    }}
                  >
                    <Icon name="download" size={14} />
                    PNG
                  </button>
                ) : null}
                {shareReady ? (
                  <button
                    type="button"
                    className="btn btn--secondary btn--sm"
                    onClick={downloadQrSvg}
                  >
                    <Icon name="download" size={14} />
                    SVG
                  </button>
                ) : null}
                {whatsappHref ? (
                  <a
                    className="btn btn--secondary btn--sm"
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    WhatsApp
                  </a>
                ) : null}
                {telegramHref ? (
                  <a
                    className="btn btn--secondary btn--sm"
                    href={telegramHref}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Telegram
                  </a>
                ) : null}
                <Link to={`/boshqaruv/mehmonlar/${draft.id}`} className="btn btn--secondary btn--sm">
                  <Icon name="users" size={14} />
                  {tr('edShareGuests')}
                </Link>
              </div>

              <div className="button-row">
                {googleCalendarUrl(draft) ? (
                  <a
                    className="btn btn--secondary btn--sm"
                    href={googleCalendarUrl(draft) as string}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Icon name="calendar" size={14} />
                    Google Calendar
                  </a>
                ) : null}
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  onClick={() => {
                    if (!downloadIcs(draft)) flash(tr('edIcsBad'));
                    else flash(tr('edIcsDone'));
                  }}
                >
                  <Icon name="download" size={14} />
                  {tr('edIcsExport')}
                </button>
              </div>

              <div className="note-box">
                <Icon name="lock" size={15} />
                <p>{tr('edSharePrivacyNote')}</p>
              </div>

              <hr className="rule" />
              <dl className="share-facts">
                <div>
                  <dt>Slug</dt>
                  <dd>{publishedSlugOf(draft)}</dd>
                </div>
                <div>
                  <dt>{tr('edDate')}</dt>
                  <dd>{formatLongDate(draft.content.dateISO, language)}</dd>
                </div>
                <div>
                  <dt>{tr('edShareViews')}</dt>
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
              {template ? getCategory(template.category).name : ''} ·{' '}
              {fill(tr('edProjectsCount'), { count: invitations.length })}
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
                aria-label={tr('edDeviceDesktop')}
                aria-pressed={device === 'desktop'}
              >
                <Icon name="laptop" size={15} />
              </button>
              <button
                type="button"
                className={`icon-btn${device === 'mobile' ? ' is-active' : ''}`}
                onClick={() => setDevice('mobile')}
                aria-label={tr('edDeviceMobile')}
                aria-pressed={device === 'mobile'}
              >
                <Icon name="phone" size={15} />
              </button>
            </div>
            <span className="ws-live">{tr('edLivePreview')}</span>
            <span className="small editor__stage-hint">
              {tr('edPreviewHint')}
            </span>
            <div className="editor__zoom" role="group" aria-label={tr('edZoom')}>
              <button
                type="button"
                className="editor__zoom-btn"
                onClick={() => setZoom((value) => Math.max(0.6, Number((value - 0.1).toFixed(2))))}
                aria-label={tr('edZoomOut')}
              >
                −
              </button>
              <button
                type="button"
                className="editor__zoom-value"
                onClick={() => setZoom(1)}
                title={tr('edZoomReset')}
              >
                {Math.round(zoom * 100)}%
              </button>
              <button
                type="button"
                className="editor__zoom-btn"
                onClick={() => setZoom((value) => Math.min(1.6, Number((value + 0.1).toFixed(2))))}
                aria-label={tr('edZoomIn')}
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
                <InvitationCanvas
                  key={`${draft.id}:${draft.templateId}:${draft.design.layout}`}
                  invitation={draft}
                  qrSrc={qr ?? undefined}
                  onPick={handlePick}
                  editableDecorations
                  onDecorationsChange={(next) =>
                    update((invitation) => ({
                      ...invitation,
                      design: {
                        ...invitation.design,
                        custom: { ...(invitation.design.custom ?? {}), decorations: next },
                      },
                    }))
                  }
                />
              </ScaledFrame>
            </div>
          </div>
        </section>

        {/* Third column: the controls touched most often while looking at the
            preview. Long-form fields stay in the left tabs. */}
        <aside className="editor__inspect" aria-label={tr('edQuickSettings')}>
          <div className="editor__inspect-head">
            <span className="eyebrow">{tr('edQuickTitle')}</span>
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={() => setActiveTab('design')}
            >
              {tr('edAll')}
            </button>
          </div>

          <div className="editor__inspect-group">
            <span className="field__label">{tr('edPalette')}</span>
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
            <span className="field__label">{tr('edFont')}</span>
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
            <span className="field__label">{tr('edLayout')}</span>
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
                aria-label={tr('edLayout')}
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
            <span className="field__label">{tr('edOpening')}</span>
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
                aria-label={tr('edOpeningEffect')}
              >
                {THREE_D_OPTIONS.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.id === 'book'
                      ? tr('edOpenBook')
                      : option.id === 'envelope'
                        ? tr('edOpenEnvelope')
                        : tr('edOptNone')}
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
            {tr('edOrnament')}
          </label>

          <DesignControls design={draft.design} onChange={setDesignCustom} compact />

          <button
            type="button"
            className="btn btn--secondary btn--sm editor__inspect-music"
            onClick={() => setActiveTab('music')}
          >
            <Icon name="music" size={14} />
            {draft.music.enabled ? fill(tr('edMusicOn'), { track: draft.music.trackId ?? tr('edMusicNotPicked') }) : tr('edMusicDisabled')}
          </button>
        </aside>
      </div>

      {toast ? (
        <div className="toast" role="status" aria-live="polite">
          {toast}
        </div>
      ) : null}

      <Modal
        open={showScene}
        onClose={() => setShowScene(false)}
        title={tr('edSceneTitle')}
        eyebrow={draft.threeD === 'book' ? tr('edSceneBook') : tr('edSceneEnvelope')}
        size="lg"
      >
        <div className="scene-modal">
          <Suspense fallback={<div className="scene-modal__loading"><span className="spinner" /> {tr('edSceneLoading')}</div>}>
            {draft.threeD === 'book' ? (
              <BookScene invitation={draft} opened page={1} quality={getQualityProfile()} />
            ) : (
              <EnvelopeScene invitation={draft} opened quality={getQualityProfile()} />
            )}
          </Suspense>
          <p className="field__hint">{tr('edSceneHint')}</p>
        </div>
      </Modal>

      <Modal
        open={checkOpen}
        onClose={() => setCheckOpen(false)}
        title={tr('edCheckTitle')}
        eyebrow={tr('edCheck')}
        size="md"
        footer={
          <>
            <button
              type="button"
              className="btn btn--secondary"
              onClick={() => setCheckOpen(false)}
            >
              {tr('setCancel')}
            </button>
            <button
              type="button"
              className="btn"
              onClick={handlePublish}
              disabled={!isPublishable(draft)}
            >
              <Icon name="share" size={14} />
              {draft.status === 'published' ? tr('edRepublish') : tr('edPublish')}
            </button>
          </>
        }
      >
        <div className="ws-check">
          <p className="field__hint">{tr('edPublishReadyText')}</p>
          <ul className="ws-check__list">
            {[
              {
                ok: Boolean(draft.title.trim()),
                label: tr('edTitleLabel'),
                note: draft.title || tr('edCheckNoName'),
              },
              {
                ok: Boolean(draft.content.eventTitle.trim() && draft.content.firstName.trim()),
                label: tr('edCheckEventName'),
                note: [draft.content.eventTitle, draft.content.firstName]
                  .filter(Boolean)
                  .join(' · '),
              },
              {
                ok: Boolean(draft.content.dateISO && draft.content.timeText),
                label: tr('edDateAndTime'),
                note: `${formatLongDate(draft.content.dateISO, language)} · ${draft.content.timeText || tr('edNoTime')}`,
              },
              {
                ok: Boolean(draft.content.venue.trim()),
                label: tr('edCheckVenue'),
                note: [draft.content.venue, draft.content.address].filter(Boolean).join(', '),
              },
              {
                ok: Boolean(draft.content.message.trim()),
                label: tr('edMessageLabel'),
                note: fill(tr('edCheckChars'), { count: draft.content.message.length }),
              },
              {
                ok: Boolean(draft.design.photos.cover || (draft.content.gallery ?? []).length > 0),
                soft: true,
                label: tr('edPhoto'),
                note: draft.design.photos.cover
                  ? tr('edCheckPhotoSet')
                  : tr('edCheckPhotoDefault'),
              },
              {
                ok: Boolean(draft.music.trackId),
                soft: true,
                label: tr('edTabMusic'),
                note: draft.music.trackId ? tr('edCheckTrackSet') : tr('edCheckTrackNone'),
              },
            ].map((row) => (
              <li
                key={row.label}
                className={`ws-check__row ${row.ok ? 'is-ok' : row.soft ? 'is-soft' : 'is-warn'}`}
              >
                <span className="ws-check__mark">
                  <Icon name={row.ok ? 'check' : row.soft ? 'clock' : 'alert'} size={12} />
                </span>
                <div>
                  <strong>{row.label}</strong>
                  <span>{row.note}</span>
                </div>
              </li>
            ))}
          </ul>

          {issueList.length > 0 ? (
            <div className="ws-check__issues">
              <span className="ws-check__issues-head">{tr('edIssuesHead')}</span>
              {issueList.map((issue) => (
                <div key={issue.key} className="ws-check__issue">
                  <div className="ws-check__issue-text">
                    <strong>{issue.label}</strong>
                    <span>{issue.message}</span>
                  </div>
                  <button
                    type="button"
                    className="btn btn--secondary btn--sm"
                    onClick={() => goToIssue(issue.tab, issue.target)}
                  >
                    {tr('edCheckFix')}
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="ws-check__ok">
              <Icon name="check" size={15} />
              {tr('edPublishReady')}
            </p>
          )}
        </div>
      </Modal>

      <Modal
        open={publishOpen}
        onClose={() => setPublishOpen(false)}
        title={tr('edPublishSuccessTitle')}
        eyebrow={tr('edPublishSuccessEyebrow')}
        size="sm"
        footer={
          <>
            <button type="button" className="btn btn--secondary" onClick={() => setPublishOpen(false)}>
              {tr('edClose')}
            </button>
            {publicUrl ? (
              <a href={publicUrl} target="_blank" rel="noreferrer" className="btn">
                {tr('edPublishOpenLink')}
              </a>
            ) : null}
          </>
        }
      >
        <div className="publish">
          {publishCloud === 'saved' ? (
            <div className="inline-notice" role="status">
              <Icon name="check" size={15} />
              <span>{tr('edPublishCloudSaved')}</span>
            </div>
          ) : null}
          {cloudNotice}
          {qr ? <img src={qr} alt={tr('edShareQrAlt')} className="publish__qr" /> : null}
          <p className="lede">{tr('edPublishSuccessText')}</p>
          <input
            className="input"
            aria-label={tr('edPublicLink')}
            readOnly
            value={publicUrl ?? ''}
            onFocus={(event) => event.currentTarget.select()}
          />
          <button
            type="button"
            className="btn btn--secondary btn--block"
            disabled={!shareReady}
            onClick={copyPublicLink}
          >
            <Icon name="copy" size={14} />
            {tr('edCopyLink')}
          </button>
          <div className="button-row">
            {whatsappHref ? (
              <a
                className="btn btn--secondary btn--sm"
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
              >
                WhatsApp
              </a>
            ) : null}
            {telegramHref ? (
              <a
                className="btn btn--secondary btn--sm"
                href={telegramHref}
                target="_blank"
                rel="noopener noreferrer"
              >
                Telegram
              </a>
            ) : null}
            {shareReady && qr ? (
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={() => {
                  try {
                    downloadDataUrl(qr, `${draft.slug}-qr.png`);
                    flash(tr('edShareQrPng'));
                  } catch {
                    flash(tr('edShareQrFailed'));
                  }
                }}
              >
                <Icon name="download" size={14} />
                PNG
              </button>
            ) : null}
            {shareReady ? (
              <button type="button" className="btn btn--secondary btn--sm" onClick={downloadQrSvg}>
                <Icon name="download" size={14} />
                SVG
              </button>
            ) : null}
          </div>
          <p className="field__hint">{tr('edPublishGuestNote')}</p>
        </div>
      </Modal>
    </div>
  );
}
