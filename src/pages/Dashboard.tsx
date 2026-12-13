import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStudio } from '../state/StudioContext';
import { Seo } from '../components/Seo';
import { Icon } from '../components/Icon';
import { TemplateThumb } from '../components/invitation/TemplateThumb';
import { TemplatePreview } from '../components/invitation/TemplatePreview';
import { getCategory, getTemplate } from '../lib/templates/catalog';
import { formatLongDate, relativeTime } from '../lib/format';
import { isPublishable, validateInvitation } from '../lib/invitation';
import { Modal } from '../components/Modal';
import type { Invitation } from '../lib/types';
import '../styles/dashboard-start.css';

type Filter = 'all' | 'draft' | 'published' | 'favorites';

export function DashboardPage() {
  const {
    invitations,
    favorites,
    deleteInvitation,
    duplicateInvitation,
    setStatus,
    categories,
    templates,
    createInvitation,
  } = useStudio();
  const navigate = useNavigate();
  const [filter, setFilter] = useState<Filter>('all');
  const [pendingDelete, setPendingDelete] = useState<Invitation | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [eventType, setEventType] = useState<string>('nikoh');

  // Recommendations are a deterministic rule: templates of the chosen event
  // type. They are labelled as recommendations — no AI is claimed here.
  const recommendations = useMemo(
    () => templates.filter((template) => template.category === eventType).slice(0, 4),
    [templates, eventType],
  );

  const latestDraft = useMemo(
    () =>
      [...invitations]
        .filter((invitation) => invitation.status === 'draft')
        .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())[0],
    [invitations],
  );
  const draftIssues = latestDraft ? Object.keys(validateInvitation(latestDraft)).length : 0;
  const readyDrafts = useMemo(
    () => invitations.filter((invitation) => invitation.status === 'draft' && isPublishable(invitation)),
    [invitations],
  );

  const startWith = (templateId: string) => {
    const template = templates.find((item) => item.id === templateId);
    if (!template) return;
    const created = createInvitation(template);
    navigate(`/editor/${created.id}`);
  };

  const filtered = useMemo(() => {
    const list = [...invitations].sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
    );
    if (filter === 'draft') return list.filter((invitation) => invitation.status === 'draft');
    if (filter === 'published') return list.filter((invitation) => invitation.status === 'published');
    if (filter === 'favorites') return list.filter((invitation) => favorites.includes(invitation.id));
    return list;
  }, [invitations, filter, favorites]);

  const stats = useMemo(() => {
    const views = invitations.reduce((sum, invitation) => sum + invitation.views.length, 0);
    const rsvps = invitations.reduce((sum, invitation) => sum + invitation.rsvps.length, 0);
    const guests = invitations.reduce((sum, invitation) => sum + invitation.guests.length, 0);
    return {
      total: invitations.length,
      published: invitations.filter((invitation) => invitation.status === 'published').length,
      drafts: invitations.filter((invitation) => invitation.status === 'draft').length,
      views,
      rsvps,
      guests,
    };
  }, [invitations]);

  const confirmDelete = () => {
    if (!pendingDelete) return;
    deleteInvitation(pendingDelete.id);
    setPendingDelete(null);
  };

  return (
    <>
      <Seo title="Loyihalarim — Taklifnoma Studio" />

      <header className="page page-head page-head--row">
        <div>
          <span className="eyebrow">Ish maydoni</span>
          <h1 className="display display--lg">Loyihalarim</h1>
          <p className="lede">
            Barcha taklifnomalar brauzeringizda saqlanadi. Havolani nashr etganingizda mehmonlar
            uni o&apos;z telefonida ochadi.
          </p>
        </div>
        <Link to="/shablonlar" className="btn">
          <Icon name="plus" size={15} />
          Yangi taklifnoma
        </Link>
      </header>

      <div className="page">
        <section className="start" aria-labelledby="start-title">
          <div className="start__head">
            <div>
              <span className="eyebrow">Boshlash</span>
              <h2 id="start-title" className="display display--md">
                Qanday tadbir uchun taklifnoma?
              </h2>
              <p className="small">
                Turni tanlang — shu turdagi shablonlardan boshlaymiz. Tanlangach muharrir darhol
                ochiladi.
              </p>
            </div>
            <Link to="/shablonlar" className="btn btn--secondary btn--sm">
              Butun katalog
              <Icon name="arrow-right" size={14} />
            </Link>
          </div>

          <div className="start__types" role="group" aria-label="Tadbir turi">
            {categories.map((category) => (
              <button
                key={category.id}
                type="button"
                className={`start__type${eventType === category.id ? ' is-active' : ''}`}
                aria-pressed={eventType === category.id}
                onClick={() => setEventType(category.id)}
              >
                {category.name}
              </button>
            ))}
          </div>

          {recommendations.length > 0 ? (
            <div className="start__grid">
              {recommendations.map((template) => (
                <button
                  key={template.id}
                  type="button"
                  className="start__tpl"
                  onClick={() => startWith(template.id)}
                  aria-label={`${template.name} shabloni bilan boshlash`}
                >
                  <span className="start__thumb">
                    <TemplatePreview template={template} />
                  </span>
                  <span className="start__tpl-body">
                    <strong>{template.name}</strong>
                    <span className="small">{template.description}</span>
                  </span>
                  <Icon name="plus" size={15} />
                </button>
              ))}
            </div>
          ) : (
            <div className="start__empty">
              <p className="small">
                Bu turda hozircha shablon yo‘q — boshqa turni tanlang yoki butun katalogni ko‘ring.
              </p>
            </div>
          )}
        </section>

        {latestDraft ? (
          <section className="resume" aria-labelledby="resume-title">
            <div className="resume__body">
              <span className="eyebrow">Davom etish</span>
              <h2 id="resume-title" className="resume__title">
                {latestDraft.title}
              </h2>
              <p className="small">
                Oxirgi o‘zgarish: {relativeTime(latestDraft.updatedAt)} ·{' '}
                {draftIssues === 0
                  ? 'nashr etishga tayyor'
                  : `${draftIssues} ta maydon to‘ldirilishi kerak`}
              </p>
            </div>
            <div className="resume__actions">
              <Link to={`/editor/${latestDraft.id}`} className="btn btn--sm">
                <Icon name="edit" size={14} />
                Tahrirlash
              </Link>
              {draftIssues === 0 ? (
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  onClick={() => {
                    setStatus(latestDraft.id, 'published');
                    setNotice(`«${latestDraft.title}» nashr etildi.`);
                  }}
                >
                  <Icon name="check" size={14} />
                  Nashr etish
                </button>
              ) : null}
            </div>
          </section>
        ) : null}

        {readyDrafts.length > 1 ? (
          <section className="ready" aria-labelledby="ready-title">
            <div className="ready__head">
              <h2 id="ready-title" className="ready__title">
                Nashrga tayyor
              </h2>
              <span className="small">{readyDrafts.length} ta qoralama</span>
            </div>
            <ul className="ready__list">
              {readyDrafts.slice(0, 3).map((invitation) => (
                <li key={invitation.id}>
                  <span>{invitation.title}</span>
                  <button
                    type="button"
                    className="btn btn--sm btn--secondary"
                    onClick={() => {
                      setStatus(invitation.id, 'published');
                      setNotice(`«${invitation.title}» nashr etildi.`);
                    }}
                  >
                    Nashr etish
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <div className="dash-stats">
          <div className="dash-stat">
            <span className="dash-stat__label">Jami</span>
            <strong className="dash-stat__value">{stats.total}</strong>
            <span className="dash-stat__note">Loyihalar</span>
          </div>
          <div className="dash-stat">
            <span className="dash-stat__label">Nashr etilgan</span>
            <strong className="dash-stat__value">{stats.published}</strong>
            <span className="dash-stat__note">Ochiq havolalar</span>
          </div>
          <div className="dash-stat">
            <span className="dash-stat__label">Qoralama</span>
            <strong className="dash-stat__value">{stats.drafts}</strong>
            <span className="dash-stat__note">Ishlanmoqda</span>
          </div>
          <div className="dash-stat">
            <span className="dash-stat__label">Ko&apos;rishlar</span>
            <strong className="dash-stat__value">{stats.views}</strong>
            <span className="dash-stat__note">
              {stats.rsvps} RSVP · {stats.guests} mehmon
            </span>
          </div>
        </div>

        <div className="dash-bar">
          <div className="seg">
            {(
              [
                { id: 'all', label: 'Barchasi' },
                { id: 'draft', label: 'Qoralamalar' },
                { id: 'published', label: 'Nashr etilgan' },
                { id: 'favorites', label: 'Sevimlilar' },
              ] as { id: Filter; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`seg__item${filter === tab.id ? ' is-active' : ''}`}
                onClick={() => setFilter(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <span className="small">{filtered.length} ta yozuv</span>
        </div>

        {notice ? (
          <div className="inline-notice" role="alert">
            <Icon name="alert" size={15} />
            <span>{notice}</span>
            <button
              type="button"
              className="icon-btn"
              aria-label="Yopish"
              onClick={() => setNotice(null)}
            >
              <Icon name="close" size={14} />
            </button>
          </div>
        ) : null}

        {filtered.length === 0 ? (
          <div className="empty">
            <Icon name="envelope" size={24} />
            <h2 className="display display--md">
              {filter === 'all' ? 'Hali taklifnoma yaratilmagan' : "Bu bo'limda yozuv yo'q"}
            </h2>
            <p className="small">
              Shablon tanlang — matn, surat va musiqani bir necha daqiqada sozlaysiz.
            </p>
            <Link to="/shablonlar" className="btn">
              Shablonlardan boshlash
              <Icon name="arrow-right" size={15} />
            </Link>
          </div>
        ) : (
          <ul className="inv-list">
            {filtered.map((invitation) => {
              const template = getTemplate(invitation.templateId);
              const category = getCategory(template?.category ?? 'boshqa');
              return (
                <li key={invitation.id} className="inv-row">
                  <div className="inv-row__thumb">
                    <TemplateThumb
                      template={template ?? { id: invitation.templateId, category: 'boshqa', layout: invitation.design.layout, palette: invitation.design.palette, font: invitation.design.font, photo: 'cover', name: '', description: '', traits: [], threeD: 'none', createdAt: '' }}
                      firstName={invitation.content.firstName}
                      secondName={invitation.content.secondName}
                      dateISO={invitation.content.dateISO}
                    />
                  </div>

                  <div className="inv-row__main">
                    <div className="inv-row__title">
                      <Link to={`/editor/${invitation.id}`}>{invitation.title}</Link>
                      <span className={`tag ${invitation.status === 'published' ? 'tag--green' : ''}`}>
                        <span
                          className={`status-dot${invitation.status === 'published' ? ' status-dot--live' : ''}`}
                        />
                        {invitation.status === 'published' ? 'Nashr etilgan' : 'Qoralama'}
                      </span>
                    </div>
                    <span className="inv-row__meta">
                      {category.name} · {formatLongDate(invitation.content.dateISO)} ·{' '}
                      {invitation.content.venue || 'Manzil kiritilmagan'}
                    </span>
                    <span className="inv-row__sub">
                      O&apos;zgartirilgan: {relativeTime(invitation.updatedAt)}
                    </span>
                  </div>

                  <div className="inv-row__stats">
                    <div>
                      <span className="inv-row__num">{invitation.views.length}</span>
                      <span className="inv-row__cap">Ko&apos;rish</span>
                    </div>
                    <div>
                      <span className="inv-row__num">{invitation.guests.length}</span>
                      <span className="inv-row__cap">Mehmon</span>
                    </div>
                    <div>
                      <span className="inv-row__num">
                        {invitation.rsvps.filter((rsvp) => rsvp.answer === 'yes').length}
                      </span>
                      <span className="inv-row__cap">Keladi</span>
                    </div>
                  </div>

                  <div className="inv-row__actions">
                    <Link to={`/editor/${invitation.id}`} className="icon-btn" title="Tahrirlash">
                      <Icon name="edit" size={16} />
                    </Link>
                    <Link
                      to={`/boshqaruv/mehmonlar/${invitation.id}`}
                      className="icon-btn"
                      title="Mehmonlar"
                    >
                      <Icon name="users" size={16} />
                    </Link>
                    <a
                      href={`/i/${invitation.slug}`}
                      target="_blank"
                      rel="noreferrer"
                      className="icon-btn"
                      title="Ko'rish"
                    >
                      <Icon name="eye" size={16} />
                    </a>
                    <button
                      type="button"
                      className="icon-btn"
                      title="Nusxa olish"
                      onClick={() => duplicateInvitation(invitation.id)}
                    >
                      <Icon name="copy" size={16} />
                    </button>
                    {invitation.status === 'draft' ? (
                      <button
                        type="button"
                        className="btn btn--sm btn--secondary"
                        onClick={() => {
                          if (!isPublishable(invitation)) {
                            setNotice(
                              `«${invitation.title}» loyihasida majburiy maydonlar bo'sh. Tahrirlab to'ldiring, keyin nashr eting.`,
                            );
                            return;
                          }
                          setNotice(null);
                          setStatus(invitation.id, 'published');
                        }}
                      >
                        Nashr etish
                      </button>
                    ) : null}
                    <button
                      type="button"
                      className="icon-btn"
                      title="O'chirish"
                      onClick={() => setPendingDelete(invitation)}
                    >
                      <Icon name="trash" size={16} />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <Modal
        open={Boolean(pendingDelete)}
        onClose={() => setPendingDelete(null)}
        title="Loyihani o'chirish"
        size="sm"
        footer={
          <>
            <button type="button" className="btn btn--secondary" onClick={() => setPendingDelete(null)}>
              Bekor qilish
            </button>
            <button type="button" className="btn" onClick={confirmDelete}>
              O&apos;chirish
            </button>
          </>
        }
      >
        <p className="lede">
          «{pendingDelete?.title}» loyihasi, uning mehmonlari va RSVP javoblari butunlay
          o&apos;chiriladi. Bu amalni qaytarib bo&apos;lmaydi.
        </p>
      </Modal>
    </>
  );
}
