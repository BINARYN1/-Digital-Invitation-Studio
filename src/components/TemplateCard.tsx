import { memo, useMemo } from 'react';
import type { MouseEvent } from 'react';
import { Link } from 'react-router-dom';
import type { Template } from '../lib/types';
import { layoutMeta } from '../lib/templates/catalog';
import { styleLine } from '../lib/templates/descriptor';
import { styleLabel } from '../lib/templates/styles';
import { previewOpening } from '../lib/templates/preview';
import { isInteractiveTemplate } from '../lib/interactive';
import { familyOfTemplate } from '../lib/templates/families';
import { categoryName, useLanguage } from '../lib/i18n';
import { TemplatePreview } from './invitation/TemplatePreview';
import { Icon } from './Icon';

interface TemplateCardProps {
  template: Template;
  favorite?: boolean;
  onToggleFavorite?: (template: Template) => void;
  onUse: (template: Template) => void;
  /** Opens the full template preview (keyboard and touch friendly). */
  onOpen?: (template: Template) => void;
}

/** Family of a signature film template, e.g. `video-wedding-3-*` → 3. */
export function videoFamilyOf(id: string): number | null {
  const match = /^video-wedding-(\d+)(?:-|$)/.exec(id);
  return match ? Number(match[1]) : null;
}

export function isNewTemplate(template: Template): boolean {
  return /^video-wedding-\d+-/.test(template.id);
}

/**
 * One catalogue card. The preview is the invitation itself (see
 * `TemplatePreview`), so what the visitor sees here is what opens when the
 * card is clicked.
 */
export const TemplateCard = memo(function TemplateCard({
  template,
  favorite = false,
  onToggleFavorite,
  onUse,
  onOpen,
}: TemplateCardProps) {
  const { language, tr } = useLanguage();
  const category = categoryName(language, template.category);
  const href = `/shablon/${template.id}`;
  const interactive = isInteractiveTemplate(template);
  const family = familyOfTemplate(template.id);
  const isNew = isNewTemplate(template);
  const opening = useMemo(() => previewOpening(template), [template]);
  const layoutName = layoutMeta(template.layout).name;

  // The cover is a real page, not a picture: the button opens the full
  // preview on the invitation detail. The preview itself still responds to
  // hover and keyboard focus.
  const openPreview = (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    onOpen?.(template);
  };

  return (
    <article className="tcard tcard--p5">
      <div className="tcard__canvas">
        <Link
          className="tcard__preview"
          to={href}
          aria-label={`${template.name} — ${tr('cardFullView').toLowerCase()}`}
        >
          <button
            type="button"
            className="tcard__open"
            onClick={openPreview}
            aria-label={`${template.name} — ${tr('tplPreview').toLowerCase()}`}
          >
            <TemplatePreview template={template} showOpening={false} />
            <span className="tcard__hover">
              <span className="tcard__hover-title">
                <Icon name="external" size={14} />
                {tr('tplPreview')}
              </span>
              <span className="tcard__hover-meta">
                {layoutName} · {opening.label}
              </span>
            </span>
          </button>
        </Link>
      </div>

      <div className="tcard__flags">
          {template.featured ? (
            <span className="tcard__flag tcard__flag--gold">
              <Icon name="sparkles" size={12} />
              {tr('cardFeatured')}
            </span>
          ) : null}
          {isNew ? <span className="tcard__flag tcard__flag--new">{tr('cardNew')}</span> : null}
          {family ? (
            <span className="tcard__flag">
              <Icon name="play" size={12} />
              {tr('cardVideo')}
            </span>
          ) : null}
          <span className={`tcard__flag tcard__flag--opening${opening.threeD ? ' is-3d' : ''}`}>
            <Icon name={opening.icon} size={12} />
            {opening.label}
          </span>
          {interactive && opening.kind === 'plain' ? (
            <span className="tcard__flag">
              <Icon name="sparkles" size={12} />
              {tr('cardInteractive')}
            </span>
          ) : null}
          {onToggleFavorite ? (
            <button
              type="button"
              className={`tcard__fav${favorite ? ' is-active' : ''}`}
              aria-label={favorite ? tr('cardRemoveFav') : tr('cardAddFav')}
              aria-pressed={favorite}
              onClick={() => onToggleFavorite(template)}
            >
              <Icon name="heart" size={15} />
            </button>
          ) : null}
      </div>

      <div className="tcard__meta">
        <span className="tcard__cat">
          {category}
          <span className="tcard__dot" aria-hidden="true">
            ·
          </span>
          <span className="tcard__style-chip">{styleLabel(template)}</span>
        </span>
        <h3 className="tcard__name">
          <Link to={href}>{template.name}</Link>
        </h3>
        <span className="tcard__style">{styleLine(template)}</span>
      </div>

      <div className="tcard__actions">
        <button
          type="button"
          className="btn btn--secondary btn--sm tcard__btn"
          onClick={() => onOpen?.(template)}
        >
          {tr('tplPreview')}
        </button>
        <button
          type="button"
          className="btn btn--sm tcard__btn tcard__btn--use"
          onClick={() => onUse(template)}
        >
          {tr('tplUseTemplate')}
        </button>
      </div>
    </article>
  );
});
