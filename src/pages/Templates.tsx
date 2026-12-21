import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useStudio } from '../state/StudioContext';
import { TemplateCard, isNewTemplate } from '../components/TemplateCard';
import { CategoryChips } from '../components/CategoryChips';
import { LAYOUTS } from '../lib/templates/catalog';
import { isInteractiveTemplate } from '../lib/interactive';
import { previewInvitation } from '../lib/invitation';
import { resolveInvitationVideo } from '../lib/designs';
import { DESIGN_STYLES, styleLabel, styleOf } from '../lib/templates/styles';
import { readRecentTemplates } from '../lib/templates/recent';
import { TemplatePreview } from '../components/invitation/TemplatePreview';
import { TemplatePreviewDialog } from '../components/invitation/TemplatePreviewDialog';
import type { Template } from '../lib/types';
import { Seo } from '../components/Seo';
import { Icon } from '../components/Icon';
import { MotionReveal } from '../components/Motion';
import { previewOpening } from '../lib/templates/preview';
import { categoryDescription, categoryName, fill, useLanguage } from '../lib/i18n';
import { NotFoundPage } from './NotFound';
import { trackProductEvent } from '../lib/product-analytics';
import { absoluteUrl } from '../lib/site';
import '../styles/template-5.css';

type SortKey = 'curated' | 'new' | 'name' | 'layout' | 'style';
const SORT_KEYS: SortKey[] = ['curated', 'new', 'name', 'layout', 'style'];
const FONT_KEYS = ['cormorant', 'jost', 'inter'];
const PAGE_SIZE = 24;

/** Compact rail card: the same real miniature, one line of copy. */
function RailCard({ template, note }: { template: Template; note?: string }) {
  return (
    <Link className="rail-card" to={`/shablon/${template.id}`}>
      <span className="rail-card__art">
        <TemplatePreview template={template} />
      </span>
      <span className="rail-card__name">{template.name}</span>
      <span className="rail-card__meta">{note ?? styleLabel(template)}</span>
    </Link>
  );
}

export function TemplatesPage() {
  const { language, tr } = useLanguage();
  const { templates, categories, favorites, toggleFavorite, createInvitation, invitations } =
    useStudio();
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
  const [recentIds, setRecentIds] = useState<string[]>([]);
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
  const setOnly3D = (value: boolean) => setParam('3d', value ? '1' : '', '');
  const setOnlyInteractive = (value: boolean) => setParam('interactive', value ? '1' : '', '');
  const setOnlyVideo = (value: boolean) => {
    trackProductEvent('filter_used', { filter: 'video', value: String(value) });
    setParam('video', value ? '1' : '', '');
  };

  useEffect(() => {
    setRecentIds(readRecentTemplates());
  }, []);

  // Count a search only after typing pauses, never on every keystroke, and
  // never send the typed words — only that a search happened.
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

  /**
   * Popularity comes from real view records of this workspace, never from a
   * made-up score. With no views the rail is not shown at all.
   */
  const popularity = useMemo(() => {
    const counts = new Map<string, number>();
    for (const invitation of invitations) {
      counts.set(invitation.templateId, (counts.get(invitation.templateId) ?? 0) + invitation.views.length);
    }
    return counts;
  }, [invitations]);

  const popular = useMemo(
    () =>
      [...popularity.entries()]
        .filter(([, count]) => count > 0)
        .sort((a, b) => b[1] - a[1])
        .map(([id, count]) => ({ template: templates.find((item) => item.id === id), count }))
        .filter((entry): entry is { template: Template; count: number } => Boolean(entry.template))
        .slice(0, 6),
    [popularity, templates],
  );

  const featured = useMemo(() => templates.filter((template) => template.featured).slice(0, 7), [templates]);
  const fresh = useMemo(() => templates.filter(isNewTemplate).slice(0, 10), [templates]);
  const recent = useMemo(
    () =>
      recentIds
        .map((id) => templates.find((template) => template.id === id))
        .filter((template): template is Template => Boolean(template))
        .slice(0, 6),
    [recentIds, templates],
  );

  // "3D ochilishli" follows the real opening method shown on the cards, not
  // only the legacy `threeD` field.
  const opening3D = useMemo(() => {
    const ids = new Set<string>();
    for (const template of templates) {
      if (previewOpening(template).threeD) ids.add(template.id);
    }
    return ids;
  }, [templates]);

  // Film templates, resolved with the same function the guest opening uses.
  // This is the only source for the "With video" filter, so it cannot drift.
  const videoIds = useMemo(() => {
    const ids = new Set<string>();
    for (const template of templates) {
      if (resolveInvitationVideo(previewInvitation(template)).hasVideo) ids.add(template.id);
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
      if (onlyInteractive && !isInteractiveTemplate(template)) return false;
      if (tone === 'dark' && !template.palette.dark) return false;
      if (tone === 'light' && template.palette.dark) return false;
      if (font !== 'all' && template.font !== font) return false;
      if (style !== 'all' && styleOf(template).id !== style) return false;
      if (!needle) return true;
      const category = categories.find((entry) => entry.id === template.category);
      const fallbackName = category?.name ?? '';
      // A guest can search in any of the three UI languages, not only in the
      // language that happens to be active.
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
    if (sort === 'layout')
      return [...filtered].sort((a, b) => a.layout.localeCompare(b.layout));
    if (sort === 'style') return [...filtered].sort((a, b) => styleLabel(a).localeCompare(styleLabel(b)));
    if (sort === 'new')
      return [...filtered].sort(
        (a, b) => Number(isNewTemplate(b)) - Number(isNewTemplate(a)),
      );
    return filtered;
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
    // On a category page the category lives in the path, so clearing only the
    // query string would leave the list filtered.
    if (locked) {
      navigate('/shablonlar');
      return;
    }
    setSearch(new URLSearchParams(), { replace: true });
  };

  // An unknown category id is a real 404, not a silent "show everything".
  if (params.id && !locked) {
    return <NotFoundPage />;
  }

  const filtered =
    query ||
    onlyFavorites ||
    only3D ||
    onlyVideo ||
    onlyInteractive ||
    tone !== 'all' ||
    font !== 'all' ||
    style !== 'all' ||
    categoryId !== 'all';

  return (
    <>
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

      <header className="page mk-head">
        <nav className="mk-head__crumbs" aria-label={tr('tplBreadcrumbs')}>
          <Link to="/shablonlar">{tr('navTemplates')}</Link>
          {locked ? (
            <>
              <span aria-hidden="true">/</span>
              <span>{categoryName(language, locked.id, locked.name)}</span>
            </>
          ) : null}
        </nav>
        <div className="mk-head__row">
          <div>
            <h1 className="display display--lg">{locked ? categoryName(language, locked.id, locked.name) : tr('navTemplates')}</h1>
            <p className="lede">
              {locked
                ? categoryDescription(language, locked.id, locked.description)
                : fill(tr('tplHeadDesc'), {
                    count: templates.length,
                    layouts: LAYOUTS.length,
                    styles: DESIGN_STYLES.length,
                  })}
            </p>
          </div>
          <span className="mk-head__count">{fill(tr('tplCount'), { count: visible.length })}</span>
        </div>
      </header>

      {!filtered ? (
        <div className="page tpl-rails">
          {featured.length > 0 ? (
            <section className="tpl-rail" aria-labelledby="rail-featured">
              <div className="tpl-rail__head">
                <h2 id="rail-featured" className="display display--sm">
                  {tr('tplFeatured')}
                </h2>
                <span className="small">{tr('tplFeaturedNote')}</span>
              </div>
              <div className="tpl-rail__track">
                {featured.map((template) => (
                  <RailCard key={template.id} template={template} />
                ))}
              </div>
            </section>
          ) : null}

          {fresh.length > 0 ? (
            <section className="tpl-rail" aria-labelledby="rail-new">
              <div className="tpl-rail__head">
                <h2 id="rail-new" className="display display--sm">
                  {tr('tplNew')}
                </h2>
                <span className="small">{tr('tplNewNote')}</span>
              </div>
              <div className="tpl-rail__track">
                {fresh.map((template) => (
                  <RailCard key={template.id} template={template} note={tr('tplNew')} />
                ))}
              </div>
            </section>
          ) : null}

          {popular.length > 0 ? (
            <section className="tpl-rail" aria-labelledby="rail-popular">
              <div className="tpl-rail__head">
                <h2 id="rail-popular" className="display display--sm">
                  {tr('tplPopular')}
                </h2>
                <span className="small">{tr('tplPopularNote')}</span>
              </div>
              <div className="tpl-rail__track">
                {popular.map((entry) => (
                  <RailCard
                    key={entry.template.id}
                    template={entry.template}
                    note={fill(tr('tplViewsCount'), { count: entry.count })}
                  />
                ))}
              </div>
            </section>
          ) : null}

          {recent.length > 0 ? (
            <section className="tpl-rail" aria-labelledby="rail-recent">
              <div className="tpl-rail__head">
                <h2 id="rail-recent" className="display display--sm">
                  {tr('tplRecent')}
                </h2>
              </div>
              <div className="tpl-rail__track">
                {recent.map((template) => (
                  <RailCard key={template.id} template={template} note={tr('tplRecentNote')} />
                ))}
              </div>
            </section>
          ) : null}
        </div>
      ) : null}

      <div className="page mk-catalog">
        <div className="mk-toolbar">
          <div className="search mk-search">
            <Icon name="search" size={16} />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={tr('tplSearchPlaceholder')}
              aria-label={tr('tplSearchLabel')}
            />
          </div>

          <div className="mk-toolbar__group">
            <label className="checkbox checkbox--chip">
              <input
                type="checkbox"
                checked={only3D}
                onChange={(event) => setOnly3D(event.target.checked)}
              />
              {tr('tplOnly3d')}
            </label>
            <label className="checkbox checkbox--chip">
              <input
                type="checkbox"
                checked={onlyVideo}
                onChange={(event) => setOnlyVideo(event.target.checked)}
              />
              {tr('tplOnlyVideo')}
            </label>
            <label className="checkbox checkbox--chip">
              <input
                type="checkbox"
                checked={onlyInteractive}
                onChange={(event) => setOnlyInteractive(event.target.checked)}
              />
              {tr('tplInteractive')}
            </label>
            <label className="checkbox checkbox--chip">
              <input
                type="checkbox"
                checked={onlyFavorites}
                onChange={(event) => setOnlyFavorites(event.target.checked)}
              />
              {fill(tr('tplFavorites'), { count: favorites.length })}
            </label>
            <div className="select-wrap mk-sort">
              <select
                className="select"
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
            <div className="select-wrap mk-sort">
              <select
                className="select"
                value={tone}
                onChange={(event) => setTone(event.target.value as 'all' | 'light' | 'dark')}
                aria-label={tr('tplTone')}
              >
                <option value="all">{tr('tplAllTones')}</option>
                <option value="light">{tr('tplLight')}</option>
                <option value="dark">{tr('tplDark')}</option>
              </select>
            </div>
            <div className="select-wrap mk-sort">
              <select
                className="select"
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
            <div className="select-wrap mk-sort">
              <select
                className="select"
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
              <button type="button" className="btn btn--ghost btn--sm" onClick={clearFilters}>
                {tr('commonClear')}
              </button>
            ) : null}
          </div>
        </div>

        <CategoryChips
          categories={categories}
          templates={templates}
          activeId={categoryId}
          linkMode={false}
          onSelect={setCategory}
        />

        {visible.length === 0 ? (
          <div className="empty">
            <Icon name="search" size={22} />
            <h3 className="display display--md">{tr('tplEmptyTitle')}</h3>
            <p className="small">{tr('tplEmptyText')}</p>
            <button type="button" className="btn btn--secondary btn--sm" onClick={clearFilters}>
              {tr('tplShowAll')}
            </button>
          </div>
        ) : (
          <>
            <div className="tgrid tgrid--market">
              {visible.slice(0, visibleCount).map((template, index) => (
                <MotionReveal key={template.id} delay={(index % 3) * 70}>
                  <TemplateCard
                    template={template}
                    favorite={favorites.includes(template.id)}
                    onToggleFavorite={toggleFav}
                    onUse={use}
                    onOpen={openPreview}
                  />
                </MotionReveal>
              ))}
            </div>
            {visibleCount < visible.length ? (
              <div className="tpl-more">
                <span className="small">
                  {fill(tr('tplShownCount'), {
                    shown: Math.min(visibleCount, visible.length),
                    total: visible.length,
                  })}
                </span>
                <button
                  type="button"
                  className="btn btn--secondary"
                  onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
                >
                  {tr('tplLoadMore')}
                </button>
              </div>
            ) : null}
          </>
        )}
      </div>

      <TemplatePreviewDialog template={previewTemplate} onClose={() => setPreviewTemplate(null)} onUse={use} />
    </>
  );
}
