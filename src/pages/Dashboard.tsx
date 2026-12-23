import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStudio } from '../state/StudioContext';
import { Seo } from '../components/Seo';
import { Icon } from '../components/Icon';
import { TemplateThumb } from '../components/invitation/TemplateThumb';
import { TemplatePreview } from '../components/invitation/TemplatePreview';
import { getTemplate } from '../lib/templates/catalog';
import { formatLongDate, relativeTime } from '../lib/format';
import { categoryName, fill, useLanguage } from '../lib/i18n';
import { isPublishable, validateInvitation } from '../lib/invitation';
import { Modal } from '../components/Modal';
import { copyText, safePublicInvitationUrl } from '../lib/qr';
import { publishedSlugOf } from '../lib/publish';
import { trackProductEvent } from '../lib/product-analytics';
import type { Invitation } from '../lib/types';
import '../styles/dashboard-start.css';

type Filter = 'all' | 'draft' | 'published' | 'archived' | 'favorites';
type SortKey = 'updated' | 'created' | 'name' | 'event';

const FILTERS: { id: Filter; key: Parameters<typeof import('../lib/i18n').t>[1] }[] = [
  { id: 'all', key: 'commonAll' },
  { id: 'draft', key: 'commonDraft' },
  { id: 'published', key: 'commonPublished' },
  { id: 'archived', key: 'commonArchived' },
  { id: 'favorites', key: 'cardFeatured' },
];

const SORTS: { id: SortKey; key: Parameters<typeof import('../lib/i18n').t>[1] }[] = [
  { id: 'updated', key: 'dashSortUpdated' },
  { id: 'created', key: 'dashSortCreated' },
  { id: 'name', key: 'tplSortName' },
  { id: 'event', key: 'dashSortEvent' },
];

function SkeletonGrid() {
  return (
    <div className="proj-grid skel-grid" aria-hidden="true">
      {Array.from({ length: 6 }, (_, index) => (
        <div key={index} className="skel-card">
          <div className="skel-card__cover" />
          <div className="skel-card__body">
            <span className="skel-line skel-line--lg" />
            <span className="skel-line" />
            <span className="skel-line skel-line--sm" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function DashboardPage() {
  const { language, tr } = useLanguage();
  const statusLabel = (invitation: Invitation) =>
    invitation.archivedAt
      ? tr('dashStatusArchived')
      : invitation.status === 'published'
        ? tr('commonPublished')
        : tr('commonDraft');
  const {
    invitations,
    favorites,
    deleteInvitation,
    duplicateInvitation,
    setStatus,
    updateInvitation,
    categories,
    templates,
    createInvitation,
    account,
    cloudReady,
    cloudBusy,
    cloudNote,
    clearCloudNote,
    pullFromCloud,
    pushToCloud,
    syncRecords,
    recordSync,
  } = useStudio();
  const navigate = useNavigate();
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sort, setSort] = useState<SortKey>('updated');
  const [pendingDelete, setPendingDelete] = useState<Invitation | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [eventType, setEventType] = useState<string>('nikoh');
  const [publishingId, setPublishingId] = useState<string | null>(null);
  const [syncBusy, setSyncBusy] = useState(false);
  const [pullBusy, setPullBusy] = useState(false);
  const pulledOnce = useRef(false);
  const hadLocalOnMount = useRef(invitations.length > 0);

  // Recommendations are a deterministic rule: templates of the chosen event
  // type. They are labelled as recommendations — no AI is claimed here.
  const recommendations = useMemo(
    () => templates.filter((template) => template.category === eventType).slice(0, 4),
    [templates, eventType],
  );

  const latestDraft = useMemo(
    () =>
      [...invitations]
        .filter((invitation) => !invitation.archivedAt && invitation.status === 'draft')
        .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())[0],
    [invitations],
  );
  const draftIssues = latestDraft ? Object.keys(validateInvitation(latestDraft)).length : 0;
  const readyDrafts = useMemo(
    () =>
      invitations.filter(
        (invitation) =>
          !invitation.archivedAt &&
          invitation.status === 'draft' &&
          isPublishable(invitation),
      ),
    [invitations],
  );

  const startWith = (templateId: string) => {
    const template = templates.find((item) => item.id === templateId);
    if (!template) return;
    const created = createInvitation(template);
    navigate(`/editor/${created.id}`);
  };

  const remoteInvitations = useMemo(
    () => invitations.filter((invitation) => Boolean(invitation.remoteId)),
    [invitations],
  );

  // A device with an empty workspace reads its hosted projects once per
  // session. With local projects present nothing is overwritten automatically.
  useEffect(() => {
    if (!cloudReady || !account || pulledOnce.current) return;
    if (hadLocalOnMount.current) return;
    pulledOnce.current = true;
    setPullBusy(true);
    void pullFromCloud().finally(() => setPullBusy(false));
  }, [cloudReady, account, pullFromCloud]);

  // Real server numbers: read the owner's rows once per signed-in session.
  useEffect(() => {
    if (!cloudReady || !account || remoteInvitations.length === 0) return;
    let active = true;
    void (async () => {
      for (const invitation of remoteInvitations) {
        if (!active) return;
        await syncRecords(invitation.id);
      }
    })();
    return () => {
      active = false;
    };
    // Synced rows merge into the same invitations and must not start a loop.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [account?.id, cloudReady, remoteInvitations.length]);

  const cloudLoading =
    pullBusy || (Boolean(account) && cloudBusy && invitations.length === 0);
  const showSkeleton = cloudLoading && invitations.length === 0;

  const syncAll = async () => {
    setSyncBusy(true);
    for (const invitation of remoteInvitations) {
      await syncRecords(invitation.id);
    }
    setSyncBusy(false);
  };

  const syncStates = Object.values(recordSync);
  const syncError = syncStates.find((state) => state.error)?.error ?? null;
  const lastSync = syncStates
    .map((state) => state.at)
    .filter((value): value is string => Boolean(value))
    .sort()
    .pop();

  /**
   * Publishing is two steps: the local record flips at once, then the hosted
   * row is updated so `/i/<slug>` works on another phone. A server failure is
   * reported instead of showing a link that is still private.
   */
  const publish = async (invitation: Invitation) => {
    trackProductEvent('publish_attempted', { route: 'dashboard' });
    if (!isPublishable(invitation)) {
      setNotice(
        fill(tr('dashNoticeIncomplete'), { title: invitation.title }),
      );
      return;
    }
    setNotice(null);
    const publishedAt = new Date().toISOString();
    setStatus(invitation.id, 'published');
    trackProductEvent('publish_completed', {
      result: cloudReady && account ? 'cloud-pending' : 'local',
    });
    if (!cloudReady || !account) {
      setNotice(
        fill(tr('dashNoticeLocal'), { title: invitation.title }),
      );
      return;
    }
    setPublishingId(invitation.id);
    const error = await pushToCloud(invitation.id, { status: 'published', publishedAt });
    setPublishingId(null);
    setNotice(
      error
        ? fill(tr('dashNoticeCloudFail'), { title: invitation.title, error })
        : fill(tr('dashNoticePublished'), { title: invitation.title }),
    );
  };

  const duplicate = (invitation: Invitation) => {
    const copy = duplicateInvitation(invitation.id);
    setNotice(
      copy
        ? fill(tr('dashNoticeDuplicated'), { title: copy.title })
        : tr('dashNoticeDuplicateFail'),
    );
  };

  const toggleArchive = (invitation: Invitation) => {
    const next = invitation.archivedAt ? null : new Date().toISOString();
    updateInvitation(invitation.id, (item) => ({ ...item, archivedAt: next }));
    setNotice(
      next
        ? fill(tr('dashNoticeArchived'), { title: invitation.title })
        : fill(tr('dashNoticeRestored'), { title: invitation.title }),
    );
  };

  const confirmDelete = () => {
    if (!pendingDelete) return;
    const title = pendingDelete.title;
    deleteInvitation(pendingDelete.id);
    setPendingDelete(null);
    setNotice(fill(tr('dashNoticeDeleted'), { title }));
  };

  const usedCategories = useMemo(() => {
    const ids = new Set<string>(
      invitations.map((invitation) => getTemplate(invitation.templateId)?.category ?? 'boshqa'),
    );
    return categories.filter((category) => ids.has(category.id));
  }, [invitations, categories]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    let list = invitations.filter((invitation) => {
      const archived = Boolean(invitation.archivedAt);
      if (filter === 'archived') return archived;
      if (archived) return false;
      if (filter === 'draft') return invitation.status === 'draft';
      if (filter === 'published') return invitation.status === 'published';
      if (filter === 'favorites') return favorites.includes(invitation.id);
      return true;
    });

    if (categoryFilter !== 'all') {
      list = list.filter((invitation) => {
        const template = getTemplate(invitation.templateId);
        return (template?.category ?? 'boshqa') === categoryFilter;
      });
    }

    if (needle) {
      list = list.filter((invitation) => {
        const template = getTemplate(invitation.templateId);
        const haystack = [
          invitation.title,
          invitation.content.eventTitle,
          invitation.content.firstName,
          invitation.content.secondName,
          invitation.content.venue,
          invitation.content.address,
          invitation.slug,
          template?.name ?? '',
        ]
          .join(' ')
          .toLowerCase();
        return haystack.includes(needle);
      });
    }

    const byUpdated = (a: Invitation, b: Invitation) =>
      new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    if (sort === 'created') {
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } else if (sort === 'name') {
      list.sort((a, b) => a.title.localeCompare(b.title, 'uz'));
    } else if (sort === 'event') {
      list.sort((a, b) =>
        (a.content.dateISO || '9999').localeCompare(b.content.dateISO || '9999'),
      );
    } else {
      list.sort(byUpdated);
    }
    return list;
  }, [invitations, filter, favorites, categoryFilter, query, sort]);

  const stats = useMemo(() => {
    const active = invitations.filter((invitation) => !invitation.archivedAt);
    const views = active.reduce((sum, invitation) => sum + invitation.views.length, 0);
    const rsvps = active.reduce((sum, invitation) => sum + invitation.rsvps.length, 0);
    const guests = active.reduce((sum, invitation) => sum + invitation.guests.length, 0);
    return {
      total: active.length,
      published: active.filter((invitation) => invitation.status === 'published').length,
      drafts: active.filter((invitation) => invitation.status === 'draft').length,
      archived: invitations.length - active.length,
      views,
      rsvps,
      guests,
    };
  }, [invitations]);

  const clearFilters = () => {
    setQuery('');
    setCategoryFilter('all');
    setFilter('all');
    setSort('updated');
  };

  const copyLink = (invitation: Invitation) => {
    const url = invitation.status === 'published' ? safePublicInvitationUrl(publishedSlugOf(invitation)) : null;
    if (!url) {
      setNotice(tr('edShareNotReady'));
      return;
    }
    void copyText(url).then((ok) => {
      setNotice(ok ? tr('dashLinkCopied') : tr('edShareCopyFailed'));
      if (ok) trackProductEvent('share_action', { source: 'dashboard' });
    });
  };

  const message = notice ?? cloudNote;

  return (
    <>
      <Seo title={tr('dashSeo')} noindex />

      <header className="page page-head page-head--row">
        <div>
          <span className="eyebrow">{tr("dashEyebrow")}</span>
          <h1 className="display display--lg">{tr("dashTitle")}</h1>
          <p className="lede">{tr(account && cloudReady ? 'dashLedeCloud' : 'dashLede')}</p>
        </div>
        <div className="dash-head-actions">
          <span className="dash-mode">
            <span
              className={`status-dot${account && cloudReady ? ' status-dot--live' : ''}`}
              aria-hidden="true"
            />
            {account && cloudReady ? fill(tr('dashCloudAccount'), { email: account.email }) : tr('dashLocalMode')}
          </span>
          <Link to="/shablonlar" className="btn dash-new">
            <Icon name="plus" size={16} />
            {tr('dashNew')}
          </Link>
        </div>
      </header>

      <div className="page">
        <section className="start" aria-labelledby="start-title">
          <div className="start__head">
            <div>
              <span className="eyebrow">{tr("dashStartEyebrow")}</span>
              <h2 id="start-title" className="display display--md">
                {tr('dashStartTitle')}
              </h2>
              <p className="small">{tr('dashStartText')}</p>
            </div>
            <Link to="/shablonlar" className="btn btn--secondary btn--sm">
              {tr('dashAllCatalog')}
              <Icon name="arrow-right" size={14} />
            </Link>
          </div>

          <div className="start__types" role="group" aria-label={tr("dashEventType")}>
            {categories.map((category) => (
              <button
                key={category.id}
                type="button"
                className={`start__type${eventType === category.id ? ' is-active' : ''}`}
                aria-pressed={eventType === category.id}
                onClick={() => setEventType(category.id)}
              >
                {categoryName(language, category.id, category.name)}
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
                  aria-label={fill(tr('dashStartWith'), { name: template.name })}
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
              <p className="small">{tr('dashStartEmpty')}</p>
            </div>
          )}
        </section>

        {latestDraft ? (
          <section className="resume" aria-labelledby="resume-title">
            <div className="resume__body">
              <span className="eyebrow">{tr("dashResumeEyebrow")}</span>
              <h2 id="resume-title" className="resume__title">
                {latestDraft.title}
              </h2>
              <p className="small">
                {fill(tr('dashLastEdit'), { time: relativeTime(latestDraft.updatedAt, language) })} ·{' '}
                {draftIssues === 0 ? tr('dashResumeReady') : fill(tr('dashResumeIssues'), { count: draftIssues })}
              </p>
            </div>
            <div className="resume__actions">
              <Link to={`/editor/${latestDraft.id}`} className="btn btn--sm">
                <Icon name="edit" size={14} />
                {tr('commonEdit')}
              </Link>
              {draftIssues === 0 ? (
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  onClick={() => void publish(latestDraft)}
                  disabled={publishingId === latestDraft.id}
                >
                  <Icon name="check" size={14} />
                  {tr('dashPublish')}
                </button>
              ) : null}
            </div>
          </section>
        ) : null}

        {readyDrafts.length > 1 ? (
          <section className="ready" aria-labelledby="ready-title">
            <div className="ready__head">
              <h2 id="ready-title" className="ready__title">
                {tr('dashReadyTitle')}
              </h2>
              <span className="small">{fill(tr('dashReadyCount'), { count: readyDrafts.length })}</span>
            </div>
            <ul className="ready__list">
              {readyDrafts.slice(0, 3).map((invitation) => (
                <li key={invitation.id}>
                  <span>{invitation.title}</span>
                  <button
                    type="button"
                    className="btn btn--sm btn--secondary"
                    onClick={() => void publish(invitation)}
                    disabled={publishingId === invitation.id}
                  >
                    {publishingId === invitation.id ? tr('dashPublishing') : tr('dashPublish')}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <div className="dash-stats">
          <div className="dash-stat">
            <span className="dash-stat__label">{tr("dashStatsTotal")}</span>
            <strong className="dash-stat__value">{stats.total}</strong>
            <span className="dash-stat__note">
              {tr('dashProjects')}{stats.archived > 0 ? ` ${fill(tr('dashArchivedCount'), { count: stats.archived })}` : ''}
            </span>
          </div>
          <div className="dash-stat">
            <span className="dash-stat__label">{tr("dashPublished")}</span>
            <strong className="dash-stat__value">{stats.published}</strong>
            <span className="dash-stat__note">{tr("dashOpenLinks")}</span>
          </div>
          <div className="dash-stat">
            <span className="dash-stat__label">{tr("dashDraft")}</span>
            <strong className="dash-stat__value">{stats.drafts}</strong>
            <span className="dash-stat__note">{tr("dashInProgress")}</span>
          </div>
          <div className="dash-stat">
            <span className="dash-stat__label">{tr("dashViews")}</span>
            <strong className="dash-stat__value">{stats.views}</strong>
            <span className="dash-stat__note">
              {fill(tr('dashRsvpGuests'), { rsvp: stats.rsvps, guests: stats.guests })}
            </span>
          </div>
        </div>

        {cloudReady && account && remoteInvitations.length > 0 ? (
          <p className="small dash-sync" role="status">
            <Icon name={syncError ? 'alert' : 'check'} size={14} />{' '}
            {syncError
              ? `Server ma'lumotlari olinmadi: ${syncError}`
              : lastSync
                ? `Ko'rishlar va RSVP serverdan olindi · ${relativeTime(lastSync)}`
                : 'Server ma\'lumotlari yuklanmoqda…'}
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={() => void syncAll()}
              disabled={syncBusy}
            >
              {syncBusy ? tr('dashRefreshing') : tr('commonRefresh')}
            </button>
          </p>
        ) : null}

        <div className="dash-tools">
          <div className="seg" role="group" aria-label={tr("dashFilterAria")}>
            {FILTERS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`seg__item${filter === tab.id ? ' is-active' : ''}`}
                aria-pressed={filter === tab.id}
                onClick={() => setFilter(tab.id)}
              >
                {tr(tab.key)}
                {tab.id === 'archived' && stats.archived > 0 ? ` (${stats.archived})` : ''}
              </button>
            ))}
          </div>

          <div className="dash-tools__row">
            <label className="dash-search" htmlFor="dash-search">
              <Icon name="search" size={15} />
              <span className="visually-hidden">{tr("dashSearchHidden")}</span>
              <input
                id="dash-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={tr("dashSearchPlaceholder")}
                autoComplete="off"
              />
              {query ? (
                <button
                  type="button"
                  className="icon-btn"
                  aria-label={tr("dashClearSearch")}
                  onClick={() => setQuery('')}
                >
                  <Icon name="close" size={14} />
                </button>
              ) : null}
            </label>

            <label className="dash-select">
              <span>{tr('commonCategory')}</span>
              <select
                value={categoryFilter}
                onChange={(event) => setCategoryFilter(event.target.value)}
              >
                <option value="all">{tr("commonAll")}</option>
                {usedCategories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {categoryName(language, category.id, category.name)}
                  </option>
                ))}
              </select>
            </label>

            <label className="dash-select">
              <span>{tr('dashSort')}</span>
              <select value={sort} onChange={(event) => setSort(event.target.value as SortKey)}>
                {SORTS.map((option) => (
                  <option key={option.id} value={option.id}>
                    {tr(option.key)}
                  </option>
                ))}
              </select>
            </label>

            <span className="dash-count small" aria-live="polite">
              {fill(tr('dashCount'), { count: filtered.length })}
            </span>
          </div>
        </div>

        {message ? (
          <div className="inline-notice" role="status" aria-live="polite">
            <Icon name="alert" size={15} />
            <span>{message}</span>
            <button
              type="button"
              className="icon-btn"
              aria-label={tr("dashCloseMessage")}
              onClick={() => {
                setNotice(null);
                clearCloudNote();
              }}
            >
              <Icon name="close" size={14} />
            </button>
          </div>
        ) : null}

        {showSkeleton ? (
          <SkeletonGrid />
        ) : filtered.length === 0 ? (
          <div className="empty dash-empty">
            <Icon name="envelope" size={24} />
            <h2 className="display display--md">
              {invitations.length === 0
                ? tr('dashEmptyNewTitle')
                : tr('dashEmptyFilterTitle')}
            </h2>
            <p className="small">
              {invitations.length === 0
                ? tr('dashEmptyNewText')
                : tr('dashEmptyFilterText')}
            </p>
            {invitations.length === 0 ? (
              <Link to="/shablonlar" className="btn">
                {tr('dashStartTemplates')}
                <Icon name="arrow-right" size={15} />
              </Link>
            ) : (
              <button type="button" className="btn btn--secondary" onClick={clearFilters}>
                {tr('dashClearFilters')}
              </button>
            )}
          </div>
        ) : (
          <ul className="proj-grid">
            {filtered.map((invitation) => {
              const template = getTemplate(invitation.templateId);
              const categoryName = template
                ? categories.find((item) => item.id === template.category)?.name ??
                  template.category
                : tr('dashOther');
              const archived = Boolean(invitation.archivedAt);
              const previewHref =
                invitation.status === 'published'
                  ? `/i/${encodeURIComponent(publishedSlugOf(invitation))}`
                  : `/i/${encodeURIComponent(invitation.slug)}?preview=1`;
              const attending = invitation.rsvps
                .filter((rsvp) => rsvp.answer === 'yes')
                .reduce((sum, rsvp) => sum + rsvp.seats, 0);
              return (
                <li
                  key={invitation.id}
                  className={`proj-card${archived ? ' proj-card--archived' : ''}`}
                >
                  <Link
                    className="proj-card__cover"
                    to={`/editor/${invitation.id}`}
                    aria-label={`${invitation.title} — tahrirlash`}
                  >
                    <TemplateThumb
                      template={
                        template ?? {
                          id: invitation.templateId,
                          category: 'boshqa',
                          layout: invitation.design.layout,
                          palette: invitation.design.palette,
                          font: invitation.design.font,
                          photo: 'cover',
                          name: '',
                          description: '',
                          traits: [],
                          threeD: 'none',
                          createdAt: '',
                        }
                      }
                      firstName={invitation.content.firstName}
                      secondName={invitation.content.secondName}
                      dateISO={invitation.content.dateISO}
                    />
                    <span
                      className={`proj-card__status${
                        !archived && invitation.status === 'published'
                          ? ' proj-card__status--live'
                          : ''
                      }${archived ? ' proj-card__status--archived' : ''}`}
                    >
                      <span className="status-dot" aria-hidden="true" />
                      {statusLabel(invitation)}
                    </span>
                  </Link>

                  <div className="proj-card__body">
                    <div className="proj-card__head">
                      <h3 className="proj-card__title">
                        <Link to={`/editor/${invitation.id}`}>{invitation.title}</Link>
                      </h3>
                      <span className="proj-card__cat">{categoryName}</span>
                    </div>
                    <p className="proj-card__meta">
                      {formatLongDate(invitation.content.dateISO, language)} ·{' '}
                      {invitation.content.venue || tr('dashNoVenue')}
                    </p>

                    <dl className="proj-card__stats">
                      <div>
                        <dt>{tr('commonView')}</dt>
                        <dd>{invitation.views.length}</dd>
                      </div>
                      <div>
                        <dt>{tr('dashGuestsLabel')}</dt>
                        <dd>{invitation.guests.length}</dd>
                      </div>
                      <div>
                        <dt>{tr('dashAttending')}</dt>
                        <dd>{attending}</dd>
                      </div>
                    </dl>

                    <p className="proj-card__edited">
                      <Icon name="clock" size={12} />
                      {fill(tr('dashLastEdit'), { time: relativeTime(invitation.updatedAt, language) })}
                    </p>
                  </div>

                  <div className="proj-card__actions">
                    <div className="proj-card__primary">
                      <Link
                        to={`/editor/${invitation.id}`}
                        className="btn btn--sm btn--secondary proj-card__edit"
                      >
                        <Icon name="edit" size={14} />
                        {tr('commonEdit')}
                      </Link>
                      {!archived && invitation.status === 'draft' ? (
                        <button
                          type="button"
                          className="btn btn--sm proj-card__publish"
                          onClick={() => void publish(invitation)}
                          disabled={publishingId === invitation.id}
                        >
                          <Icon name="check" size={14} />
                          {publishingId === invitation.id ? tr('dashPublishing') : tr('dashPublish')}
                        </button>
                      ) : null}
                      {!archived && invitation.status === 'published' ? (
                        <button
                          type="button"
                          className="btn btn--sm btn--secondary proj-card__copy"
                          onClick={() => copyLink(invitation)}
                          aria-label={`${invitation.title} — ${tr('dashCopyLink')}`}
                          title={tr('dashCopyLink')}
                        >
                          <Icon name="copy" size={14} />
                          {tr('dashCopyLink')}
                        </button>
                      ) : null}
                    </div>
                    <div className="proj-card__icons">
                      <Link
                        to={`/boshqaruv/mehmonlar/${invitation.id}`}
                        className="icon-btn"
                        aria-label={fill(tr('dashGuestsAria'), { title: invitation.title })}
                        title={tr('dashGuestsLabel')}
                      >
                        <Icon name="users" size={16} />
                      </Link>
                      <a
                        href={previewHref}
                        target="_blank"
                        rel="noreferrer"
                        className="icon-btn"
                        aria-label={fill(tr('dashViewAria'), { title: invitation.title })}
                        title={tr('commonView')}
                      >
                        <Icon name="eye" size={16} />
                      </a>
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label={`${invitation.title} — ${tr('dashDuplicate')}`}
                        title={tr('dashDuplicate')}
                        onClick={() => duplicate(invitation)}
                      >
                        <Icon name="copy" size={16} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label={`${invitation.title} — ${archived ? tr('dashUnarchive') : tr('dashArchive')}`}
                        title={archived ? tr('dashUnarchive') : tr('dashArchive')}
                        onClick={() => toggleArchive(invitation)}
                      >
                        <Icon name="archive" size={16} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn proj-card__delete"
                        aria-label={fill(tr('dashDeleteAria'), { title: invitation.title })}
                        title={tr('commonDelete')}
                        onClick={() => setPendingDelete(invitation)}
                      >
                        <Icon name="trash" size={16} />
                      </button>
                    </div>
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
        title={tr("dashDeleteTitle")}
        size="sm"
        footer={
          <>
            <button
              type="button"
              className="btn btn--secondary"
              onClick={() => setPendingDelete(null)}
            >
              {tr('commonCancel')}
            </button>
            <button type="button" className="btn" onClick={confirmDelete}>
              <Icon name="trash" size={14} />
              {tr('commonDelete')}
            </button>
          </>
        }
      >
        <p className="lede">
          {fill(tr('dashDeleteText'), { title: pendingDelete?.title ?? '' })}{' '}
          {pendingDelete?.remoteId ? tr('dashDeleteCloud') : tr('dashDeleteIrreversible')}
        </p>
      </Modal>
    </>
  );
}
