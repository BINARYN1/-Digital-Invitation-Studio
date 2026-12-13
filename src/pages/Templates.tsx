import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useStudio } from '../state/StudioContext';
import { TemplateCard, isNewTemplate } from '../components/TemplateCard';
import { CategoryChips } from '../components/CategoryChips';
import { LAYOUTS } from '../lib/templates/catalog';
import { isInteractiveTemplate } from '../lib/interactive';
import { DESIGN_STYLES, styleLabel, styleOf } from '../lib/templates/styles';
import { readRecentTemplates } from '../lib/templates/recent';
import { TemplatePreview } from '../components/invitation/TemplatePreview';
import type { Template } from '../lib/types';
import { Seo } from '../components/Seo';
import { Icon } from '../components/Icon';
import { MotionReveal } from '../components/Motion';
import '../styles/template-5.css';

type SortKey = 'curated' | 'new' | 'name' | 'layout' | 'style';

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
  const { templates, categories, favorites, toggleFavorite, createInvitation, invitations } =
    useStudio();
  const navigate = useNavigate();
  const params = useParams<{ id?: string }>();
  const locked = params.id ? categories.find((category) => category.id === params.id) : undefined;
  const [search, setSearch] = useSearchParams();
  const categoryId = locked?.id ?? search.get('kategoriya') ?? 'all';
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<SortKey>('curated');
  const [style, setStyle] = useState<string>('all');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [only3D, setOnly3D] = useState(false);
  const [onlyInteractive, setOnlyInteractive] = useState(false);
  const [tone, setTone] = useState<'all' | 'light' | 'dark'>('all');
  const [font, setFont] = useState<string>('all');
  const [recentIds, setRecentIds] = useState<string[]>([]);

  useEffect(() => {
    setRecentIds(readRecentTemplates());
  }, []);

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

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const filtered = templates.filter((template) => {
      if (categoryId !== 'all' && template.category !== categoryId) return false;
      if (onlyFavorites && !favorites.includes(template.id)) return false;
      if (only3D && template.threeD === 'none') return false;
      if (onlyInteractive && !isInteractiveTemplate(template)) return false;
      if (tone === 'dark' && !template.palette.dark) return false;
      if (tone === 'light' && template.palette.dark) return false;
      if (font !== 'all' && template.font !== font) return false;
      if (style !== 'all' && styleOf(template).id !== style) return false;
      if (!needle) return true;
      const haystack = [
        template.name,
        categories.find((category) => category.id === template.category)?.name ?? '',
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
    onlyInteractive,
    tone,
    font,
    style,
    favorites,
  ]);

  const use = (template: Template) => {
    const invitation = createInvitation(template);
    navigate(`/editor/${invitation.id}`);
  };

  const setCategory = (id: string) => {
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
    setQuery('');
    setOnlyFavorites(false);
    setOnly3D(false);
    setOnlyInteractive(false);
    setTone('all');
    setFont('all');
    setStyle('all');
    if (!locked) setCategory('all');
  };

  const filtered =
    query ||
    onlyFavorites ||
    only3D ||
    onlyInteractive ||
    tone !== 'all' ||
    font !== 'all' ||
    style !== 'all' ||
    categoryId !== 'all';

  return (
    <>
      <Seo
        title={`${locked ? locked.name : 'Shablonlar'} — Taklifnoma Studio`}
        description={
          locked
            ? `${locked.name} uchun ${visible.length} ta tayyor taklifnoma shabloni: ${locked.description}`
            : `${templates.length} ta taklifnoma shabloni, ${LAYOUTS.length} xil kompozitsiya va ${DESIGN_STYLES.length} dizayn uslubi: nikoh, fotiha, beshik, yubiley va korporativ tadbirlar.`
        }
      />

      <header className="page mk-head">
        <nav className="mk-head__crumbs" aria-label="Bo'limlar">
          <Link to="/shablonlar">Shablonlar</Link>
          {locked ? (
            <>
              <span aria-hidden="true">/</span>
              <span>{locked.name}</span>
            </>
          ) : null}
        </nav>
        <div className="mk-head__row">
          <div>
            <h1 className="display display--lg">{locked ? locked.name : 'Shablonlar'}</h1>
            <p className="lede">
              {locked
                ? locked.description
                : `${templates.length} ta shablon, ${LAYOUTS.length} xil kompozitsiya va ${DESIGN_STYLES.length} dizayn uslubi. Har bir shablon o'z palitrasi, tipografiyasi va sahifa tuzilishiga ega.`}
            </p>
          </div>
          <span className="mk-head__count">{visible.length} ta shablon</span>
        </div>
      </header>

      {!filtered ? (
        <div className="page tpl-rails">
          {featured.length > 0 ? (
            <section className="tpl-rail" aria-labelledby="rail-featured">
              <div className="tpl-rail__head">
                <h2 id="rail-featured" className="display display--sm">
                  Tanlangan
                </h2>
                <span className="small">Yetti imzo video oilasi</span>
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
                  Yangi
                </h2>
                <span className="small">Video oilalarning yangi kompozitsiyalari</span>
              </div>
              <div className="tpl-rail__track">
                {fresh.map((template) => (
                  <RailCard key={template.id} template={template} note="Yangi" />
                ))}
              </div>
            </section>
          ) : null}

          {popular.length > 0 ? (
            <section className="tpl-rail" aria-labelledby="rail-popular">
              <div className="tpl-rail__head">
                <h2 id="rail-popular" className="display display--sm">
                  Ommabop
                </h2>
                <span className="small">Sizning taklifnomalaringizdagi haqiqiy ko‘rishlar</span>
              </div>
              <div className="tpl-rail__track">
                {popular.map((entry) => (
                  <RailCard
                    key={entry.template.id}
                    template={entry.template}
                    note={`${entry.count} ko'rish`}
                  />
                ))}
              </div>
            </section>
          ) : null}

          {recent.length > 0 ? (
            <section className="tpl-rail" aria-labelledby="rail-recent">
              <div className="tpl-rail__head">
                <h2 id="rail-recent" className="display display--sm">
                  Yaqinda ko‘rilgan
                </h2>
              </div>
              <div className="tpl-rail__track">
                {recent.map((template) => (
                  <RailCard key={template.id} template={template} note="Yaqinda" />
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
              placeholder="Nom, tadbir yoki uslub"
              aria-label="Shablonlarni qidirish"
            />
          </div>

          <div className="mk-toolbar__group">
            <label className="checkbox checkbox--chip">
              <input
                type="checkbox"
                checked={only3D}
                onChange={(event) => setOnly3D(event.target.checked)}
              />
              3D ochilishli
            </label>
            <label className="checkbox checkbox--chip">
              <input
                type="checkbox"
                checked={onlyInteractive}
                onChange={(event) => setOnlyInteractive(event.target.checked)}
              />
              Interaktiv
            </label>
            <label className="checkbox checkbox--chip">
              <input
                type="checkbox"
                checked={onlyFavorites}
                onChange={(event) => setOnlyFavorites(event.target.checked)}
              />
              Sevimlilar ({favorites.length})
            </label>
            <div className="select-wrap mk-sort">
              <select
                className="select"
                value={style}
                onChange={(event) => setStyle(event.target.value)}
                aria-label="Dizayn uslubi"
              >
                <option value="all">Barcha uslublar</option>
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
                aria-label="Ohang"
              >
                <option value="all">Barcha ohanglar</option>
                <option value="light">Ochiq (krem, oq)</option>
                <option value="dark">To‘q (tungi)</option>
              </select>
            </div>
            <div className="select-wrap mk-sort">
              <select
                className="select"
                value={font}
                onChange={(event) => setFont(event.target.value)}
                aria-label="Tipografiya"
              >
                <option value="all">Barcha shriftlar</option>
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
                aria-label="Saralash"
              >
                <option value="curated">Tavsiya etilgan</option>
                <option value="new">Yangi avval</option>
                <option value="name">Nom bo&apos;yicha</option>
                <option value="layout">Kompozitsiya bo&apos;yicha</option>
                <option value="style">Uslub bo&apos;yicha</option>
              </select>
            </div>
            {filtered ? (
              <button type="button" className="btn btn--ghost btn--sm" onClick={clearFilters}>
                Tozalash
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
            <h3 className="display display--md">Mos shablon topilmadi</h3>
            <p className="small">Filtrlarni yumshatib ko&apos;ring yoki boshqa so&apos;z bilan qidiring.</p>
            <button type="button" className="btn btn--secondary btn--sm" onClick={clearFilters}>
              Barchasini ko&apos;rsatish
            </button>
          </div>
        ) : (
          <div className="tgrid tgrid--market">
            {visible.map((template, index) => (
              <MotionReveal key={template.id} delay={(index % 3) * 70}>
                <TemplateCard
                  template={template}
                  favorite={favorites.includes(template.id)}
                  onToggleFavorite={(item) => toggleFavorite(item.id)}
                  onUse={use}
                />
              </MotionReveal>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
