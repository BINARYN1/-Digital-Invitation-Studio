import { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useStudio } from '../state/StudioContext';
import { Seo } from '../components/Seo';
import { Icon } from '../components/Icon';
import { InvitationCanvas } from '../components/invitation/InvitationCanvas';
import { ScaledFrame } from '../components/invitation/ScaledFrame';
import { InvitationExperience } from '../components/experience/InvitationExperience';
import { VintageTvInvitation } from '../components/experience/VintageTvInvitation';
import { isVintageTvId, usesVintageTvExperience } from '../lib/templates/experiences';
import { TemplateCard } from '../components/TemplateCard';
import { previewInvitation } from '../lib/invitation';
import { resolveInvitationVideo } from '../lib/designs';
import { resolveVideoTemplateConfig } from '../lib/video-mapping';
import { getCategory, LAYOUTS } from '../lib/templates/catalog';
import { artDirection, styleLine } from '../lib/templates/descriptor';
import { previewOpening } from '../lib/templates/preview';
import { darkRomanceCompositionName } from '../components/invitation/darkRomance';
import { handPaintedCompositionName } from '../components/invitation/handPainted';
import { unusualShapeCompositionName } from '../components/invitation/unusualShapes';
import { heritageCompositionName } from '../components/invitation/heritage';
import { royalCompositionName } from '../components/invitation/royal';
import { pressedFlowerCompositionName } from '../components/invitation/pressedFlowers';
import { waxSealCompositionName } from '../components/invitation/waxSeal';
import { packagingCompositionName } from '../components/invitation/luxuryPackaging';
import { nextGenCompositionName } from '../components/invitation/nextGen';
import { styleOf } from '../lib/templates/styles';
import { recordRecentTemplate } from '../lib/templates/recent';
import { videoFamilyOf } from '../components/TemplateCard';
import { musicEngine } from '../lib/music';
import { getQualityProfile } from '../lib/quality';
import { trackProductEvent } from '../lib/product-analytics';
import { absoluteUrl } from '../lib/site';
import type { Template } from '../lib/types';
import { categoryDescription, categoryName, fill, useLanguage } from '../lib/i18n';

// 3D is downloaded only when the visitor asks for the opener preview.
const EnvelopeScene = lazy(() =>
  import('../components/three/EnvelopeScene').then((module) => ({ default: module.EnvelopeScene })),
);
const BookScene = lazy(() =>
  import('../components/three/BookScene').then((module) => ({ default: module.BookScene })),
);

type View = 'card' | '3d' | 'experience';

export function TemplateDetailPage() {
  const { language, tr } = useLanguage();
  const { id } = useParams<{ id: string }>();
  const { templates, favorites, toggleFavorite, createInvitation } = useStudio();
  const navigate = useNavigate();
  const template = templates.find((item) => item.id === id) ?? null;

  const [view, setView] = useState<View>('card');
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [full, setFull] = useState(false);
  const [opened, setOpened] = useState(false);
  const [musicOn, setMusicOn] = useState(false);

  const preview = useMemo(() => (template ? previewInvitation(template) : null), [template]);
  const opening = useMemo(() => (template ? previewOpening(template) : null), [template]);
  const film = useMemo(() => (preview ? resolveInvitationVideo(preview) : null), [preview]);

  useEffect(() => {
    setOpened(false);
    setView(isVintageTvId(id) || (id && resolveVideoTemplateConfig(id)) ? 'experience' : 'card');
    setMusicOn(false);
    musicEngine.pause();
    if (id) recordRecentTemplate(id);
  }, [id]);

  useEffect(
    () => () => {
      musicEngine.pause();
    },
    [],
  );

  // If the engine stops on an error (blocked autoplay, bad file), the button must follow.
  useEffect(
    () =>
      musicEngine.subscribe((state) => {
        if (!state.playing && !state.loading && !state.buffering) setMusicOn(false);
      }),
    [],
  );

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (full) setFull(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [full]);

  const openTemplate = useCallback(
    (item: Template) => {
      trackProductEvent('template_selected', { templateId: item.id, source: 'detail' });
      const invitation = createInvitation(item);
      navigate(`/editor/${invitation.id}`);
    },
    [createInvitation, navigate],
  );

  if (!template || !preview) {
    return (
      <div className="page page-head">
        <Seo title={`${tr('tdNotFoundTitle')} — Taklifnoma Studio`} noindex />
        <span className="eyebrow">{tr('tdNotFoundEyebrow')}</span>
        <h1 className="display display--lg">{tr('tdNotFoundTitle')}</h1>
        <p className="lede">{tr('tdNotFoundText')}</p>
        <div className="notfound__actions" style={{ justifyContent: 'flex-start' }}>
          <Link to="/shablonlar" className="btn">
            {tr('tdBackLibrary')}
          </Link>
          <Link to="/" className="btn btn--secondary">
            {tr('nfHome')}
          </Link>
        </div>
      </div>
    );
  }

  const category = getCategory(template.category);
  const categoryTitle = categoryName(language, category.id, category.name);
  const categoryText = categoryDescription(language, category.id, category.description);
  const is3D = template.threeD !== 'none';
  const isTv = usesVintageTvExperience(preview);
  const favorite = favorites.includes(template.id);
  const family = videoFamilyOf(template.id);
  // Two templates of the same film family: same palette and film, another
  // composition. Shown before the generic "same category" suggestions.
  const siblings = family
    ? templates
        .filter((item) => item.id !== template.id && videoFamilyOf(item.id) === family)
        .slice(0, 3)
    : [];
  const related = templates
    .filter(
      (item) =>
        item.category === template.category &&
        item.id !== template.id &&
        !siblings.some((sibling) => sibling.id === item.id),
    )
    .slice(0, 3);

  const toggleMusic = () => {
    if (musicOn) {
      musicEngine.pause();
      setMusicOn(false);
      return;
    }
    setMusicOn(true);
    const trackId = preview.music.trackId ?? 'oqshom';
    void musicEngine.play(trackId, 0.5).then((started) => {
      if (!started) setMusicOn(false);
    });
  };

  const previewBody = (
    <div className={`td__stage td__stage--${device}${full ? ' is-full' : ''}`}>
      <div className="td__stage-bar">
        {isTv ? (
          <span className="td__stage-label">{tr('tdTvLabel')}</span>
        ) : (
        <div className="seg seg--sm">
          <button
            type="button"
            className={view === 'card' ? 'is-active' : ''}
            aria-pressed={view === 'card'}
            onClick={() => setView('card')}
          >
            {tr('tdTabInvitation')}
          </button>
          {is3D ? (
            <button
              type="button"
              className={view === '3d' ? 'is-active' : ''}
              aria-pressed={view === '3d'}
              onClick={() => setView('3d')}
            >
              {tr('tdTab3d')}
            </button>
          ) : null}
          <button
            type="button"
            className={view === 'experience' ? 'is-active' : ''}
            aria-pressed={view === 'experience'}
            onClick={() => setView('experience')}
          >
            {tr('tdTabExperience')}
          </button>
        </div>
        )}

        <div className="td__stage-tools">
          <div className="seg seg--sm">
            <button
              type="button"
              className={`icon-btn${device === 'desktop' ? ' is-active' : ''}`}
              onClick={() => setDevice('desktop')}
              aria-label={tr('tdViewDesktop')}
              aria-pressed={device === 'desktop'}
            >
              <Icon name="laptop" size={15} />
            </button>
            <button
              type="button"
              className={`icon-btn${device === 'mobile' ? ' is-active' : ''}`}
              onClick={() => setDevice('mobile')}
              aria-label={tr('tdViewMobile')}
              aria-pressed={device === 'mobile'}
            >
              <Icon name="phone" size={15} />
            </button>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setFull((value) => !value)}
            aria-label={full ? tr('tdFullscreenExit') : tr('tdFullscreen')}
            aria-pressed={full}
          >
            <Icon name={full ? 'close' : 'expand'} size={16} />
          </button>
        </div>
      </div>

      <div className="td__canvas">
        {isTv ? (
          <div className="td__tv">
            <VintageTvInvitation
              invitation={preview}
              embedded
              hasMusic={Boolean(preview.music.trackId)}
              musicPlaying={musicOn}
              onToggleMusic={toggleMusic}
            />
          </div>
        ) : view === 'experience' ? (
          <div style={{ maxHeight: 720, overflowY: 'auto' }}>
            <InvitationExperience
              key={`${template.id}:${preview.design.layout}`}
              embedded
              invitation={preview}
              onRsvp={async () => undefined}
              onShare={() => undefined}
              shareNote={null}
              musicPlaying={musicOn}
              onToggleMusic={toggleMusic}
              hasMusic={Boolean(preview.music.trackId)}
            />
          </div>
        ) : view === '3d' ? (
          <div className="td__scene">
            <Suspense fallback={<span className="small">{tr('tdLoading3d')}</span>}>
              {template.threeD === 'book' ? (
                <BookScene
                  invitation={preview}
                  opened={opened}
                  page={opened ? 1 : 0}
                  quality={getQualityProfile()}
                />
              ) : (
                <EnvelopeScene invitation={preview} opened={opened} quality={getQualityProfile()} />
              )}
            </Suspense>
            <button
              type="button"
              className="btn btn--secondary btn--sm td__scene-btn"
              onClick={() => setOpened((value) => !value)}
            >
              {opened ? tr('tdClose') : template.threeD === 'book' ? tr('tdOpenBook') : tr('tdOpenEnvelope')}
            </button>
          </div>
        ) : (
          <ScaledFrame
            baseWidth={820}
            baseHeight={1180}
            maxWidth={device === 'mobile' ? 380 : 560}
            className="td__frame"
          >
            <InvitationCanvas
              key={`${template.id}:${preview.design.layout}`}
              invitation={preview}
            />
          </ScaledFrame>
        )}
      </div>
      {view === 'experience' && !isTv ? (
        <p className="td__preview-note">{tr('tdExperiencePreviewNote')}</p>
      ) : null}
    </div>
  );

  return (
    <>
      <Seo
        title={fill(tr('tdTplSeo'), { name: template.name, category: categoryTitle })}
        description={`${template.name}: ${styleLine(template)}. ${template.description}`}
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'CreativeWork',
          name: template.name,
          description: template.description,
          genre: categoryTitle,
          url: absoluteUrl(`/shablon/${template.id}`),
          image: absoluteUrl('/images/og-default.jpg'),
          isPartOf: {
            '@type': 'CollectionPage',
            name: 'Taklifnoma Studio templates',
            url: absoluteUrl('/shablonlar'),
          },
          provider: {
            '@type': 'Organization',
            name: 'Taklifnoma Studio',
            url: absoluteUrl('/'),
          },
        }}
      />

      <div className="page mk-head td__head">
        <nav className="mk-head__crumbs" aria-label={tr('tplBreadcrumbs')}>
          <Link to="/shablonlar">{tr('navTemplates')}</Link>
          <span aria-hidden="true">/</span>
          <Link to={`/kategoriya/${category.id}`}>{categoryTitle}</Link>
        </nav>
      </div>

      <div className="page td">
        <div className="td__main">{previewBody}</div>

        <aside className="td__side">
          <span className="td__cat">{categoryTitle}</span>
          <h1 className="display display--md">{template.name}</h1>
          <p className="td__desc">{categoryText || template.description}</p>

          <dl className="td__facts">
            <div>
              <dt>{tr('tdFactStyle')}</dt>
              <dd>{artDirection(template)}</dd>
            </div>
            <div>
              <dt>{tr('tdFactDesignStyle')}</dt>
              <dd>{styleOf(template).label}</dd>
            </div>
            <div>
              <dt>{tr('tdFactLayout')}</dt>
              <dd>
                {nextGenCompositionName(preview) ??
                  darkRomanceCompositionName(preview) ??
                  handPaintedCompositionName(preview) ??
                  unusualShapeCompositionName(preview) ??
                  heritageCompositionName(preview) ??
                  royalCompositionName(preview) ??
                  pressedFlowerCompositionName(preview) ??
                  waxSealCompositionName(preview) ??
                  packagingCompositionName(preview) ??
                  LAYOUTS.find((layout) => layout.id === template.layout)?.name}
              </dd>
            </div>
            <div>
              <dt>{tr('tdFactOpening')}</dt>
              <dd>
                {isTv ? tr('tdInteractiveTv') : opening?.label}
                {!isTv && opening ? (
                  <span className="td__fact-note">
                    {opening.note}{opening.experienceNote ? ` · ${opening.experienceLabel}: ${opening.experienceNote}` : ''}
                  </span>
                ) : null}
                {!isTv && film?.hasVideo ? (
                  <span className="td__fact-note">
                    Video: {film.videoName}
                    {film.source === 'custom' ? ' (custom film)' : ''}
                  </span>
                ) : null}
              </dd>
            </div>
            <div>
              <dt>{tr('tdFactPalette')}</dt>
              <dd className="td__palette">
                <span className="swatch" style={{ background: template.palette.paper }} />
                <span className="swatch" style={{ background: template.palette.ink }} />
                <span className="swatch" style={{ background: template.palette.accent }} />
                {template.palette.name}
              </dd>
            </div>
          </dl>

          <div className="td__traits">
            {template.traits.map((trait) => (
              <span key={trait} className="tag">
                {trait}
              </span>
            ))}
          </div>

          <div className="td__actions">
            <button type="button" className="btn td__use" onClick={() => openTemplate(template)}>
              {tr('tdUseDesign')}
              <Icon name="arrow-right" size={15} />
            </button>
            <div className="td__actions-row">
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={() => toggleFavorite(template.id)}
              >
                <Icon name="heart" size={14} />
                {favorite ? tr('tdInFavorites') : tr('tdAddFavorites')}
              </button>
              <button
                type="button"
                className={`btn btn--secondary btn--sm${musicOn ? ' is-active' : ''}`}
                onClick={toggleMusic}
                aria-pressed={musicOn}
              >
                <Icon name="music" size={14} />
                {musicOn ? tr('tdMusicOn') : tr('tdMusic')}
              </button>
            </div>
          </div>

          <p className="td__hint">{tr('tdHint')}</p>
        </aside>
      </div>

      {siblings.length > 0 ? (
        <section className="section">
          <div className="page">
            <div className="section__head">
              <div>
                <span className="eyebrow">{fill(tr('tdFamilyEyebrow'), { family: family ?? '' })}</span>
                <h2 className="display display--md">{tr('tdFamilyTitle')}</h2>
              </div>
            </div>
            <div className="tgrid tgrid--market">
              {siblings.map((item) => (
                <TemplateCard key={item.id} template={item} onUse={openTemplate} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {related.length > 0 ? (
        <section className="section">
          <div className="page">
            <div className="section__head">
              <div>
                <span className="eyebrow">{categoryTitle}</span>
                <h2 className="display display--md">{tr('tdRelatedTitle')}</h2>
              </div>
              <Link to={`/kategoriya/${category.id}`} className="btn btn--ghost btn--sm">
                {tr('tdAll')}
                <Icon name="arrow-right" size={14} />
              </Link>
            </div>
            <div className="tgrid tgrid--market">
              {related.map((item) => (
                <TemplateCard key={item.id} template={item} onUse={openTemplate} />
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
