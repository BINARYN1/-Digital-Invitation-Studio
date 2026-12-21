import { useEffect, useRef, useState } from 'react';
import { Icon } from '../Icon';
import { useStudio } from '../../state/StudioContext';
import { categoryName, useLanguage } from '../../lib/i18n';
import { TemplatePreview } from './TemplatePreview';
import { previewOpening } from '../../lib/templates/preview';
import type { Template } from '../../lib/types';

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

  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!template) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    returnRef.current = previouslyFocused;
    setShowFilm(false);

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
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
            <TemplatePreview template={template} showOpening={false} />
            <button
              type="button"
              className="tplp__film"
              aria-pressed={showFilm}
              onClick={() => setShowFilm((value) => !value)}
            >
              <Icon name="play" size={12} />
              {showFilm ? tr('tplFilmStop') : tr('tplFilmPlay')}
            </button>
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
                onClick={() => {
                  const invitation = createInvitation(template);
                  window.open(`/editor/${invitation.id}`, '_blank', 'noreferrer');
                }}
              >
                {tr('tplPreviewLink')}
              </button>
              <button type="button" className="btn btn--ghost btn--sm" onClick={close}>
                {tr('commonCancel')}
              </button>
            </div>

            <p className="tplp__note">
              {tr('tplPreviewNote')}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
