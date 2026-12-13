import { Link } from 'react-router-dom';
import type { Template } from '../lib/types';
import { getCategory } from '../lib/templates/catalog';
import { styleLine } from '../lib/templates/descriptor';
import { styleLabel } from '../lib/templates/styles';
import { isInteractiveTemplate } from '../lib/interactive';
import { familyOfTemplate } from '../lib/templates/families';
import { TemplatePreview } from './invitation/TemplatePreview';
import { Icon } from './Icon';

interface TemplateCardProps {
  template: Template;
  favorite?: boolean;
  onToggleFavorite?: (template: Template) => void;
  onUse: (template: Template) => void;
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
export function TemplateCard({
  template,
  favorite = false,
  onToggleFavorite,
  onUse,
}: TemplateCardProps) {
  const category = getCategory(template.category);
  const href = `/shablon/${template.id}`;
  const interactive = isInteractiveTemplate(template);
  const family = familyOfTemplate(template.id);
  const isNew = isNewTemplate(template);

  return (
    <article className="tcard tcard--p5">
      <div className="tcard__canvas">
        <Link className="tcard__preview" to={href} aria-label={`${template.name} — to'liq ko'rish`}>
          <TemplatePreview template={template} />
          <span className="tcard__hover">
            <Icon name="external" size={14} />
            To&apos;liq ko&apos;rish
          </span>
        </Link>
      </div>

      <div className="tcard__flags">
          {template.featured ? (
            <span className="tcard__flag tcard__flag--gold">
              <Icon name="sparkles" size={12} />
              Tanlangan
            </span>
          ) : null}
          {isNew ? <span className="tcard__flag tcard__flag--new">Yangi</span> : null}
          {family ? (
            <span className="tcard__flag">
              <Icon name="play" size={12} />
              Video
            </span>
          ) : null}
          {!family && template.threeD !== 'none' ? (
            <span className="tcard__flag">
              <Icon name="book" size={12} />
              {template.threeD === 'book' ? '3D kitob' : '3D konvert'}
            </span>
          ) : null}
          {interactive && template.threeD === 'none' ? (
            <span className="tcard__flag">
              <Icon name="sparkles" size={12} />
              Interaktiv
            </span>
          ) : null}
          {onToggleFavorite ? (
            <button
              type="button"
              className={`tcard__fav${favorite ? ' is-active' : ''}`}
              aria-label={favorite ? 'Sevimlilardan olib tashlash' : "Sevimlilarga qo'shish"}
              aria-pressed={favorite}
              onClick={() => onToggleFavorite(template)}
            >
              <Icon name="heart" size={15} />
            </button>
          ) : null}
      </div>

      <div className="tcard__meta">
        <span className="tcard__cat">
          {category.name}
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
        <Link to={href} className="btn btn--secondary btn--sm tcard__btn">
          Ko&apos;rish
        </Link>
        <button
          type="button"
          className="btn btn--sm tcard__btn tcard__btn--use"
          onClick={() => onUse(template)}
        >
          Shu shablondan foydalanish
        </button>
      </div>
    </article>
  );
}
