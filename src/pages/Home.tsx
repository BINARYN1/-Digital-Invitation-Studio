import { useEffect, useMemo, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStudio } from '../state/StudioContext';
import { getCategory } from '../lib/templates/catalog';
import { styleLine } from '../lib/templates/descriptor';
import { Seo } from '../components/Seo';
import { Icon } from '../components/Icon';
import { TemplatePreview } from '../components/invitation/TemplatePreview';
import { ScrollScrubVideo } from '../components/experience/ScrollScrubVideo';
import { CountUp, MotionReveal } from '../components/Motion';
import type { Template } from '../lib/types';
import '../styles/home.css';

const LIVE_IDS = ['nikoh-zarafshon', 'fotiha-oqshomi', 'yubiley-60'];

const STEPS = [
  {
    number: '01',
    title: 'Shablonni tanlang',
    text: "Tadbir turi bo'yicha filtrlang. Har bir shablon — tayyor kompozitsiya: qog'oz, shrift, rang.",
    meta: '104 kompozitsiya · 11 tadbir turi',
  },
  {
    number: '02',
    title: "O'zingizga moslang",
    text: 'Ismlar, sana, manzil, suratlar va musiqa. Tahrir paytida taklifnoma jonli ko\u2019rinadi.',
    meta: 'Vizual muharrir · jonli ko\u2019rinish',
  },
  {
    number: '03',
    title: 'Havolani ulashing',
    text: "Nashr eting, QR kod bilan tarqating. Mehmonlar javobini bir joyda kuzatib boring.",
    meta: 'Shaxsiy havola · RSVP · QR',
  },
];

const CAPABILITIES = [
  {
    title: 'Musiqa',
    text: 'Oltita original ambient trek. Mehmon uchun ovozsiz rejim ham bor.',
    note: 'Barcha treklar brauzerda sintezlanadi.',
  },
  {
    title: 'RSVP',
    text: "Tashrif statistikasi, javoblar jadvali va QR kod orqali ro'yxatga olish.",
    note: "Kuzatuv shaxsiy havola orqali ishlaydi.",
  },
  {
    title: 'AI yordamchi',
    text: "Matnni sayqallash va uch tilda tarjima — kalit ulanganda.",
    note: "Kalit brauzerga tushmaydi.",
  },
];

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
    const invitation = createInvitation(template);
    navigate(`/editor/${invitation.id}`);
  };

  return (
    <>
      <Seo
        title="Taklifnoma Studio — film kabi ochiladigan raqamli taklifnomalar"
        description="3D konvert, jonli musiqa va RSVP bir havolada. 104 tayyor kompozitsiya, 11 tadbir turi: nikoh, fotiha, beshik, yubiley, korporativ."
      />

      <div className="hm-film">
        <ScrollScrubVideo
          desktop="/media/intro-desktop.mp4"
          mobile="/media/intro-mobile.mp4"
          poster="/images/cinematic/scene-couple.jpg"
          kicker="Taklifnoma Studio"
          title="Har bir taklif film kabi ochiladi"
          copy={
          <div className="hm-hero">
            <div className="hm-hero__frame">
              <div className="hm-hero__top">
                <span>Raqamli taklifnomalar studiyasi</span>
                <span>Toshkent · 2026</span>
              </div>

              <div className="hm-hero__body">
                <span className="hm-hero__kicker">Film kabi ochiladigan taklif</span>
                <h1 className="hm-hero__title">
                  Har bir taklif
                  <br />
                  <em>film kabi</em> ochiladi.
                </h1>
                <p className="hm-hero__text">
                  Muhri bosilgan konvert, jonli musiqa va bitta havolada butun marosim. Shablondan
                  boshlang — matn, surat va sanani o&apos;zingizga moslang.
                </p>
                <div className="hm-hero__actions">
                  <Link to="/shablonlar" className="btn btn--light">
                    Taklifnoma yaratish
                    <Icon name="arrow-right" size={15} />
                  </Link>
                  {featured ? (
                    <Link to={`/shablon/${featured.id}`} className="btn btn--outline-light">
                      Namunani ochish
                    </Link>
                  ) : null}
                </div>
              </div>

              <div className="hm-hero__foot">
                <span className="hm-hero__hint">
                  <Icon name="arrow-down" size={13} />
                  Suring — film boshlanadi
                </span>
                <span className="hm-hero__stats">
                  <span>
                    <strong>{templates.length}</strong> shablon
                  </span>
                  <span>
                    <strong>{categories.length}</strong> tadbir turi
                  </span>
                  <span>
                    <strong>3D</strong> konvert va kitob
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
              <span className="eyebrow">Nega taklifnoma</span>
              <h2 className="hm-manifest__title">
                Taklifnoma — bu birinchi
                <br />
                <em>taassurot.</em>
              </h2>
            </MotionReveal>
            <MotionReveal variant="fade" delay={120} className="hm-manifest__copy">
              <p className="lede">
                Mehmon havolani ochganda birinchi bo&apos;lib ko&apos;radigan narsa — ohang, qog&apos;oz
                va yorug&apos;lik. Shuning uchun har bir shablon noldan yasalgan: konvert, sahifa va
                matn bitta kompozitsiyada.
              </p>
              <dl className="hm-manifest__facts">
                <div>
                  <dt>Shablonlar</dt>
                  <dd>
                    <CountUp value={templates.length} />
                  </dd>
                </div>
                <div>
                  <dt>Tadbir turlari</dt>
                  <dd>
                    <CountUp value={categories.length} />
                  </dd>
                </div>
                <div>
                  <dt>Ochilish</dt>
                  <dd>3D</dd>
                </div>
                <div>
                  <dt>Til</dt>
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
              label="Tanlangan"
              title={
                <>
                  Oyning <em>kompozitsiyasi</em>
                </>
              }
              note="Har oy bitta shablonni qo'lda tanlaymiz va uni batafsil ochib beramiz."
              action={{ to: '/shablonlar', label: 'Barcha shablonlar' }}
            />

            <div className="hm-featured__grid">
              <MotionReveal variant="left" className="hm-featured__visual">
                <Link
                  to={`/shablon/${featured.id}`}
                  className="hm-plate"
                  aria-label={`${featured.name} — to'liq ko'rish`}
                >
                  <TemplatePreview template={featured} />
                  <span className="hm-plate__tag">Jonli ko&apos;rinish</span>
                </Link>
                <span className="hm-plate__caption">
                  <span>{featuredCategory?.name}</span>
                  <span>{styleLine(featured)}</span>
                </span>
              </MotionReveal>

              <MotionReveal variant="right" delay={90} className="hm-featured__body">
                <span className="hm-featured__index">№ {String(templates.indexOf(featured) + 1).padStart(3, '0')}</span>
                <h3 className="hm-featured__name">{featured.name}</h3>
                <p className="lede">{featured.description}</p>

                <dl className="hm-spec">
                  <div>
                    <dt>Kategoriya</dt>
                    <dd>{featuredCategory?.name}</dd>
                  </div>
                  <div>
                    <dt>Uslub</dt>
                    <dd>{styleLine(featured)}</dd>
                  </div>
                  <div>
                    <dt>Ochilish</dt>
                    <dd>
                      {featured.threeD === 'book'
                        ? '3D kitob'
                        : featured.threeD === 'envelope'
                          ? '3D konvert'
                          : 'Film'}
                    </dd>
                  </div>
                  <div>
                    <dt>Rang</dt>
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
                    Shu shablondan boshlash
                  </button>
                  <Link to={`/shablon/${featured.id}`} className="hm-link">
                    Batafsil ko&apos;rish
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
            label="Kategoriyalar"
            title={
              <>
                Qanday kun?
                <br />
                <em>Shunga mos</em> taklif.
              </>
            }
            note={`${categories.length} tadbir turi — har birida bir nechta kompozitsiya.`}
            action={{ to: '/shablonlar', label: 'Filtr bilan tanlash' }}
          />

          <MotionReveal variant="fade" className="hm-cats__list">
            {categories.map((category, index) => {
              const count = templates.filter((template) => template.category === category.id).length;
              return (
                <Link key={category.id} to={`/kategoriya/${category.id}`} className="hm-cat">
                  <span className="hm-cat__index">{String(index + 1).padStart(2, '0')}</span>
                  <span className="hm-cat__name">{category.name}</span>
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
            label="Tirik nusxalar"
            title={
              <>
                Bu rasm emas.
                <br />
                <em>Taklifnomaning o&apos;zi.</em>
              </>
            }
            note="Quyidagi uchta karta — haqiqiy sahifa. Har biri ochilganda mehmon ko'radigan narsani ko'rsatadi."
            action={{ to: '/shablonlar', label: 'Hammasini ochish' }}
          />

          <div className="hm-live">
            {live.map((template, index) => (
              <MotionReveal key={template.id} delay={index * 110} className="hm-live__item">
                <Link
                  to={`/shablon/${template.id}`}
                  className="hm-live__link"
                  aria-label={`${template.name} — namunani ochish`}
                >
                  <span className="hm-live__chrome">
                    <span className="hm-live__dot" />
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <TemplatePreview template={template} />
                  <span className="hm-live__open">
                    Ochish
                    <Icon name="external" size={13} />
                  </span>
                </Link>
                <span className="hm-live__caption">
                  <span>{template.name}</span>
                  <span>{getCategory(template.category).name}</span>
                </span>
              </MotionReveal>
            ))}
          </div>
        </div>
      </section>

      <section className="hm-process" id="qanday">
        <div className="page">
          <MotionReveal className="hm-process__head">
            <span className="hm-process__kicker">04 — Qanday ishlaydi</span>
            <h2 className="hm-process__title">
              Uch qadam.
              <br />
              <em>Bir necha daqiqa.</em>
            </h2>
          </MotionReveal>

          <ol className="hm-steps">
            {STEPS.map((step, index) => (
              <MotionReveal key={step.number} as="li" className="hm-step" delay={index * 90}>
                <span className="hm-step__num">{step.number}</span>
                <h3 className="hm-step__title">{step.title}</h3>
                <p className="hm-step__text">{step.text}</p>
                <span className="hm-step__meta">{step.meta}</span>
              </MotionReveal>
            ))}
          </ol>

          <MotionReveal variant="fade" className="hm-process__foot">
            <Link to="/shablonlar" className="btn btn--light">
              Birinchi taklifnomani yaratish
              <Icon name="arrow-right" size={15} />
            </Link>
            <span>Ro&apos;yxatdan o&apos;tish shart emas — shablonni ochib ko&apos;ring.</span>
          </MotionReveal>
        </div>
      </section>

      <section className="hm-split">
        <div className="page hm-split__grid">
          <MotionReveal variant="left" className="hm-split__media">
            <img
              src="/images/rings.jpg"
              alt="Ipak lenta ustidagi nikoh uzuklari"
              loading="lazy"
              width={1184}
              height={880}
            />
            <span className="hm-split__label">Three.js sahna · 60 kadr</span>
          </MotionReveal>

          <MotionReveal variant="right" delay={90} className="hm-split__body">
            <span className="eyebrow">05 — 3D ochilish</span>
            <h2 className="hm-split__title">
              Konvert ochiladi.
              <br />
              <em>Taklif jonlanadi.</em>
            </h2>
            <p className="lede">
              Mehmon havolani ochganda muhri bosilgan konvert paydo bo&apos;ladi. U bosilganda
              qog&apos;oz ochiladi, karta ko&apos;tariladi va taklifnoma o&apos;z o&apos;rnida
              ko&apos;rinadi. Kitob ko&apos;rinishida sahifalar haqiqiy egilish bilan varaqlanadi.
            </p>
            <ul className="hm-list">
              <li>
                <span>01</span>
                <div>
                  <strong>Haqiqiy geometriya</strong>
                  <p>Qog&apos;oz chuqurligi, soya va yorug&apos;lik — tekis rasm emas.</p>
                </div>
              </li>
              <li>
                <span>02</span>
                <div>
                  <strong>Bitta soat</strong>
                  <p>Konvert, film va matn bitta vaqt chizig&apos;ida harakatlanadi.</p>
                </div>
              </li>
              <li>
                <span>03</span>
                <div>
                  <strong>Kuchsiz qurilmalar</strong>
                  <p>Zarrachalar va piksel nisbati qurilma quvvatiga moslashadi.</p>
                </div>
              </li>
            </ul>
            <div className="hm-split__actions">
              <Link to="/shablonlar" className="btn">
                Namunalarni ochish
              </Link>
              <span className="small">Harakatni kamaytirish qo&apos;llab-quvvatlanadi</span>
            </div>
          </MotionReveal>
        </div>
      </section>

      <section className="hm-caps">
        <div className="page">
          <MotionReveal className="hm-caps__head">
            <span className="eyebrow">06 — Platforma</span>
            <h2 className="hm-caps__title">Taklifnomadan tashqari</h2>
          </MotionReveal>
          <div className="hm-caps__grid">
            {CAPABILITIES.map((capability, index) => (
              <MotionReveal key={capability.title} as="article" className="hm-cap" delay={index * 90}>
                <h3 className="hm-cap__title">{capability.title}</h3>
                <p className="hm-cap__text">{capability.text}</p>
                <p className="hm-cap__note">{capability.note}</p>
              </MotionReveal>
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
            <span className="hm-final__kicker">07 — Boshlash</span>
            <h2 className="hm-final__title">
              Kun yaqin.
              <br />
              <em>Taklif tayyor bo&apos;lsin.</em>
            </h2>
            <p>
              Shablonni tanlang, matnni kiriting va havolani ulashing. Mehmonlar film kabi
              ochiladigan taklifnomani bir necha soniyada ko&apos;radi.
            </p>
          </MotionReveal>
          <MotionReveal variant="fade" delay={120} className="hm-final__actions">
            <Link to="/shablonlar" className="btn btn--light">
              Taklifnoma yaratish
              <Icon name="arrow-right" size={15} />
            </Link>
            <Link to="/boshqaruv" className="btn btn--outline-light">
              Loyihalarim
            </Link>
          </MotionReveal>
        </div>
      </section>
    </>
  );
}
