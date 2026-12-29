import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useStudio } from '../state/StudioContext';
import { isNewTemplate } from '../components/TemplateCard';
import { CategoryChips } from '../components/CategoryChips';
import { LAYOUTS } from '../lib/templates/catalog';
import { isInteractiveTemplate } from '../lib/interactive';
import { previewInvitation } from '../lib/invitation';
import { resolveInvitationVideo } from '../lib/designs';
import { DESIGN_STYLES, styleLabel, styleOf } from '../lib/templates/styles';
import { TemplatePreview } from '../components/invitation/TemplatePreview';
import { TemplatePreviewDialog } from '../components/invitation/TemplatePreviewDialog';
import type { Template } from '../lib/types';
import { Seo } from '../components/Seo';
import { Icon } from '../components/Icon';
import { previewOpening } from '../lib/templates/preview';
import { categoryDescription, categoryName, fill, useLanguage } from '../lib/i18n';
import { NotFoundPage } from './NotFound';
import { trackProductEvent } from '../lib/product-analytics';
import { absoluteUrl } from '../lib/site';
import '../styles/template-5.css';
import '../styles/templates-gallery.css';

type SortKey = 'curated' | 'new' | 'name' | 'layout' | 'style';
const SORT_KEYS: SortKey[] = ['curated', 'new', 'name', 'layout', 'style'];
const FONT_KEYS = ['cormorant', 'jost', 'inter'];
const PAGE_SIZE = 25;

interface GalleryCardProps {
  template: Template;
  favorite: boolean;
  isVideo: boolean;
  is3D: boolean;
  isInteractive: boolean;
  onToggleFavorite: (template: Template) => void;
  onOpen: (template: Template) => void;
  onUse: (template: Template) => void;
}

/**
 * Pure, borderless rounded portrait card inspired by Convitly's gallery.
 * Uses the real `TemplatePreview` with `showOpening={false}` so artwork stays
 * completely unobstructed and shows at most one refined corner pill badge.
 */
function GalleryCard({
  template,
  favorite,
  isVideo,
  is3D,
  isInteractive,
  onToggleFavorite,
  onOpen,
  onUse,
}: GalleryCardProps) {
  const { tr } = useLanguage();
  const href = `/shablon/${template.id}`;

  // At most one badge per card to keep the gallery serene and uncluttered.
  const badge = isInteractive
    ? { label: tr('cardInteractive'), mod: 'interactive', spark: true }
    : isVideo
      ? { label: tr('cardVideo'), mod: 'video', spark: false }
      : is3D
        ? { label: '3D', mod: '3d', spark: false }
        : null;

  return (
    <article className={`tcard tplg-card${template.palette.dark ? ' is-dark' : ''}`}>
      <Link
        className="tplg-card__link"
        to={href}
        aria-label={`${template.name} — ${tr('cardFullView').toLowerCase()}`}
      >
        <div className="tplg-card__art">
          <TemplatePreview template={template} showOpening={false} playVideo />
        </div>

        {badge ? (
          <span className={`tplg-card__badge tplg-card__badge--${badge.mod}`}>
            {badge.spark ? <span aria-hidden="true">✦</span> : null}
            {badge.label}
          </span>
        ) : null}

        <div className="tplg-card__foot">
          <h3 className="tplg-card__name">{template.name}</h3>
        </div>
      </Link>

      <button
        type="button"
        className={`tplg-card__fav${favorite ? ' is-active' : ''}`}
        aria-label={favorite ? tr('cardRemoveFav') : tr('cardAddFav')}
        aria-pressed={favorite}
        onClick={() => onToggleFavorite(template)}
      >
        <Icon name="heart" size={14} />
      </button>

      <div className="tplg-card__actions">
        <button
          type="button"
          className="tplg-card__act tcard__btn"
          onClick={() => onOpen(template)}
        >
          {tr('tplQuickView')}
        </button>
        <button
          type="button"
          className="tplg-card__act tplg-card__act--primary tcard__btn tcard__btn--use"
          onClick={() => onUse(template)}
        >
          {tr('tplUseShort')}
        </button>
      </div>
    </article>
  );
}

export function TemplatesPage() {
  const { language, tr } = useLanguage();
  const { templates, categories, favorites, toggleFavorite, createInvitation } = useStudio();
  const navigate = useNavigate();
  const params = useParams<{ id?: string }>();
  const locked = params.id ? categories.find((category) => category.id === params.id) : undefined;
  const [search, setSearch] = useSearchParams();
  const categoryId = locked?.id ?? search.get('kategoriya') ?? 'all';

  // Every filter lives in the URL, so refresh, deep links and back/forward
  // show the same result list instead of silently resetting to "all".
  const query = search.get('q') ?? '';
  const sortParam = search.get('sort') as SortKey | null;
  const sort: SortKey = sortParam && SORT_KEYS.includes(sortParam) ? sortParam : 'curated';
  const styleParam = search.get('style') ?? 'all';
  const style = DESIGN_STYLES.some((entry) => entry.id === styleParam) ? styleParam : 'all';
  const toneParam = search.get('tone');
  const tone: 'all' | 'light' | 'dark' =
    toneParam === 'light' || toneParam === 'dark' ? toneParam : 'all';
  const fontParam = search.get('font') ?? 'all';
  const font = FONT_KEYS.includes(fontParam) ? fontParam : 'all';
  const onlyFavorites = search.get('fav') === '1';
  const only3D = search.get('3d') === '1';
  const onlyInteractive = search.get('interactive') === '1';
  const onlyVideo = search.get('video') === '1';

  const hasExtraFilters =
    Boolean(query) ||
    onlyFavorites ||
    tone !== 'all' ||
    font !== 'all' ||
    style !== 'all' ||
    sort !== 'curated' ||
    (!locked && categoryId !== 'all');

  const [filtersOpen, setFiltersOpen] = useState(hasExtraFilters);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [previewTemplate, setPreviewTemplate] = useState<Template | null>(null);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [categoryId, query, sort, style, tone, font, onlyFavorites, only3D, onlyVideo, onlyInteractive]);

  const setParam = (key: string, value: string, fallback = 'all') => {
    const next = new URLSearchParams(search);
    if (!value || value === fallback) next.delete(key);
    else next.set(key, value);
    setSearch(next, { replace: true });
  };
  const setQuery = (value: string) => setParam('q', value, '');
  const setSort = (value: string) => {
    trackProductEvent('filter_used', { filter: 'sort', value });
    setParam('sort', value, 'curated');
  };
  const setStyle = (value: string) => {
    trackProductEvent('filter_used', { filter: 'style', value });
    setParam('style', value, 'all');
  };
  const setTone = (value: string) => {
    trackProductEvent('filter_used', { filter: 'tone', value });
    setParam('tone', value, 'all');
  };
  const setFont = (value: string) => {
    trackProductEvent('filter_used', { filter: 'font', value });
    setParam('font', value, 'all');
  };
  const setOnlyFavorites = (value: boolean) => setParam('fav', value ? '1' : '', '');

  // Primary segmented capsule switch: mutually exclusive top-level view tabs.
  const activeTab: 'all' | 'video' | 'interactive' | '3d' = onlyInteractive
    ? 'interactive'
    : onlyVideo
      ? 'video'
      : only3D
        ? '3d'
        : 'all';

  const selectTab = (tab: 'all' | 'video' | 'interactive' | '3d') => {
    const next = new URLSearchParams(search);
    next.delete('video');
    next.delete('interactive');
    next.delete('3d');
    if (tab === 'video') next.set('video', '1');
    else if (tab === 'interactive') next.set('interactive', '1');
    else if (tab === '3d') next.set('3d', '1');
    trackProductEvent('filter_used', { filter: 'tab', value: tab });
    setSearch(next, { replace: true });
  };

  // Count a search only after typing pauses, never on every keystroke.
  const lastSearch = useRef('');
  useEffect(() => {
    const needle = query.trim();
    if (!needle) {
      lastSearch.current = '';
      return;
    }
    const id = window.setTimeout(() => {
      if (lastSearch.current !== needle) {
        lastSearch.current = needle;
        trackProductEvent('search_used', { route: 'catalog' });
      }
    }, 700);
    return () => window.clearTimeout(id);
  }, [query]);

  // "3D ochilishli" follows the real opening method shown on the cards.
  const opening3D = useMemo(() => {
    const ids = new Set<string>();
    for (const template of templates) {
      if (previewOpening(template).threeD) ids.add(template.id);
    }
    return ids;
  }, [templates]);

  // Film templates, resolved with the same function the guest opening uses.
  const videoIds = useMemo(() => {
    const ids = new Set<string>();
    for (const template of templates) {
      if (resolveInvitationVideo(previewInvitation(template)).hasVideo) ids.add(template.id);
    }
    return ids;
  }, [templates]);

  const interactiveIds = useMemo(() => {
    const ids = new Set<string>();
    for (const template of templates) {
      if (isInteractiveTemplate(template)) ids.add(template.id);
    }
    return ids;
  }, [templates]);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const filtered = templates.filter((template) => {
      if (categoryId !== 'all' && template.category !== categoryId) return false;
      if (onlyFavorites && !favorites.includes(template.id)) return false;
      if (only3D && !opening3D.has(template.id)) return false;
      if (onlyVideo && !videoIds.has(template.id)) return false;
      if (onlyInteractive && !interactiveIds.has(template.id)) return false;
      if (tone === 'dark' && !template.palette.dark) return false;
      if (tone === 'light' && template.palette.dark) return false;
      if (font !== 'all' && template.font !== font) return false;
      if (style !== 'all' && styleOf(template).id !== style) return false;
      if (!needle) return true;
      const category = categories.find((entry) => entry.id === template.category);
      const fallbackName = category?.name ?? '';
      const haystack = [
        template.name,
        fallbackName,
        categoryName('uz', template.category, fallbackName),
        categoryName('ru', template.category, fallbackName),
        categoryName('en', template.category, fallbackName),
        template.palette.name,
        template.description,
        styleLabel(template),
        ...template.traits,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(needle);
    });

    if (sort === 'name') return [...filtered].sort((a, b) => a.name.localeCompare(b.name));
    if (sort === 'layout') return [...filtered].sort((a, b) => a.layout.localeCompare(b.layout));
    if (sort === 'style') return [...filtered].sort((a, b) => styleLabel(a).localeCompare(styleLabel(b)));
    if (sort === 'new') {
      return [...filtered].sort((a, b) => Number(isNewTemplate(b)) - Number(isNewTemplate(a)));
    }
    // Curated default: lead with signature featured templates (like Convitly's top row).
    return [...filtered].sort((a, b) => {
      const aScore = (a.featured ? 2 : 0) + (videoIds.has(a.id) ? 1 : 0);
      const bScore = (b.featured ? 2 : 0) + (videoIds.has(b.id) ? 1 : 0);
      return bScore - aScore;
    });
  }, [
    templates,
    categories,
    categoryId,
    query,
    sort,
    onlyFavorites,
    only3D,
    onlyVideo,
    onlyInteractive,
    tone,
    font,
    style,
    favorites,
    opening3D,
    videoIds,
    interactiveIds,
  ]);

  const use = useCallback(
    (template: Template) => {
      trackProductEvent('template_selected', { templateId: template.id, source: 'catalog' });
      const invitation = createInvitation(template);
      navigate(`/editor/${invitation.id}`);
    },
    [createInvitation, navigate],
  );

  const openPreview = useCallback((template: Template) => {
    trackProductEvent('template_preview', { templateId: template.id, route: 'catalog' });
    setPreviewTemplate(template);
  }, []);

  const toggleFav = useCallback(
    (item: Template) => toggleFavorite(item.id),
    [toggleFavorite],
  );

  const setCategory = (id: string) => {
    trackProductEvent('category_select', { category: id });
    if (locked) {
      navigate(id === 'all' ? '/shablonlar' : `/kategoriya/${id}`);
      return;
    }
    const next = new URLSearchParams(search);
    if (id === 'all') next.delete('kategoriya');
    else next.set('kategoriya', id);
    setSearch(next, { replace: true });
  };

  const clearFilters = () => {
    trackProductEvent('filter_used', { filter: 'clear' });
    if (locked) {
      navigate('/shablonlar');
      return;
    }
    setSearch(new URLSearchParams(), { replace: true });
  };

  if (params.id && !locked) {
    return <NotFoundPage />;
  }

  const extraFilterCount =
    (query ? 1 : 0) +
    (onlyFavorites ? 1 : 0) +
    (tone !== 'all' ? 1 : 0) +
    (font !== 'all' ? 1 : 0) +
    (style !== 'all' ? 1 : 0) +
    (!locked && categoryId !== 'all' ? 1 : 0);

  const filtered = activeTab !== 'all' || hasExtraFilters;
  const firstTemplate = visible[0] ?? templates[0];

  return (
    <div className="tplg">
      <Seo
        title={`${locked ? categoryName(language, locked.id, locked.name) : tr('navTemplates')} — Taklifnoma Studio`}
        url={absoluteUrl(locked ? `/kategoriya/${locked.id}` : '/shablonlar')}
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: locked ? categoryName(language, locked.id, locked.name) : tr('navTemplates'),
          url: absoluteUrl(locked ? `/kategoriya/${locked.id}` : '/shablonlar'),
          isPartOf: { '@type': 'WebSite', name: 'Taklifnoma Studio', url: absoluteUrl('/') },
        }}
        description={
          locked
            ? fill(tr('tplLockedSeo'), {
                name: categoryName(language, locked.id, locked.name),
                count: visible.length,
                description: categoryDescription(language, locked.id, locked.description),
              })
            : fill(tr('tplSeoDesc'), {
                count: templates.length,
                layouts: LAYOUTS.length,
                styles: DESIGN_STYLES.length,
              })
        }
      />

      <header className="tplg__hero">
        {locked ? (
          <nav className="tplg__crumbs" aria-label={tr('tplBreadcrumbs')}>
            <Link to="/shablonlar">{tr('navTemplates')}</Link>
            <span aria-hidden="true">/</span>
            <span>{categoryName(language, locked.id, locked.name)}</span>
          </nav>
        ) : null}
        <h1 className="tplg__title">
          {locked ? categoryName(language, locked.id, locked.name) : tr('navTemplates')}
        </h1>
        <p className="tplg__subtitle">
          {locked
            ? categoryDescription(language, locked.id, locked.description)
            : fill(tr('tplHeadDesc'), {
                count: templates.length,
                layouts: LAYOUTS.length,
                styles: DESIGN_STYLES.length,
              })}
        </p>
        {firstTemplate ? (
          <button type="button" className="tplg__cta" onClick={() => use(firstTemplate)}>
            {tr('tplStartCreating')}
          </button>
        ) : null}
      </header>

      <div className="tplg__controls">
        <div className="tplg__seg" role="tablist" aria-label={tr('tplFiltersToggle')}>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'all'}
            className={`tplg__tab${activeTab === 'all' ? ' is-active' : ''}`}
            onClick={() => selectTab('all')}
          >
            {tr('tplTabAll')}
            <span className="tplg__tab-count">{templates.length}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'video'}
            className={`tplg__tab${activeTab === 'video' ? ' is-active' : ''}`}
            onClick={() => selectTab('video')}
          >
            {tr('tplTabVideo')}
            <span className="tplg__tab-count">{videoIds.size}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === '3d'}
            className={`tplg__tab${activeTab === '3d' ? ' is-active' : ''}`}
            onClick={() => selectTab('3d')}
          >
            {tr('tplTab3d')}
            <span className="tplg__tab-count">{opening3D.size}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'interactive'}
            className={`tplg__tab${activeTab === 'interactive' ? ' is-active' : ''}`}
            onClick={() => selectTab('interactive')}
          >
            <span className="tplg__tab-spark" aria-hidden="true">✦</span>
            {tr('tplInteractive')}
            <span className="tplg__tab-count">{interactiveIds.size}</span>
          </button>
        </div>

        <button
          type="button"
          className={`tplg__filter-btn${filtersOpen ? ' is-open' : ''}`}
          aria-expanded={filtersOpen}
          aria-controls="tplg-filter-drawer"
          onClick={() => setFiltersOpen((open) => !open)}
        >
          <Icon name={filtersOpen ? 'close' : 'search'} size={14} />
          {tr('tplFiltersToggle')}
          {extraFilterCount > 0 ? <span className="tplg__filter-dot">{extraFilterCount}</span> : null}
        </button>
      </div>

      {filtersOpen ? (
        <div id="tplg-filter-drawer" className="tplg__drawer">
          <div className="tplg__drawer-inner">
            <div className="tplg__drawer-row">
              <div className="tplg__search mk-search">
                <Icon name="search" size={15} />
                <input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder={tr('tplSearchPlaceholder')}
                  aria-label={tr('tplSearchLabel')}
                />
              </div>

              <button
                type="button"
                className={`tplg__drawer-fav${onlyFavorites ? ' is-active' : ''}`}
                aria-pressed={onlyFavorites}
                onClick={() => setOnlyFavorites(!onlyFavorites)}
              >
                <Icon name="heart" size={14} />
                {fill(tr('tplFavorites'), { count: favorites.length })}
              </button>

              <div className="tplg__select-wrap">
                <select
                  className="tplg__select"
                  value={style}
                  onChange={(event) => setStyle(event.target.value)}
                  aria-label={tr('tplStyleLabel')}
                >
                  <option value="all">{tr('tplAllStyles')}</option>
                  {DESIGN_STYLES.map((entry) => (
                    <option key={entry.id} value={entry.id}>
                      {entry.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="tplg__select-wrap">
                <select
                  className="tplg__select"
                  value={tone}
                  onChange={(event) => setTone(event.target.value as 'all' | 'light' | 'dark')}
                  aria-label={tr('tplTone')}
                >
                  <option value="all">{tr('tplAllTones')}</option>
                  <option value="light">{tr('tplLight')}</option>
                  <option value="dark">{tr('tplDark')}</option>
                </select>
              </div>

              <div className="tplg__select-wrap">
                <select
                  className="tplg__select"
                  value={font}
                  onChange={(event) => setFont(event.target.value)}
                  aria-label={tr('tplFont')}
                >
                  <option value="all">{tr('tplAllFonts')}</option>
                  <option value="cormorant">Cormorant</option>
                  <option value="jost">Jost</option>
                  <option value="inter">Inter</option>
                </select>
              </div>

              <div className="tplg__select-wrap">
                <select
                  className="tplg__select"
                  value={sort}
                  onChange={(event) => setSort(event.target.value as SortKey)}
                  aria-label={tr('tplSort')}
                >
                  <option value="curated">{tr('tplSortCurated')}</option>
                  <option value="new">{tr('tplSortNew')}</option>
                  <option value="name">{tr('tplSortName')}</option>
                  <option value="layout">{tr('tplSortLayout')}</option>
                  <option value="style">{tr('tplSortStyle')}</option>
                </select>
              </div>

              {filtered ? (
                <button type="button" className="tplg__drawer-clear" onClick={clearFilters}>
                  {tr('commonClear')}
                </button>
              ) : null}
            </div>

            <CategoryChips
              categories={categories}
              templates={templates}
              activeId={categoryId}
              linkMode={false}
              onSelect={setCategory}
            />
          </div>
        </div>
      ) : null}

      <div className="tplg__wrap">
        {visible.length === 0 ? (
          <div className="empty">
            <Icon name="search" size={22} />
            <h3 className="display display--md">{tr('tplEmptyTitle')}</h3>
            <p className="small">{tr('tplEmptyText')}</p>
            <button type="button" className="tplg__more-btn" onClick={clearFilters}>
              {tr('tplShowAll')}
            </button>
          </div>
        ) : (
          <>
            <div className="tplg__grid">
              {visible.slice(0, visibleCount).map((template) => (
                <GalleryCard
                  key={template.id}
                  template={template}
                  favorite={favorites.includes(template.id)}
                  isVideo={videoIds.has(template.id)}
                  is3D={opening3D.has(template.id)}
                  isInteractive={interactiveIds.has(template.id)}
                  onToggleFavorite={toggleFav}
                  onOpen={openPreview}
                  onUse={use}
                />
              ))}
            </div>

            {visibleCount < visible.length ? (
              <div className="tplg__more">
                <span>
                  {fill(tr('tplShownCount'), {
                    shown: Math.min(visibleCount, visible.length),
                    total: visible.length,
                  })}
                </span>
                <button
                  type="button"
                  className="tplg__more-btn"
                  onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
                >
                  {tr('tplLoadMore')}
                </button>
              </div>
            ) : null}
          </>
        )}
      </div>

      <TemplatePreviewDialog
        template={previewTemplate}
        onClose={() => setPreviewTemplate(null)}
        onUse={use}
      />
    </div>
  );
}
