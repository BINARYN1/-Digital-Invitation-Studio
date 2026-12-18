import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Seo } from '../components/Seo';
import { Icon } from '../components/Icon';
import { useStudio } from '../state/StudioContext';
import { categoryName, fill, useLanguage } from '../lib/i18n';

export function NotFoundPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { categories, templates } = useStudio();
  const { language, tr } = useLanguage();
  const [query, setQuery] = useState('');
  const path = `${location.pathname}${location.search}`;

  const shortcuts = [
    {
      to: '/shablonlar',
      icon: 'grid' as const,
      title: tr('nfTemplatesTitle'),
      text: fill(tr('nfTemplatesText'), { count: templates.length }),
    },
    {
      to: '/boshqaruv',
      icon: 'list' as const,
      title: tr('nfProjectsTitle'),
      text: tr('nfProjectsText'),
    },
    {
      to: '/sozlamalar',
      icon: 'settings' as const,
      title: tr('nfSettingsTitle'),
      text: tr('nfSettingsText'),
    },
    {
      to: '/kirish',
      icon: 'users' as const,
      title: tr('nfAccountTitle'),
      text: tr('nfAccountText'),
    },
  ];

  const search = (event: FormEvent) => {
    event.preventDefault();
    const needle = query.trim();
    navigate(needle ? `/shablonlar?q=${encodeURIComponent(needle)}` : '/shablonlar');
  };

  return (
    <div className="page notfound">
      <Seo title={tr('nfSeo')} noindex />
      <div className="notfound__head">
        <span className="eyebrow">{tr('nfEyebrow')}</span>
        <p className="notfound__code" aria-hidden="true">
          404
        </p>
        <h1 className="display display--lg">{tr('nfTitle')}</h1>
        <p className="lede">{tr('nfText')}</p>
        <p className="notfound__path">{fill(tr('nfRequestedPath'), { path })}</p>
      </div>

      <form className="notfound__search" role="search" onSubmit={search}>
        <Icon name="search" size={17} />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={tr('nfSearchPlaceholder')}
          aria-label={tr('nfSearchAria')}
        />
        <button type="submit" className="btn btn--sm">
          {tr('commonSearch')}
        </button>
      </form>

      <div className="notfound__actions">
        <Link to="/" className="btn btn--secondary">
          <Icon name="arrow-left" size={14} />
          {tr('nfHome')}
        </Link>
        <Link to="/shablonlar" className="btn">
          {tr('nfOpenTemplates')}
          <Icon name="arrow-right" size={14} />
        </Link>
      </div>

      <section className="notfound__section" aria-labelledby="notfound-shortcuts">
        <h2 id="notfound-shortcuts" className="eyebrow">
          {tr('nfShortcuts')}
        </h2>
        <div className="notfound__grid">
          {shortcuts.map((item) => (
            <Link key={item.to} to={item.to} className="notfound__card">
              <span className="notfound__card-icon" aria-hidden="true">
                <Icon name={item.icon} size={17} />
              </span>
              <span className="notfound__card-body">
                <strong>{item.title}</strong>
                <span>{item.text}</span>
              </span>
              <Icon name="chevron-right" size={15} />
            </Link>
          ))}
        </div>
      </section>

      {categories.length > 0 ? (
        <section className="notfound__section" aria-labelledby="notfound-cats">
          <h2 id="notfound-cats" className="eyebrow">
            {tr('nfEventTypes')}
          </h2>
          <div className="notfound__chips">
            {categories.slice(0, 8).map((category) => (
              <Link key={category.id} to={`/kategoriya/${category.id}`} className="chip">
                {categoryName(language, category.id, category.name)}
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
