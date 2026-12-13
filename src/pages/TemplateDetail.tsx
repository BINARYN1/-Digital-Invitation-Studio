import { Suspense, lazy, useEffect, useMemo, useState } from 'react';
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
import { getCategory, LAYOUTS } from '../lib/templates/catalog';
import { artDirection, styleLine } from '../lib/templates/descriptor';
import { styleOf } from '../lib/templates/styles';
import { recordRecentTemplate } from '../lib/templates/recent';
import { videoFamilyOf } from '../components/TemplateCard';
import { musicEngine } from '../lib/music';
import { getQualityProfile } from '../lib/quality';
import type { Template } from '../lib/types';

// 3D is downloaded only when the visitor asks for the opener preview.
const EnvelopeScene = lazy(() =>
  import('../components/three/EnvelopeScene').then((module) => ({ default: module.EnvelopeScene })),
);
const BookScene = lazy(() =>
  import('../components/three/BookScene').then((module) => ({ default: module.BookScene })),
);

type View = 'card' | '3d' | 'experience';

export function TemplateDetailPage() {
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

  useEffect(() => {
    setOpened(false);
    setView(isVintageTvId(id) ? 'experience' : 'card');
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

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (full) setFull(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [full]);

  if (!template || !preview) {
    return (
      <div className="page page-head">
        <Seo title="Shablon topilmadi — Taklifnoma Studio" />
        <span className="eyebrow">Kutubxona</span>
        <h1 className="display display--lg">Shablon topilmadi</h1>
        <p className="lede">Bu shablon o&apos;chirilgan yoki havola noto&apos;g&apos;ri.</p>
        <Link to="/shablonlar" className="btn" style={{ marginTop: 20 }}>
          Kutubxonaga qaytish
        </Link>
      </div>
    );
  }

  const category = getCategory(template.category);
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

  const use = (item: Template) => {
    const invitation = createInvitation(item);
    navigate(`/editor/${invitation.id}`);
  };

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
          <span className="td__stage-label">Interaktiv kino — to‘liq tajriba</span>
        ) : (
        <div className="seg seg--sm">
          <button
            type="button"
            className={view === 'card' ? 'is-active' : ''}
            onClick={() => setView('card')}
          >
            Taklifnoma
          </button>
          {is3D ? (
            <button
              type="button"
              className={view === '3d' ? 'is-active' : ''}
              onClick={() => setView('3d')}
            >
              3D ochilish
            </button>
          ) : null}
          <button
            type="button"
            className={view === 'experience' ? 'is-active' : ''}
            onClick={() => setView('experience')}
          >
            Tajriba
          </button>
        </div>
        )}

        <div className="td__stage-tools">
          <div className="seg seg--sm">
            <button
              type="button"
              className={`icon-btn${device === 'desktop' ? ' is-active' : ''}`}
              onClick={() => setDevice('desktop')}
              aria-label="Kompyuter ko'rinishi"
            >
              <Icon name="laptop" size={15} />
            </button>
            <button
              type="button"
              className={`icon-btn${device === 'mobile' ? ' is-active' : ''}`}
              onClick={() => setDevice('mobile')}
              aria-label="Telefon ko'rinishi"
            >
              <Icon name="phone" size={15} />
            </button>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setFull((value) => !value)}
            aria-label={full ? 'To\'liq ekrandan chiqish' : "To'liq ekran"}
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
            <Suspense fallback={<span className="small">3D yuklanmoqda…</span>}>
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
              {opened ? 'Yopish' : template.threeD === 'book' ? 'Kitobni ochish' : 'Konvertni ochish'}
            </button>
          </div>
        ) : (
          <ScaledFrame
            baseWidth={820}
            baseHeight={1180}
            maxWidth={device === 'mobile' ? 380 : 560}
            className="td__frame"
          >
            <InvitationCanvas invitation={preview} />
          </ScaledFrame>
        )}
      </div>
    </div>
  );

  return (
    <>
      <Seo
        title={`${template.name} — ${category.name} shabloni`}
        description={`${template.name}: ${styleLine(template)}. ${template.description}`}
      />

      <div className="page mk-head td__head">
        <nav className="mk-head__crumbs" aria-label="Bo'limlar">
          <Link to="/shablonlar">Shablonlar</Link>
          <span aria-hidden="true">/</span>
          <Link to={`/kategoriya/${category.id}`}>{category.name}</Link>
        </nav>
      </div>

      <div className="page td">
        <div className="td__main">{previewBody}</div>

        <aside className="td__side">
          <span className="td__cat">{category.name}</span>
          <h1 className="display display--md">{template.name}</h1>
          <p className="td__desc">{template.description}</p>

          <dl className="td__facts">
            <div>
              <dt>Uslub</dt>
              <dd>{artDirection(template)}</dd>
            </div>
            <div>
              <dt>Dizayn uslubi</dt>
              <dd>{styleOf(template).label}</dd>
            </div>
            <div>
              <dt>Kompozitsiya</dt>
              <dd>{LAYOUTS.find((layout) => layout.id === template.layout)?.name}</dd>
            </div>
            <div>
              <dt>Ochilish</dt>
              <dd>
                {isTv
                  ? 'Interaktiv televizor'
                  : template.threeD === 'envelope'
                  ? '3D konvert'
                  : template.threeD === 'book'
                    ? '3D kitob'
                    : 'Oddiy ochilish'}
              </dd>
            </div>
            <div>
              <dt>Palitra</dt>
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
            <button type="button" className="btn td__use" onClick={() => use(template)}>
              Ushbu dizaynni tanlash
              <Icon name="arrow-right" size={15} />
            </button>
            <div className="td__actions-row">
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={() => toggleFavorite(template.id)}
              >
                <Icon name="heart" size={14} />
                {favorite ? 'Sevimlilarda' : 'Sevimlilarga'}
              </button>
              <button
                type="button"
                className={`btn btn--secondary btn--sm${musicOn ? ' is-active' : ''}`}
                onClick={toggleMusic}
                aria-pressed={musicOn}
              >
                <Icon name="music" size={14} />
                {musicOn ? 'Musiqa yoniq' : 'Musiqa'}
              </button>
            </div>
          </div>

          <p className="td__hint">
            Ko&apos;rinish namunaviy matn bilan. Tanlaganingizdan so&apos;ng barcha maydonlarni
            o&apos;zingizga moslaysiz — bu bepul va brauzerda saqlanadi.
          </p>
        </aside>
      </div>

      {siblings.length > 0 ? (
        <section className="section">
          <div className="page">
            <div className="section__head">
              <div>
                <span className="eyebrow">Video oila {family}</span>
                <h2 className="display display--md">Shu oiladagi variantlar</h2>
              </div>
            </div>
            <div className="tgrid tgrid--market">
              {siblings.map((item) => (
                <TemplateCard key={item.id} template={item} onUse={use} />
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
                <span className="eyebrow">{category.name}</span>
                <h2 className="display display--md">Shu turdagi boshqa shablonlar</h2>
              </div>
              <Link to={`/kategoriya/${category.id}`} className="btn btn--ghost btn--sm">
                Barchasi
                <Icon name="arrow-right" size={14} />
              </Link>
            </div>
            <div className="tgrid tgrid--market">
              {related.map((item) => (
                <TemplateCard key={item.id} template={item} onUse={use} />
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
