import { Link } from 'react-router-dom';
import type { Category, Template } from '../lib/types';
import { categoryName, useLanguage } from '../lib/i18n';

interface CategoryChipsProps {
  categories: Category[];
  templates: Template[];
  /** Category id currently filtered, or 'all'. */
  activeId?: string;
  /** When false the chips are plain links to the category pages. */
  linkMode?: boolean;
  onSelect?: (id: string) => void;
  showCounts?: boolean;
}

export function CategoryChips({
  categories,
  templates,
  activeId = 'all',
  linkMode = true,
  onSelect,
  showCounts = true,
}: CategoryChipsProps) {
  const { language, tr } = useLanguage();
  const countFor = (id: string) =>
    id === 'all'
      ? templates.length
      : templates.filter((template) => template.category === id).length;

  const chip = (id: string, label: string) => {
    const count = countFor(id);
    const active = activeId === id;
    const className = `chip${active ? ' is-active' : ''}`;
    const body = (
      <>
        {label}
        {showCounts ? <span className="chip__count">{count}</span> : null}
      </>
    );

    if (linkMode) {
      return (
        <Link
          key={id}
          to={id === 'all' ? '/shablonlar' : `/kategoriya/${id}`}
          className={className}
        >
          {body}
        </Link>
      );
    }

    return (
      <button
        key={id}
        type="button"
        className={className}
        aria-pressed={active}
        onClick={() => onSelect?.(id)}
      >
        {body}
      </button>
    );
  };

  return (
    <nav className="chips" aria-label={tr('navCategories')}>
      {chip('all', tr('commonAll'))}
      {categories.map((category) =>
        chip(category.id, categoryName(language, category.id, category.name)),
      )}
    </nav>
  );
}
