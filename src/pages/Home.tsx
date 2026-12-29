import { useEffect, useMemo, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStudio } from '../state/StudioContext';
import { getCategory } from '../lib/templates/catalog';
import { styleLine } from '../lib/templates/descriptor';
import { Seo } from '../components/Seo';
import { Icon } from '../components/Icon';
import { LazyTemplatePreview } from '../components/invitation/LazyTemplatePreview';
import { ScrollScrubVideo } from '../components/experience/ScrollScrubVideo';
import { CountUp, MotionReveal } from '../components/Motion';
import { categoryName, fill, useLanguage } from '../lib/i18n';
import type { Template } from '../lib/types';
import { trackProductEvent } from '../lib/product-analytics';
import '../styles/home.css';

// Real catalogue IDs across three event types; missing IDs used to fail silently
// and forced the section to fall back to the first three templates.
const LIVE_IDS = ['video-wedding-1-garden', 'royal-classic-2', 'gold-2'];

function ChapterHead({
  number,
  label,
  title,
  note,
  action,
}: {
  number: string;
  label: string;
  title: ReactNode;
  note?: string;
  action?: { to: string; label: string };
}) {
  return (
    <MotionReveal className="hm-head">
      <span className="hm-head__mark">
        <span>{number}</span>
        {label}
      </span>
      <div className="hm-head__row">
        <h2 className="hm-head__title">{title}</h2>
        <div className="hm-head__side">
          {note ? <p className="hm-head__note">{note}</p> : null}
          {action ? (
            <Link to={action.to} className="hm-link">
              {action.label}
              <Icon name="arrow-right" size={14} />
            </Link>
          ) : null}
        </div>
      </div>
    </MotionReveal>
  );
}

export function HomePage() {
  const { templates, categories, createInvitation } = useStudio();
  const navigate = useNavigate();
  const { language, tr } = useLanguage();

  const stepKeys = [
    { number: '01', title: 'homeStep1Title', text: 'homeStep1Text', meta: 'homeStep1Meta' },
    { number: '02', title: 'homeStep2Title', text: 'homeStep2Text', meta: 'homeStep2Meta' },
    { number: '03', title: 'homeStep3Title', text: 'homeStep3Text', meta: 'homeStep3Meta' },
  ] as const;

  const capabilityKeys = [
    { title: 'homeCapMusicTitle', text: 'homeCapMusicText', note: 'homeCapMusicNote' },
    { title: 'homeCapRsvpTitle', text: 'homeCapRsvpText', note: 'homeCapRsvpNote' },
    { title: 'homeCapAiTitle', text: 'homeCapAiText', note: 'homeCapAiNote' },
  ] as const;

  const featured = useMemo(
    () =>
      templates.find((template) => template.id === 'video-wedding-1-garden') ??
      templates.find((template) => template.featured) ??
      templates[0],
    [templates],
  );

  const live = useMemo(() => {
    const picks = LIVE_IDS.map((id) => templates.find((template) => template.id === id)).filter(
      (template): template is Template => Boolean(template),
    );
    if (picks.length >= 3) return picks.slice(0, 3);
    const extra = templates.filter(
      (template) => template.id !== featured?.id && !picks.some((pick) => pick.id === template.id),
    );
    return [...picks, ...extra].slice(0, 3);
  }, [templates, featured]);

  const featuredCategory = featured ? getCategory(featured.category) : null;

  const faqItems = [
    { q: tr('homeFaqQ1'), a: tr('homeFaqA1') },
    { q: tr('homeFaqQ2'), a: tr('homeFaqA2') },
    { q: tr('homeFaqQ3'), a: tr('homeFaqA3') },
    { q: tr('homeFaqQ4'), a: tr('homeFaqA4') },
    { q: tr('homeFaqQ5'), a: tr('homeFaqA5') },
  ];
  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqItems.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  };

  // The film sits below the sticky bar, so the pinned stage must measure it.
  useEffect(() => {
    const nav = document.querySelector<HTMLElement>('.nav');
    if (!nav) return;
    const root = document.documentElement;
    const apply = () => root.style.setProperty('--hm-nav', `${Math.round(nav.getBoundingClientRect().height)}px`);
    apply();
    const observer = new ResizeObserver(apply);
    observer.observe(nav);
    window.addEventListener('resize', apply);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', apply);
      root.style.removeProperty('--hm-nav');
    };
  }, []);

  const use = (template: Template) => {
    trackProductEvent('template_selected', { templateId: template.id, source: 'home' });
    const invitation = createInvitation(template);
    navigate(`/editor/${invitation.id}`);
  };

  return (
    <>
      <Seo title={tr('homeSeoTitle')} description={tr('homeSeoDescription')} jsonLd={faqJsonLd} />

      <div className="hm-film">
        <ScrollScrubVideo
          desktop="/media/intro-desktop.mp4"
          webm="/media/intro-desktop.webm"
          mobile="/media/intro-mobile.mp4"
          poster="/images/cinematic/scene-couple.jpg"
          kicker={tr('homeKicker')}
          title={tr('homeFilmTitle')}
          endHint={tr('scrubEndHint')}
          copy={
          <div className="hm-hero">
            <div className="hm-hero__frame">
              <div className="hm-hero__top">
                <span>{tr('homeHeroTopLeft')}</span>
                <span>{tr('homeHeroTopRight')}</span>
              </div>

              <div className="hm-hero__body">
                <span className="hm-hero__kicker">{tr('homeHeroKicker')}</span>
                <h1 className="hm-hero__title">
                  {tr('homeHeroTitleA')}{' '}
                  <br />
                  <em>{tr('homeHeroTitleB')}</em> {tr('homeHeroTitleC')}
                </h1>
                <p className="hm-hero__text">{tr('homeHeroText')}</p>
                <div className="hm-hero__actions">
                  <Link
                    to="/shablonlar"
                    className="btn btn--light"
                    onClick={() => trackProductEvent('hero_cta_click', { target: 'catalog' })}
                  >
                    {tr('homeHeroCta')}
                    <Icon name="arrow-right" size={15} />
                  </Link>
                  {featured ? (
                    <Link
                      to={`/shablon/${featured.id}`}
                      className="btn btn--outline-light"
                      onClick={() => trackProductEvent('hero_cta_click', { target: 'sample' })}
                    >
                      {tr('homeHeroSample')}
                    </Link>
                  ) : null}
                </div>
                <p className="hm-hero__free">{tr('homeHeroFree')}</p>
              </div>

              <div className="hm-hero__foot">
                <span className="hm-hero__hint">
                  <Icon name="arrow-down" size={13} />
                  {tr('homeHeroHint')}
                </span>
                <span className="hm-hero__stats">
                  <span>
                    <strong>{templates.length}</strong> {tr('homeStatTemplates')}
                  </span>
                  <span>
                    <strong>{categories.length}</strong> {tr('homeStatCategories')}
                  </span>
                  <span>
                    <strong>3D</strong> {tr('homeStat3d')}
                  </span>
                </span>
              </div>
            </div>
          </div>
          }
        />
      </div>

      <section className="hm-manifest">
        <div className="page">
          <div className="hm-manifest__grid">
            <MotionReveal className="hm-manifest__lead">
              <span className="eyebrow">{tr('homeManifestEyebrow')}</span>
              <h2 className="hm-manifest__title">
                {tr('homeManifestTitleA')}
                <br />
                <em>{tr('homeManifestTitleB')}</em>
              </h2>
            </MotionReveal>
            <MotionReveal variant="fade" delay={120} className="hm-manifest__copy">
              <p className="lede">{tr('homeManifestText')}</p>
              <dl className="hm-manifest__facts">
                <div>
                  <dt>{tr('homeFactTemplates')}</dt>
                  <dd>
                    <CountUp value={templates.length} />
                  </dd>
                </div>
                <div>
                  <dt>{tr('homeFactCategories')}</dt>
                  <dd>
                    <CountUp value={categories.length} />
                  </dd>
                </div>
                <div>
                  <dt>{tr('homeFactOpening')}</dt>
                  <dd>3D</dd>
                </div>
                <div>
                  <dt>{tr('homeFactLanguage')}</dt>
                  <dd>UZ · RU · EN</dd>
                </div>
              </dl>
            </MotionReveal>
          </div>
        </div>
      </section>

      {featured ? (
        <section className="hm-featured" id="tanlangan">
          <div className="page">
            <ChapterHead
              number="01"
              label={tr('homeFeaturedLabel')}
              title={
                <>
                  {tr('homeFeaturedTitleA')} <em>{tr('homeFeaturedTitleB')}</em>
                </>
              }
              note={tr('homeFeaturedNote')}
              action={{ to: '/shablonlar', label: tr('homeAllTemplates') }}
            />

            <div className="hm-featured__grid">
              <MotionReveal variant="left" className="hm-featured__visual">
                <Link
                  to={`/shablon/${featured.id}`}
                  className="hm-plate"
                  aria-label={`${featured.name} — ${tr('homeFeaturedSeeFull')}`}
                >
                  <LazyTemplatePreview template={featured} />
                  <span className="hm-plate__tag">{tr('homePlateLive')}</span>
                </Link>
                <span className="hm-plate__caption">
                  <span>
                    {categoryName(language, featured.category, featuredCategory?.name)}
                  </span>
                  <span>{styleLine(featured)}</span>
                </span>
              </MotionReveal>

              <MotionReveal variant="right" delay={90} className="hm-featured__body">
                <span className="hm-featured__index">№ {String(templates.indexOf(featured) + 1).padStart(3, '0')}</span>
                <h3 className="hm-featured__name">{featured.name}</h3>
                <p className="lede">{featured.description}</p>

                <dl className="hm-spec">
                  <div>
                    <dt>{tr('homeSpecCategory')}</dt>
                    <dd>{categoryName(language, featured.category, featuredCategory?.name)}</dd>
                  </div>
                  <div>
                    <dt>{tr('homeSpecStyle')}</dt>
                    <dd>{styleLine(featured)}</dd>
                  </div>
                  <div>
                    <dt>{tr('homeSpecOpening')}</dt>
                    <dd>
                      {featured.threeD === 'book'
                        ? tr('homeOpeningBook')
                        : featured.threeD === 'envelope'
                          ? tr('homeOpeningEnvelope')
                          : tr('homeOpeningFilm')}
                    </dd>
                  </div>
                  <div>
                    <dt>{tr('homeSpecColor')}</dt>
                    <dd className="hm-spec__dots">
                      {[featured.palette.paper, featured.palette.ink, featured.palette.accent].map(
                        (color) => (
                          <span key={color} style={{ background: color }} />
                        ),
                      )}
                      {featured.palette.name}
                    </dd>
                  </div>
                </dl>

                <div className="hm-featured__actions">
                  <button type="button" className="btn" onClick={() => use(featured)}>
                    {tr('homeFeaturedStart')}
                  </button>
                  <Link to={`/shablon/${featured.id}`} className="hm-link">
                    {tr('homeFeaturedMore')}
                    <Icon name="arrow-right" size={14} />
                  </Link>
                </div>
              </MotionReveal>
            </div>
          </div>
        </section>
      ) : null}

      <section className="hm-cats" id="kategoriyalar">
        <div className="page">
          <ChapterHead
            number="02"
            label={tr('homeCatLabel')}
            title={
              <>
                {tr('homeCatTitleA')}
                <br />
                <em>{tr('homeCatTitleB')}</em> {tr('homeCatTitleC')}
              </>
            }
            note={fill(tr('homeCatNote'), { count: categories.length })}
            action={{ to: '/shablonlar', label: tr('homeCatAction') }}
          />

          <MotionReveal variant="fade" className="hm-cats__list">
            {categories.map((category, index) => {
              const count = templates.filter((template) => template.category === category.id).length;
              return (
                <Link key={category.id} to={`/kategoriya/${category.id}`} className="hm-cat">
                  <span className="hm-cat__index">{String(index + 1).padStart(2, '0')}</span>
                  <span className="hm-cat__name">
                    {categoryName(language, category.id, category.name)}
                  </span>
                  <span className="hm-cat__latin">{category.latin}</span>
                  <span className="hm-cat__count">{count}</span>
                  <Icon name="arrow-right" size={15} className="hm-cat__arrow" />
                </Link>
              );
            })}
          </MotionReveal>
        </div>
      </section>

      <section className="hm-live-sec">
        <div className="page">
          <ChapterHead
            number="03"
            label={tr('homeLiveLabel')}
            title={
              <>
                {tr('homeLiveTitleA')}
                <br />
                <em>{tr('homeLiveTitleB')}</em>
              </>
            }
            note={tr('homeLiveNote')}
            action={{ to: '/shablonlar', label: tr('homeLiveAction') }}
          />

          <div className="hm-live">
            {live.map((template, index) => (
              <MotionReveal key={template.id} delay={index * 110} className="hm-live__item">
                <Link
                  to={`/shablon/${template.id}`}
                  className="hm-live__link"
                  aria-label={`${template.name} — ${tr('homeHeroSample').toLowerCase()}`}
                >
                  <span className="hm-live__chrome">
                    <span className="hm-live__dot" />
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <LazyTemplatePreview template={template} />
                  <span className="hm-live__open">
                    {tr('homeLiveOpen')}
                    <Icon name="external" size={13} />
                  </span>
                </Link>
                <span className="hm-live__caption">
                  <span>{template.name}</span>
                  <span>{categoryName(language, template.category, getCategory(template.category).name)}</span>
                </span>
              </MotionReveal>
            ))}
          </div>
        </div>
      </section>

      <section className="hm-process" id="qanday">
        <div className="page">
          <MotionReveal className="hm-process__head">
            <span className="hm-process__kicker">{tr('homeProcessKicker')}</span>
            <h2 className="hm-process__title">
              {tr('homeProcessTitleA')}
              <br />
              <em>{tr('homeProcessTitleB')}</em>
            </h2>
          </MotionReveal>

          <ol className="hm-steps">
            {stepKeys.map((step, index) => (
              <MotionReveal key={step.number} as="li" className="hm-step" delay={index * 90}>
                <span className="hm-step__num">{step.number}</span>
                <h3 className="hm-step__title">{tr(step.title)}</h3>
                <p className="hm-step__text">{tr(step.text)}</p>
                <span className="hm-step__meta">{tr(step.meta)}</span>
              </MotionReveal>
            ))}
          </ol>

          <MotionReveal variant="fade" className="hm-process__foot">
            <Link to="/shablonlar" className="btn btn--light">
              {tr('homeProcessCta')}
              <Icon name="arrow-right" size={15} />
            </Link>
            <span>{tr('homeProcessFoot')}</span>
          </MotionReveal>
        </div>
      </section>

      <section className="hm-split">
        <div className="page hm-split__grid">
          <MotionReveal variant="left" className="hm-split__media">
            <img
              src="/images/rings.jpg"
              alt={tr('homeSplitAlt')}
              loading="lazy"
              width={1184}
              height={880}
            />
            <span className="hm-split__label">{tr('homeSplitLabel')}</span>
          </MotionReveal>

          <MotionReveal variant="right" delay={90} className="hm-split__body">
            <span className="eyebrow">{tr('homeSplitEyebrow')}</span>
            <h2 className="hm-split__title">
              {tr('homeSplitTitleA')}
              <br />
              <em>{tr('homeSplitTitleB')}</em>
            </h2>
            <p className="lede">{tr('homeSplitText')}</p>
            <ul className="hm-list">
              <li>
                <span>01</span>
                <div>
                  <strong>{tr('homeSplitLi1Title')}</strong>
                  <p>{tr('homeSplitLi1Text')}</p>
                </div>
              </li>
              <li>
                <span>02</span>
                <div>
                  <strong>{tr('homeSplitLi2Title')}</strong>
                  <p>{tr('homeSplitLi2Text')}</p>
                </div>
              </li>
              <li>
                <span>03</span>
                <div>
                  <strong>{tr('homeSplitLi3Title')}</strong>
                  <p>{tr('homeSplitLi3Text')}</p>
                </div>
              </li>
            </ul>
            <div className="hm-split__actions">
              <Link to="/shablonlar" className="btn">
                {tr('homeSplitCta')}
              </Link>
              <span className="small">{tr('homeSplitNote')}</span>
            </div>
          </MotionReveal>
        </div>
      </section>

      <section className="hm-caps">
        <div className="page">
          <MotionReveal className="hm-caps__head">
            <span className="eyebrow">{tr('homeCapsEyebrow')}</span>
            <h2 className="hm-caps__title">{tr('homeCapsTitle')}</h2>
          </MotionReveal>
          <div className="hm-caps__grid">
            {capabilityKeys.map((capability, index) => (
              <MotionReveal key={capability.title} as="article" className="hm-cap" delay={index * 90}>
                <h3 className="hm-cap__title">{tr(capability.title)}</h3>
                <p className="hm-cap__text">{tr(capability.text)}</p>
                <p className="hm-cap__note">{tr(capability.note)}</p>
              </MotionReveal>
            ))}
          </div>
        </div>
      </section>

      <section className="hm-faq" id="savollar">
        <div className="page">
          <ChapterHead
            number="07"
            label={tr('homeFaqEyebrow').replace(/^07\s*—\s*/, '')}
            title={
              <>
                {tr('homeFaqTitleA')} <em>{tr('homeFaqTitleB')}</em>
              </>
            }
            note={tr('homeFaqNote')}
          />
          <div className="hm-faq__list">
            {faqItems.map((item, index) => (
              <details key={item.q} className="hm-faq__item">
                <summary className="hm-faq__summary">
                  <span className="hm-faq__num">{String(index + 1).padStart(2, '0')}</span>
                  <span className="hm-faq__q">{item.q}</span>
                  <Icon name="chevron-down" size={16} className="hm-faq__icon" />
                </summary>
                <p className="hm-faq__a">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="hm-final">
        <div className="hm-final__bg" aria-hidden="true">
          <img src="/images/venue.jpg" alt="" loading="lazy" />
        </div>
        <div className="page hm-final__inner">
          <MotionReveal variant="fade" className="hm-final__copy">
            <span className="hm-final__kicker">{tr('homeFinalKicker')}</span>
            <h2 className="hm-final__title">
              {tr('homeFinalTitleA')}
              <br />
              <em>{tr('homeFinalTitleB')}</em>
            </h2>
            <p>{tr('homeFinalText')}</p>
          </MotionReveal>
          <MotionReveal variant="fade" delay={120} className="hm-final__actions">
            <Link to="/shablonlar" className="btn btn--light">
              {tr('homeHeroCta')}
              <Icon name="arrow-right" size={15} />
            </Link>
            <Link to="/boshqaruv" className="btn btn--outline-light">
              {tr('navProjects')}
            </Link>
          </MotionReveal>
        </div>
      </section>
    </>
  );
}
