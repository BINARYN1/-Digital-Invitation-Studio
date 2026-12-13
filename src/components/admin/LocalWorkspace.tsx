import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useStudio } from '../../state/StudioContext';
import { Icon } from '../../components/Icon';
import { formatLongDate, plural, relativeTime } from '../../lib/format';
import { LAYOUTS, TEMPLATES, getCategory } from '../../lib/templates/catalog';
import type { Category } from '../../lib/types';

/**
 * The local-first tools that lived in the old admin page: template archiving,
 * categories and the device's own projects. This block is clearly labelled as
 * device data — it is not a server report and it cannot manage other users.
 */
export function LocalWorkspace() {
  const {
    invitations,
    templates,
    archivedTemplates,
    toggleArchivedTemplate,
    categories,
    addCategory,
    deleteInvitation,
    profile,
  } = useStudio();

  const [filter, setFilter] = useState('all');
  const [draft, setDraft] = useState({ name: '', description: '' });
  const [draftError, setDraftError] = useState<string | null>(null);

  const archived = useMemo(
    () => TEMPLATES.filter((template) => archivedTemplates.includes(template.id)),
    [archivedTemplates],
  );
  const filtered =
    filter === 'all' ? templates : templates.filter((template) => template.category === filter);
  const stats = useMemo(() => {
    const views = invitations.reduce((sum, item) => sum + item.views.length, 0);
    const rsvps = invitations.reduce((sum, item) => sum + item.rsvps.length, 0);
    return {
      views,
      rsvps,
      published: invitations.filter((item) => item.status === 'published').length,
    };
  }, [invitations]);

  const submitCategory = (event: React.FormEvent) => {
    event.preventDefault();
    const name = draft.name.trim();
    if (name.length < 3) {
      setDraftError('Nom kamida 3 harf bo‘lsin.');
      return;
    }
    const id = `custom-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || Date.now()}`;
    if (categories.some((category) => category.id === id)) {
      setDraftError('Bu nomdagi kategoriya mavjud.');
      return;
    }
    const category: Category = {
      id,
      name,
      latin: name,
      description: draft.description.trim(),
      order: categories.length + 1,
    };
    addCategory(category);
    setDraft({ name: '', description: '' });
    setDraftError(null);
  };

  return (
    <div className="adm-local">
      <div className="adm-flag" role="status">
        <Icon name="laptop" size={15} />
        <span>
          Mahalliy ish maydoni — faqat shu brauzerdagi ma’lumot. Bu server hisoboti emas va
          boshqa foydalanuvchilarni boshqarmaydi.
        </span>
      </div>

      <div className="adm-stats adm-stats--three">
        <div className="adm-stat">
          <span className="adm-stat__label">Loyihalar</span>
          <strong className="adm-stat__value">{invitations.length}</strong>
          <span className="adm-stat__note">{stats.published} nashr</span>
        </div>
        <div className="adm-stat">
          <span className="adm-stat__label">Ko‘rish</span>
          <strong className="adm-stat__value">{stats.views}</strong>
          <span className="adm-stat__note">{stats.rsvps} RSVP</span>
        </div>
        <div className="adm-stat">
          <span className="adm-stat__label">Shablonlar</span>
          <strong className="adm-stat__value">{templates.length}</strong>
          <span className="adm-stat__note">{archived.length} arxiv</span>
        </div>
      </div>

      <section className="panel adm-panel">
        <div className="panel__head adm-toolbar">
          <div>
            <h2 className="panel__title">Shablonlar kutubxonasi</h2>
            <span className="small">
              {templates.length} faol · {archived.length} arxivlangan · egasi: {profile.name || 'shu qurilma'}
            </span>
          </div>
          <div className="select-wrap">
            <select
              className="select"
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              aria-label="Kategoriya bo‘yicha filtr"
            >
              <option value="all">Barcha kategoriyalar</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="table-wrap scroll-thin">
          <table className="table">
            <thead>
              <tr>
                <th>Shablon</th>
                <th>Kategoriya</th>
                <th>Kompozitsiya</th>
                <th>3D</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {filtered.map((template) => (
                <tr key={template.id}>
                  <td>
                    <strong>{template.name}</strong>
                    <span className="table__sub">{template.palette.name}</span>
                  </td>
                  <td>{getCategory(template.category).name}</td>
                  <td>{LAYOUTS.find((layout) => layout.id === template.layout)?.name}</td>
                  <td>
                    {template.threeD === 'none'
                      ? '—'
                      : template.threeD === 'book'
                        ? 'Kitob'
                        : 'Konvert'}
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn btn--ghost btn--sm"
                      onClick={() => toggleArchivedTemplate(template.id)}
                    >
                      <Icon name="archive" size={13} />
                      Arxivlash
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {archived.length > 0 ? (
          <div className="panel__body">
            <span className="field__label">Arxivlangan</span>
            <ul className="adm-archive">
              {archived.map((template) => (
                <li key={template.id}>
                  <span>{template.name}</span>
                  <button
                    type="button"
                    className="btn btn--secondary btn--sm"
                    onClick={() => toggleArchivedTemplate(template.id)}
                  >
                    Qaytarish
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </section>

      <div className="adm-grid adm-grid--two">
        <section className="panel adm-panel">
          <div className="panel__head">
            <h2 className="panel__title">Kategoriyalar</h2>
            <span className="small">{categories.length} ta</span>
          </div>
          <ul className="adm-catlist">
            {categories.map((category) => (
              <li key={category.id}>
                <div>
                  <strong>{category.name}</strong>
                  <span className="small">
                    {plural(
                      templates.filter((template) => template.category === category.id).length,
                      'shablon',
                      'shablon',
                    )}
                  </span>
                </div>
                <span className="small">{category.description || '—'}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="panel adm-panel">
          <div className="panel__head">
            <h2 className="panel__title">Yangi kategoriya</h2>
          </div>
          <form className="panel__body" onSubmit={submitCategory}>
            <div className="field">
              <label className="field__label" htmlFor="local-cat-name">
                Nomi
              </label>
              <input
                id="local-cat-name"
                className="input"
                value={draft.name}
                onChange={(event) => setDraft({ ...draft, name: event.target.value })}
                placeholder="Xatna to‘yi"
              />
            </div>
            <div className="field">
              <label className="field__label" htmlFor="local-cat-desc">
                Tavsif
              </label>
              <textarea
                id="local-cat-desc"
                className="textarea"
                rows={3}
                value={draft.description}
                onChange={(event) => setDraft({ ...draft, description: event.target.value })}
              />
            </div>
            {draftError ? <p className="field__error">{draftError}</p> : null}
            <button type="submit" className="btn btn--sm">
              <Icon name="plus" size={14} />
              Qo‘shish
            </button>
          </form>
        </section>
      </div>

      <section className="panel adm-panel">
        <div className="panel__head">
          <div>
            <h2 className="panel__title">Shu qurilmadagi loyihalar</h2>
            <span className="small">Serverga yuborilmagan nusxalar</span>
          </div>
        </div>
        <div className="table-wrap scroll-thin">
          <table className="table">
            <thead>
              <tr>
                <th>Loyiha</th>
                <th>Sana</th>
                <th>Holat</th>
                <th>Ko‘rish</th>
                <th>Yangilangan</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {invitations.map((invitation) => (
                <tr key={invitation.id}>
                  <td>
                    <strong>{invitation.title}</strong>
                    <span className="table__sub">/i/{invitation.slug}</span>
                  </td>
                  <td>{formatLongDate(invitation.content.dateISO)}</td>
                  <td>
                    <span className={`tag ${invitation.status === 'published' ? 'tag--green' : ''}`}>
                      {invitation.status === 'published' ? 'Nashr' : 'Qoralama'}
                    </span>
                  </td>
                  <td className="tabular">{invitation.views.length}</td>
                  <td>{relativeTime(invitation.updatedAt)}</td>
                  <td>
                    <div className="table__actions">
                      <Link to={`/editor/${invitation.id}`} className="btn btn--ghost btn--sm">
                        <Icon name="edit" size={13} />
                        Tahrir
                      </Link>
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label="Loyihani o‘chirish"
                        onClick={() => deleteInvitation(invitation.id)}
                      >
                        <Icon name="trash" size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {invitations.length === 0 ? (
                <tr>
                  <td colSpan={6} className="small">
                    Loyihalar yo‘q.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
