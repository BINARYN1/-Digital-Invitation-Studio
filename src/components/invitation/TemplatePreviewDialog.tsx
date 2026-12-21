import { useEffect, useMemo, useRef, useState } from 'react';
import { Icon } from '../Icon';
import { useStudio } from '../../state/StudioContext';
import { categoryName, useLanguage } from '../../lib/i18n';
import { TemplatePreview } from './TemplatePreview';
import { previewOpening } from '../../lib/templates/preview';
import { previewInvitation } from '../../lib/invitation';
import { resolveInvitationVideo } from '../../lib/designs';
import { trackProductEvent } from '../../lib/product-analytics';
import type { Template } from '../../lib/types';

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

interface TemplatePreviewDialogProps {
  template: Template | null;
  onClose: () => void;
  onUse: (template: Template) => void;
}

/**
 * Detailed preview for one template, opened from the catalogue.
 *
 * The card, this dialog and the invitation page all read the same invitation
 * source, so what the guest opens later is the same composition. The preview
 * renders the real invitation at a readable size and only mounts while the
 * dialog is open. Videos stay muted and never autoplay.
 */
export function TemplatePreviewDialog({
  template,
  onClose,
  onUse,
}: TemplatePreviewDialogProps) {
  const { language, tr } = useLanguage();
  const { createInvitation } = useStudio();
  const closeRef = useRef<HTMLButtonElement>(null);
  const returnRef = useRef<HTMLElement | null>(null);
  const [showFilm, setShowFilm] = useState(false);
  const [filmSrc, setFilmSrc] = useState('');
  const [filmError, setFilmError] = useState(false);
  const [linkNote, setLinkNote] = useState(false);
  const draftRef = useRef<{ templateId: string; invitationId: string } | null>(null);

  const panelRef = useRef<HTMLDivElement>(null);

  const preview = useMemo(() => (template ? previewInvitation(template) : null), [template]);
  const video = useMemo(() => (preview ? resolveInvitationVideo(preview) : null), [preview]);
  const hasVideo = Boolean(video?.hasVideo);

  // Pick the real template film (desktop or mobile rendition) only when the
  // visitor asks for it, so the dialog never downloads a film for a still
  // template and never shows a button that does nothing.
  useEffect(() => {
    if (!showFilm || !video?.hasVideo) {
      setFilmSrc('');
      return;
    }
    const narrow = typeof window !== 'undefined' && window.matchMedia('(max-width: 720px)').matches;
    setFilmSrc(narrow ? video.mobileSrc : video.desktopSrc);
  }, [showFilm, video]);

  useEffect(() => {
    if (!template) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    returnRef.current = previouslyFocused;
    setShowFilm(false);
    setFilmError(false);
    setLinkNote(false);
    draftRef.current = null;

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== 'Tab') return;
      const panel = panelRef.current;
      if (!panel) return;
      const nodes = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (node) => node.offsetParent !== null || node === document.activeElement,
      );
      if (nodes.length === 0) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      const active = document.activeElement;
      if (event.shiftKey) {
        if (active === first || active === panel || !panel.contains(active)) {
          event.preventDefault();
          last.focus();
        }
      } else if (active === last || !panel.contains(active)) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';

    const frame = window.requestAnimationFrame(() => {
      if (panelRef.current) panelRef.current.scrollTop = 0;
      closeRef.current?.focus();
    });

    return () => {
      window.cancelAnimationFrame(frame);
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      if (returnRef.current && document.contains(returnRef.current)) returnRef.current.focus();
    };
  }, [template, onClose]);

  if (!template) return null;

  const opening = previewOpening(template);
  const close = () => onClose();

  const start = () => {
    onUse(template);
    close();
  };

  const openInEditor = () => {
    if (!template) return;
    // Reuse one draft while the dialog is open, so a double click cannot
    // create duplicate invitation records in the dashboard.
    if (draftRef.current?.templateId !== template.id) {
      const invitation = createInvitation(template);
      draftRef.current = { templateId: template.id, invitationId: invitation.id };
    }
    trackProductEvent('template_selected', {
      templateId: template.id,
      source: 'preview-dialog',
    });
    const opened = window.open(`/editor/${draftRef.current.invitationId}`, '_blank', 'noreferrer');
    setLinkNote(!opened);
  };

  return (
    <div
      className="tplp"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tplp-title"
      data-template={template.id}
    >
      <div className="tplp__backdrop" onClick={close} aria-hidden="true" />
      <div className="tplp__panel" ref={panelRef}>
        <header className="tplp__head">
          <div className="tplp__meta">
            <span className="tplp__eyebrow">
              {categoryName(language, template.category)} · {template.name}
            </span>
            <h2 id="tplp-title" className="display display--md">{template.name}</h2>
          </div>
          <button ref={closeRef} type="button" className="icon-btn" onClick={close} aria-label={tr('commonClose')}>
            <Icon name="close" size={18} />
          </button>
        </header>

        <div className="tplp__body">
          <div className="tplp__stage">
            {showFilm && filmSrc ? (
              <div className="tplp__filmwrap">
                <video
                  key={filmSrc}
                  className="tplp__video"
                  src={filmSrc}
                  poster={video?.desktopPoster}
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  aria-label={tr('tplFilmMuted')}
                  onError={() => {
                    setShowFilm(false);
                    setFilmError(true);
                  }}
                />
                <span className="tplp__filmnote">{tr('tplFilmMuted')}</span>
              </div>
            ) : (
              <TemplatePreview template={template} showOpening={false} />
            )}
            {hasVideo ? (
              <button
                type="button"
                className="tplp__film"
                aria-pressed={showFilm}
                onClick={() => {
                  setFilmError(false);
                  setShowFilm((value) => !value);
                  trackProductEvent('template_preview', {
                    templateId: template.id,
                    value: showFilm ? 'invitation' : 'film',
                  });
                }}
              >
                <Icon name={showFilm ? 'pause' : 'play'} size={12} />
                {showFilm ? tr('tplFilmStop') : tr('tplFilmPlay')}
              </button>
            ) : null}
          </div>

          <div className="tplp__info">
            <p className="tplp__lede">{template.description}</p>

            <dl className="tplp__facts">
              <div>
                <dt>{tr('tplFactStyle')}</dt>
                <dd>{template.palette.name}</dd>
              </div>
              <div>
                <dt>{tr('tplFactTypography')}</dt>
                <dd>{tr('tplFactType').replace('{type}', template.font)}</dd>
              </div>
              <div>
                <dt>{tr('tplFactOpening')}</dt>
                <dd>{opening.label}</dd>
              </div>
              <div>
                <dt>{tr('tplFactContent')}</dt>
                <dd>{tr('tplFactContentNote')}</dd>
              </div>
            </dl>

            <div className="tplp__traits">
              {template.traits.map((trait) => (
                <span key={trait} className="tag">{trait}</span>
              ))}
            </div>

            <div className="tplp__actions">
              <button type="button" className="btn" onClick={start}>
                {tr('tplUseTemplate')}
                <Icon name="arrow-right" size={15} />
              </button>
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={openInEditor}
              >
                {tr('tplPreviewLink')}
              </button>
              <button type="button" className="btn btn--ghost btn--sm" onClick={close}>
                {tr('commonCancel')}
              </button>
            </div>

            {filmError ? (
              <p className="tplp__note" role="status">
                {tr('tplFilmError')}
              </p>
            ) : null}
            {linkNote ? (
              <p className="tplp__note" role="status">
                {tr('tplPopupBlocked')}
              </p>
            ) : null}
            <p className="tplp__note">
              {tr('tplPreviewNote')}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
