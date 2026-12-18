import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Seo } from '../components/Seo';
import { Icon } from '../components/Icon';
import { Modal } from '../components/Modal';
import { useStudio } from '../state/StudioContext';
import { LocalWorkspace } from '../components/admin/LocalWorkspace';
import { AdminChart } from '../components/admin/AdminChart';
import { relativeTime } from '../lib/format';
import { detectLanguage, fill, t as translate, useLanguage } from '../lib/i18n';
import { isSupabaseConfigured } from '../lib/supabase';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { AppError, getErrorMessage, isOnline, reportError } from '../lib/errors';
import type { PlatformSettings } from '../lib/types';
import {
  AdminError,
  type Access,
  type ActivityRow,
  type AdminInvitationRow,
  type AdminRange,
  type AdminUserRow,
  type HealthCheck,
  type InvitationAnalytics,
  type Overview,
  type RsvpRow,
  type TemplateUsage,
  fetchActivity,
  fetchInvitationAnalytics,
  fetchInvitations,
  fetchOverview,
  fetchRsvpFeed,
  fetchUsers,
  listTemplateRow,
  migrateTemplate,
  probeHealth,
  readAccess,
  setTemplateArchived,
  updateTemplate,
  upsertCategory,
} from '../lib/admin';
import '../styles/admin-dashboard.css';

type Tab =
  | 'overview'
  | 'analytics'
  | 'users'
  | 'invitations'
  | 'rsvps'
  | 'templates'
  | 'categories'
  | 'health'
  | 'settings'
  | 'local';

const TABS: { id: Tab; label: 'admTabOverview'|'admTabAnalytics'|'admTabUsers'|'admTabInvitations'|'admTabTemplates'|'admTabCategories'|'admTabHealth'|'admTabSettings'|'admTabLocal'|'RSVP'; icon: Parameters<typeof Icon>[0]['name'] }[] = [
  { id: 'overview', label: 'admTabOverview', icon: 'grid' },
  { id: 'analytics', label: 'admTabAnalytics', icon: 'eye' },
  { id: 'users', label: 'admTabUsers', icon: 'users' },
  { id: 'invitations', label: 'admTabInvitations', icon: 'envelope' },
  { id: 'rsvps', label: 'RSVP', icon: 'heart' },
  { id: 'templates', label: 'admTabTemplates', icon: 'book' },
  { id: 'categories', label: 'admTabCategories', icon: 'list' },
  { id: 'health', label: 'admTabHealth', icon: 'settings' },
  { id: 'settings', label: 'admTabSettings', icon: 'lock' },
  { id: 'local', label: 'admTabLocal', icon: 'laptop' },
];

const RANGES: AdminRange[] = [7, 30, 90];

interface TemplateRecord {
  id: string;
  name: string;
  description: string;
  category_id: string | null;
  archived: boolean;
  featured: boolean;
}

interface CategoryRecord {
  id: string;
  name: string;
  description: string;
  sort_order: number;
}

function errorText(error: unknown): string {
  if (error instanceof AdminError) return error.message;
  if (error instanceof Error) return error.message;
  return translate(detectLanguage(), 'admUnknownError');
}

export function AdminPage() {
  const { language, tr } = useLanguage();
  const { settings, updateSettings } = useStudio();
  const [search, setSearch] = useSearchParams();
  const tabParam = search.get('tab');
  const tab: Tab = TABS.some((item) => item.id === tabParam) ? (tabParam as Tab) : 'overview';
  const rangeParam = Number(search.get('range'));
  const range: AdminRange = RANGES.includes(rangeParam as AdminRange)
    ? (rangeParam as AdminRange)
    : 30;
  const setTab = useCallback(
    (next: Tab) => {
      const params = new URLSearchParams(search);
      if (next === 'overview') params.delete('tab');
      else params.set('tab', next);
      setSearch(params);
    },
    [search, setSearch],
  );
  const setRange = useCallback(
    (next: AdminRange) => {
      const params = new URLSearchParams(search);
      if (next === 30) params.delete('range');
      else params.set('range', String(next));
      setSearch(params);
    },
    [search, setSearch],
  );
  const [access, setAccess] = useState<Access | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [overview, setOverview] = useState<Overview | null>(null);
  const [activity, setActivity] = useState<ActivityRow[]>([]);
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [invitations, setInvitations] = useState<AdminInvitationRow[]>([]);
  const [rsvps, setRsvps] = useState<RsvpRow[]>([]);
  const [templates, setTemplates] = useState<TemplateRecord[]>([]);
  const [templateUsage, setTemplateUsage] = useState<TemplateUsage[]>([]);
  const [categories, setCategories] = useState<CategoryRecord[]>([]);
  const [health, setHealth] = useState<HealthCheck[] | null>(null);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [query, setQuery] = useState('');
  const [selectedUser, setSelectedUser] = useState<AdminUserRow | null>(null);
  const [selectedInvitation, setSelectedInvitation] = useState<AdminInvitationRow | null>(null);
  const [invitationAnalytics, setInvitationAnalytics] = useState<InvitationAnalytics | null>(null);
  const [editingTemplate, setEditingTemplate] = useState<TemplateRecord | null>(null);
  const [migrateTo, setMigrateTo] = useState('');
  const [categoryDraft, setCategoryDraft] = useState({ id: '', name: '', description: '' });

  const refreshAccess = useCallback(async () => {
    setBusy(true);
    setError(null);
    try {
      setAccess(await readAccess());
    } catch (caught) {
      reportError(caught, { area: 'admin', action: 'read-access' });
      setError(getErrorMessage(caught, tr('admAccessError')));
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    void refreshAccess();
  }, [refreshAccess]);

  const isAdmin = access?.state === 'admin';

  const load = useCallback(
    async (target: Tab) => {
      if (!isAdmin) return;
      setBusy(true);
      setError(null);
      try {
        if (!isOnline()) throw new AppError('offline');
        if (target === 'overview' || target === 'analytics') {
          const data = await fetchOverview(range);
          setOverview(data);
          setTemplateUsage(data.template_usage);
        }
        if (target === 'analytics') setActivity(await fetchActivity(range));
        if (target === 'users') setUsers(await fetchUsers(query));
        if (target === 'invitations') setInvitations(await fetchInvitations(query));
        if (target === 'rsvps') setRsvps(await fetchRsvpFeed(80));
        if (target === 'templates') {
          if (!overview) {
            const data = await fetchOverview(range);
            setOverview(data);
            setTemplateUsage(data.template_usage);
          }
          setTemplates((await listTemplateRow('templates')) as TemplateRecord[]);
        }
        if (target === 'categories') {
          setCategories((await listTemplateRow('categories')) as CategoryRecord[]);
        }
        if (target === 'health') setHealth(await probeHealth());
      } catch (caught) {
        reportError(caught, { area: 'admin', action: `load:${target}` });
        setError(errorText(caught));
        if (caught instanceof AdminError && caught.kind === 'unauthorised') {
          void refreshAccess();
        }
      } finally {
        setBusy(false);
      }
    },
    [isAdmin, range, query, overview, refreshAccess],
  );

  useEffect(() => {
    if (!isAdmin) return;
    void load(tab);
    // `query` is applied on submit, not on every keypress.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, range, reloadKey, isAdmin]);

  const usageFor = useMemo(() => {
    const map = new Map(templateUsage.map((row) => [row.template_id, row]));
    return (id: string) => map.get(id);
  }, [templateUsage]);

  const overviewUnknown = !overview && error !== null;

  const run = async (action: () => Promise<void>, success: string) => {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await action();
      setNotice(success);
      setReloadKey((value) => value + 1);
    } catch (caught) {
      reportError(caught, { area: 'admin', action: 'mutation' });
      setError(errorText(caught));
    } finally {
      setBusy(false);
    }
  };

  const openInvitationAnalytics = async (row: AdminInvitationRow) => {
    setSelectedInvitation(row);
    setInvitationAnalytics(null);
    try {
      setInvitationAnalytics(await fetchInvitationAnalytics(row.id, range));
    } catch (caught) {
      setError(errorText(caught));
    }
  };

  const rangeLabel = fill(tr('admDays'), { count: range });

  return (
    <>
      <Seo title={tr('admSeoTitle')} noindex />

      <header className="page page-head page-head--row adm-head">
        <div>
          <span className="eyebrow">{tr('admEyebrow')}</span>
          <h1 className="display display--lg">Admin</h1>
          <p className="lede">
            {isAdmin
              ? fill(tr('admSubtitle'), { email: access?.email ?? 'Admin', range })
              : access
                ? tr('admNoAccess')
                : tr('admCheckingAccess')}
          </p>
        </div>
        <div className="adm-head__actions">
          {isAdmin ? (
            <div className="seg adm-range" role="group" aria-label={tr('admRangeLabel')}>
              {RANGES.map((value) => (
                <button
                  key={value}
                  type="button"
                  className={`seg__item${range === value ? ' is-active' : ''}`}
                  onClick={() => setRange(value)}
                >
                  {fill(tr('admDays'), { count: value })}
                </button>
              ))}
            </div>
          ) : null}
          <button
            type="button"
            className="btn btn--secondary btn--sm"
            onClick={() => setReloadKey((value) => value + 1)}
            disabled={busy}
          >
            <Icon name="undo" size={14} />
            {tr('admRefresh')}
          </button>
        </div>
      </header>

      <div className="page adm">
        {!access && busy ? (
          <div className="adm-loading" role="status" aria-live="polite">
            <span className="spinner" />
            <span>{tr('admCheckingAccessLong')}</span>
          </div>
        ) : null}
        {!access && !busy ? (
          <section className="adm-gate" aria-labelledby="adm-gate-title">
            <span className="adm-gate__icon">
              <Icon name="alert" size={20} />
            </span>
            <h2 id="adm-gate-title" className="display display--md">
              {tr('admGateFailed')}
            </h2>
            <p className="small">{error ?? tr('admGateNoResponse')}</p>
            <div className="adm-gate__actions">
              <button
                type="button"
                className="btn btn--sm"
                onClick={() => void refreshAccess()}
              >
                {tr('setRecheck')}
              </button>
              <button type="button" className="btn btn--sm btn--secondary" onClick={() => setTab('local')}>
                {tr('admLocalTools')}
              </button>
            </div>
          </section>
        ) : null}
        {access && access.state !== 'admin' ? (
          <section className="adm-gate" aria-labelledby="adm-gate-title">
            <span className="adm-gate__icon">
              <Icon name="lock" size={20} />
            </span>
            <h2 id="adm-gate-title" className="display display--md">
              {access.state === 'signed-out'
                ? tr('admSignInServer')
                : access.state === 'unconfigured'
                  ? tr('admServerOff')
                  : access.state === 'missing-schema'
                    ? tr('admSchemaMissing')
                    : access.state === 'customer'
                      ? tr('admAdminOnly')
                      : tr('admGateFailed')}
            </h2>
            <p className="small">{access.note}</p>
            <ul className="adm-gate__facts">
              <li>
                <Icon name="check" size={13} />
                {tr('admGateFactRole')}
              </li>
              <li>
                <Icon name="check" size={13} />
                {tr('admGateFactRpc')}
              </li>
              <li>
                <Icon name="check" size={13} />
                {tr('admGateFactRls')}
              </li>
            </ul>
            <div className="adm-gate__actions">
              {access.state === 'signed-out' ? (
                              <Link
                to="/kirish?next=/admin" className="btn btn--sm">
                  <Icon name="users" size={14} />
                  {tr('setSignIn')}
                </Link>
              ) : null}
              {access.state === 'missing-schema' || access.state === 'unconfigured' ? (
                <code className="adm-gate__path">supabase/migrations</code>
              ) : null}
              <button type="button" className="btn btn--sm btn--secondary" onClick={() => void refreshAccess()}>
                {tr('setRecheck')}
              </button>
            </div>
            <p className="field__hint">
              {tr('admMakeAdmin')} 
              <code>update public.profiles set role = 'admin' where id = 'USER_UUID';</code>
            </p>
            <p className="field__hint">
              {tr('admGateLocalNote')}
            </p>
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => setTab('local')}>
              {tr('admLocalTools')}
            </button>
          </section>
        ) : null}

        {isAdmin ? (
          <div className="adm-shell">
            <nav className="adm-nav" aria-label={tr('admTabsAria')}>
              {TABS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`adm-nav__item${tab === item.id ? ' is-active' : ''}`}
                  aria-current={tab === item.id ? 'page' : undefined}
                  onClick={() => {
                    setTab(item.id);
                    setQuery('');
                  }}
                >
                  <Icon name={item.icon} size={15} />
                  {item.label === 'RSVP' ? 'RSVP' : tr(item.label)}
                </button>
              ))}
            </nav>

            <div className="adm-body">
              <ErrorBoundary
                variant="section"
                context={`admin-tab:${tab}`}
                title={tr('admGateFailed')}
                resetKeys={[tab, reloadKey]}
              >
              {error ? (
                <div className="adm-flag adm-flag--error" role="alert">
                  <Icon name="alert" size={15} />
                  <span>{error}</span>
                </div>
              ) : null}
              {notice ? (
                <div className="adm-flag" role="status">
                  <Icon name="check" size={15} />
                  <span>{notice}</span>
                </div>
              ) : null}

              {tab === 'overview' ? (
                <OverviewTab
                  overview={overview}
                  unknown={overviewUnknown}
                  error={error}
                  range={range}
                  onRetry={() => setReloadKey((value) => value + 1)}
                />
              ) : null}

              {tab === 'analytics' ? (
                <AnalyticsTab
                  overview={overview}
                  activity={activity}
                  unknown={overviewUnknown}
                  range={range}
                />
              ) : null}

              {tab === 'users' ? (
                <UsersTab
                  users={users}
                  query={query}
                  onQuery={setQuery}
                  onSearch={() => setReloadKey((value) => value + 1)}
                  onSelect={setSelectedUser}
                />
              ) : null}

              {tab === 'invitations' ? (
                <InvitationsTab
                  rows={invitations}
                  query={query}
                  onQuery={setQuery}
                  onSearch={() => setReloadKey((value) => value + 1)}
                  onSelect={(row) => void openInvitationAnalytics(row)}
                />
              ) : null}

              {tab === 'rsvps' ? <RsvpTab rows={rsvps} /> : null}

              {tab === 'templates' ? (
                <TemplatesTab
                  templates={templates}
                  usageOf={usageFor}
                  onEdit={setEditingTemplate}
                  onToggleArchive={(row) =>
                    void run(
                      () => setTemplateArchived(row.id, !row.archived),
                      row.archived ? `«${row.name}» katalogga qaytarildi.` : `«${row.name}» arxivlandi.`,
                    )
                  }
                />
              ) : null}

              {tab === 'categories' ? (
                <CategoriesTab
                  categories={categories}
                  draft={categoryDraft}
                  onDraft={setCategoryDraft}
                  onCreate={() =>
                    void run(async () => {
                      const name = categoryDraft.name.trim();
                      if (name.length < 3) throw new Error('Nom kamida 3 harf bo‘lsin.');
                      const id =
                        categoryDraft.id.trim() ||
                        `cat-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 24)}`;
                      await upsertCategory({
                        id,
                        name,
                        description: categoryDraft.description.trim(),
                        sortOrder: categories.length + 1,
                      });
                      setCategoryDraft({ id: '', name: '', description: '' });
                    }, tr('admSaved'))
                  }
                />
              ) : null}

              {tab === 'health' ? <HealthTab checks={health} onRun={() => void load('health')} /> : null}

              {tab === 'settings' ? (
                <SettingsTab
                  access={access}
                  settings={settings}
                  onChange={updateSettings}
                  onRefresh={() => void refreshAccess()}
                />
              ) : null}

              {tab === 'local' ? <LocalWorkspace /> : null}
              </ErrorBoundary>
            </div>
          </div>
        ) : null}

        {!isAdmin && tab === 'local' && access ? (
          <ErrorBoundary variant="section" context="admin-local-tools" resetKeys={[tab]}>
            <LocalWorkspace />
          </ErrorBoundary>
        ) : null}
      </div>

      <Modal
        open={Boolean(selectedUser)}
        onClose={() => setSelectedUser(null)}
        title={selectedUser?.full_name || selectedUser?.email || 'Foydalanuvchi'}
        size="md"
      >
        {selectedUser ? (
          <div className="adm-detail">
            <dl>
              <div>
                <dt>Email</dt>
                <dd>{selectedUser.email || '—'}</dd>
              </div>
              <div>
                <dt>Rol</dt>
                <dd>{selectedUser.role === 'admin' ? 'Administrator' : 'Foydalanuvchi'}</dd>
              </div>
              <div>
                <dt>Holat</dt>
                <dd>{selectedUser.status === 'active' ? tr('admActive') : tr('admSuspended')}</dd>
              </div>
              <div>
                <dt>Telefon</dt>
                <dd>{selectedUser.phone || '—'}</dd>
              </div>
              <div>
                <dt>Ro'yxatdan o'tgan</dt>
                <dd>{relativeTime(selectedUser.created_at, language)}</dd>
              </div>
              <div>
                <dt>Oxirgi faollik</dt>
                <dd>
                  {selectedUser.last_activity
                    ? relativeTime(selectedUser.last_activity, language)
                    : "Faollik yo'q"}
                </dd>
              </div>
              <div>
                <dt>Taklifnomalar</dt>
                <dd>
                  {selectedUser.invitations} ta · {selectedUser.published} nashr
                </dd>
              </div>
              <div>
                <dt>Tashriflar</dt>
                <dd>{selectedUser.views}</dd>
              </div>
            </dl>
            <p className="field__hint">
              Parol va kalitlar hech qachon qaytarilmaydi — ular Supabase Auth ichida qoladi.
            </p>
            {selectedInvitationOwned(invitations, selectedUser.user_id).length > 0 ? (
              <p className="small">
                Bu foydalanuvchining {selectedInvitationOwned(invitations, selectedUser.user_id).length}{' '}
                ta taklifnomasi «Taklifnomalar» bo‘limida ko‘rinadi.
              </p>
            ) : null}
          </div>
        ) : null}
      </Modal>

      <Modal
        open={Boolean(selectedInvitation)}
        onClose={() => {
          setSelectedInvitation(null);
          setInvitationAnalytics(null);
        }}
        title={selectedInvitation?.title ?? 'Taklifnoma'}
        size="md"
      >
        {selectedInvitation ? (
          <div className="adm-detail">
            <dl>
              <div>
                <dt>Egasi</dt>
                <dd>{selectedInvitation.owner_name || selectedInvitation.owner_email || '—'}</dd>
              </div>
              <div>
                <dt>Holat</dt>
                <dd>{selectedInvitation.status === 'published' ? tr('admPublished') : tr('admDraft')}</dd>
              </div>
              <div>
                <dt>{tr('admTotalViews')}</dt>
                <dd>{selectedInvitation.views}</dd>
              </div>
              <div>
                <dt>Unikal</dt>
                <dd>{selectedInvitation.unique_views}</dd>
              </div>
              <div>
                <dt>RSVP</dt>
                <dd>{selectedInvitation.rsvps}</dd>
              </div>
              <div>
                <dt>Keladi (o'rin)</dt>
                <dd>{selectedInvitation.attending}</dd>
              </div>
            </dl>
            {invitationAnalytics ? (
              <>
                <div className="adm-detail__stats">
                  <div>
                    <span className="small">{rangeLabel} ko‘rish</span>
                    <strong>{invitationAnalytics.totals.views}</strong>
                  </div>
                  <div>
                    <span className="small">Unikal</span>
                    <strong>{invitationAnalytics.totals.unique_views}</strong>
                  </div>
                  <div>
                    <span className="small">RSVP</span>
                    <strong>{invitationAnalytics.totals.rsvps}</strong>
                  </div>
                  <div>
                    <span className="small">Keladi</span>
                    <strong>{invitationAnalytics.totals.attending}</strong>
                  </div>
                </div>
                <AdminChart points={invitationAnalytics.daily} height={120} />
                <ul className="adm-timeline">
                  {invitationAnalytics.recent_views.slice(0, 8).map((view) => (
                    <li key={view.id}>
                      <span>{new Date(view.at).toLocaleString(language === 'ru' ? 'ru-RU' : language === 'en' ? 'en-GB' : 'uz-UZ')}</span>
                      <span className="small">{view.device}</span>
                    </li>
                  ))}
                  {invitationAnalytics.recent_views.length === 0 ? (
                    <li className="small">Tashrif yozuvi yo‘q.</li>
                  ) : null}
                </ul>
              </>
            ) : (
              <p className="small">Analitika yuklanmoqda…</p>
            )}
            <a
              href={`/i/${encodeURIComponent(selectedInvitation.slug)}`}
              target="_blank"
              rel="noreferrer"
              className="btn btn--secondary btn--sm"
            >
              <Icon name="external" size={14} />
              {tr('admGuestPage')}
            </a>
          </div>
        ) : null}
      </Modal>

      <Modal
        open={Boolean(editingTemplate)}
        onClose={() => {
          setEditingTemplate(null);
          setMigrateTo('');
        }}
        title={editingTemplate?.name ?? 'Shablon'}
        size="md"
      >
        {editingTemplate ? (
          <form
            className="adm-detail"
            onSubmit={(event) => {
              event.preventDefault();
              const form = new FormData(event.currentTarget);
              const name = String(form.get('name') ?? '');
              const description = String(form.get('description') ?? '');
              const featured = form.get('featured') === 'on';
              void run(async () => {
                await updateTemplate(editingTemplate.id, { name, description, featured });
                setEditingTemplate(null);
              }, tr('admSaved'));
            }}
          >
            <div className="field">
              <label className="field__label" htmlFor="tpl-name">
                Nomi
              </label>
              <input id="tpl-name" name="name" className="input" defaultValue={editingTemplate.name} />
            </div>
            <div className="field">
              <label className="field__label" htmlFor="tpl-desc">
                Tavsif
              </label>
              <textarea
                id="tpl-desc"
                name="description"
                className="textarea"
                rows={3}
                defaultValue={editingTemplate.description}
              />
            </div>
            <label className="checkbox">
              <input type="checkbox" name="featured" defaultChecked={editingTemplate.featured} />
              Katalogda tavsiya etilganlar qatorida ko‘rsatish
            </label>
            <button type="submit" className="btn btn--sm" disabled={busy}>
              Saqlash
            </button>
            <p className="field__hint">
              Shablonni o‘chirish o‘rniga arxivlang. Loyihalari bor shablon o‘chirilmaydi — avval
              ularni boshqa shablonga ko‘chiring.
            </p>
          </form>
        ) : null}
      </Modal>

      <Modal
        open={Boolean(migrateTo)}
        onClose={() => setMigrateTo('')}
        title="Loyihalarni ko'chirish"
        size="sm"
        footer={
          <>
            <button type="button" className="btn btn--secondary" onClick={() => setMigrateTo('')}>
              Bekor qilish
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => {
                const target = migrateTo;
                setMigrateTo('');
                if (!target) return;
                void run(async () => {
                  const moved = await migrateTemplate(editingTemplate?.id ?? '', target);
                  setEditingTemplate(null);
                  setNotice(`${moved} ta loyiha ko'chirildi.`);
                }, tr('admSaved'));
              }}
            >
              Ko&apos;chirish
            </button>
          </>
        }
      >
        <p className="lede">Barcha loyihalar tanlangan shablonga o‘tadi.</p>
        <select
          className="select"
          aria-label="Shablonni tanlang"
          value={migrateTo}
          onChange={(event) => setMigrateTo(event.target.value)}
        >
          <option value="">Shablonni tanlang</option>
          {templates
            .filter((template) => template.id !== editingTemplate?.id)
            .map((template) => (
              <option key={template.id} value={template.id}>
                {template.name}
              </option>
            ))}
        </select>
      </Modal>
    </>
  );
}

function selectedInvitationOwned(rows: AdminInvitationRow[], ownerId: string) {
  return rows.filter((row) => row.owner_id === ownerId);
}

interface StatProps {
  label: string;
  value: number | string | null;
  note?: string;
}

function Stat({ label, value, note }: StatProps) {
  return (
    <div className="adm-stat">
      <span className="adm-stat__label">{label}</span>
      <strong className="adm-stat__value">{value === null ? '—' : value}</strong>
      {note ? <span className="adm-stat__note">{note}</span> : null}
    </div>
  );
}

function UnknownNote({ text }: { text: string }) {
  const { tr } = useLanguage();
  return (
    <div className="adm-unknown" role="status">
      <Icon name="alert" size={15} />
      <div>
        <strong>{tr('admNoData')}</strong>
        <span className="small">{text}</span>
      </div>
    </div>
  );
}

function OverviewTab({
  overview,
  unknown,
  error,
  range,
  onRetry,
}: {
  overview: Overview | null;
  unknown: boolean;
  error: string | null;
  range: AdminRange;
  onRetry: () => void;
}) {
  if (!overview) {
    return unknown ? (
      <UnknownNote text={error ?? 'Server javob bermadi.'} />
    ) : (
      <div className="adm-skeleton" aria-live="polite">
        Yuklanmoqda…
      </div>
    );
  }
  const { totals } = overview;
  const topTemplates = overview.template_usage.slice(0, 5);
  const peak = Math.max(1, ...overview.daily.map((day) => Math.max(day.views, day.rsvps)));

  return (
    <>
      <div className="adm-stats">
        <Stat label="Foydalanuvchilar" value={totals.users} note={`${totals.admins} admin`} />
        <Stat
          label="Nashr etilgan"
          value={totals.published}
          note={`${totals.invitations} taklifnoma · ${totals.drafts} qoralama`}
        />
        <Stat
          label={`Ko'rish (${range} kun)`}
          value={totals.views}
          note={`${totals.unique_views} unikal tashrif`}
        />
        <Stat
          label="RSVP"
          value={totals.rsvps}
          note={`${totals.attending} o'rin keladi`}
        />
        <Stat label="Shablonlar" value={totals.templates} note={`${totals.templates_archived} arxiv`} />
        <Stat label="Kategoriyalar" value={totals.categories} note={`${totals.guests} mehmon`} />
      </div>

      <div className="adm-grid">
        <section className="panel adm-panel">
          <div className="panel__head">
            <div>
              <h2 className="panel__title">Kunlik tashrif</h2>
              <span className="small">Oxirgi {range} kun · ko‘rish va RSVP</span>
            </div>
          </div>
          <div className="panel__body">
            <AdminChart points={overview.daily} />
            <div className="adm-chart-legend">
              <span>
                <span className="adm-dot adm-dot--view" /> Ko‘rish
              </span>
              <span>
                <span className="adm-dot adm-dot--rsvp" /> RSVP
              </span>
              <span className="small">Eng yuqori kun: {peak}</span>
            </div>
          </div>
        </section>

        <section className="panel adm-panel">
          <div className="panel__head">
            <h2 className="panel__title">Shablon ishlatilishi</h2>
          </div>
          <div className="panel__body">
            {topTemplates.length === 0 ? (
              <p className="small">Hali birorta taklifnoma yaratilmagan.</p>
            ) : (
              topTemplates.map((row) => {
                const max = topTemplates[0]?.invitations || 1;
                return (
                  <div key={row.template_id} className="bar-row">
                    <span className="bar-row__label">{row.name}</span>
                    <span className="bar-row__track">
                      <span
                        className="bar-row__fill"
                        style={{ width: `${(row.invitations / max) * 100}%` }}
                      />
                    </span>
                    <span className="bar-row__value tabular">
                      {row.invitations}
                      <span className="small"> / {row.published}</span>
                    </span>
                  </div>
                );
              })
            )}
            <p className="field__hint">
              Chapdagi raqam loyihalar soni, o‘ngdagisi nashr etilgani. “Mashhur” yorlig‘i faqat
              haqiqiy loyiha soni yetarli bo‘lsa qo‘yiladi.
            </p>
          </div>
        </section>

        <section className="panel adm-panel">
          <div className="panel__head">
            <h2 className="panel__title">Davr ichida</h2>
            <span className="small">{range} kun</span>
          </div>
          <div className="panel__body adm-mini">
            <div>
              <span className="small">Yangi taklifnoma</span>
              <strong>{totals.new_invitations}</strong>
            </div>
            <div>
              <span className="small">Yangi nashr</span>
              <strong>{totals.new_published}</strong>
            </div>
            <div>
              <span className="small">To‘xtatilgan hisob</span>
              <strong>{totals.suspended}</strong>
            </div>
          </div>
        </section>
      </div>

      <button type="button" className="btn btn--ghost btn--sm" onClick={onRetry}>
        <Icon name="undo" size={14} />
        Ma’lumotni yangilash
      </button>
    </>
  );
}

function AnalyticsTab({
  overview,
  activity,
  unknown,
  range,
}: {
  overview: Overview | null;
  activity: ActivityRow[];
  unknown: boolean;
  range: AdminRange;
}) {
  const { tr } = useLanguage();
  if (!overview) {
    return unknown ? <UnknownNote text="Analitika server javobisiz qoldi." /> : <div className="adm-skeleton">Yuklanmoqda…</div>;
  }
  const sorted = [...activity].reverse();
  return (
    <>
      <div className="adm-stats adm-stats--three">
        <Stat label={`Ko'rish (${range} kun)`} value={overview.totals.views} />
        <Stat label="Unikal tashrif" value={overview.totals.unique_views} />
        <Stat label="RSVP" value={overview.totals.rsvps} note={`${overview.totals.attending} o'rin`} />
      </div>

      <section className="panel adm-panel">
        <div className="panel__head">
          <h2 className="panel__title">Kunlik faollik</h2>
          <span className="small">Jadval faqat serverdagi yozuvlardan</span>
        </div>
        <div className="panel__body">
          <AdminChart points={overview.daily} height={220} />
        </div>
      </section>

      <section className="panel adm-panel">
        <div className="panel__head">
          <h2 className="panel__title">Kun bo‘yicha jadval</h2>
        </div>
        <div className="table-wrap scroll-thin">
          <table className="table">
            <thead>
              <tr>
                <th>Kun</th>
                <th>Yangi hisob</th>
                <th>Yangi loyiha</th>
                <th>Nashr</th>
                <th>{tr('edPreview')}</th>
                <th>Unikal</th>
                <th>RSVP</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((row) => (
                <tr key={row.day}>
                  <td>{row.day}</td>
                  <td className="tabular">{row.new_users}</td>
                  <td className="tabular">{row.new_invitations}</td>
                  <td className="tabular">{row.published}</td>
                  <td className="tabular">{row.views}</td>
                  <td className="tabular">{row.unique_views}</td>
                  <td className="tabular">{row.rsvps}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

function UsersTab({
  users,
  query,
  onQuery,
  onSearch,
  onSelect,
}: {
  users: AdminUserRow[];
  query: string;
  onQuery: (value: string) => void;
  onSearch: () => void;
  onSelect: (user: AdminUserRow) => void;
}) {
  const { tr, language } = useLanguage();
  return (
    <section className="panel adm-panel">
      <div className="panel__head adm-toolbar">
        <div>
          <h2 className="panel__title">Foydalanuvchilar</h2>
          <span className="small">{users.length} ta hisob · parollar ko‘rsatilmaydi</span>
        </div>
        <form
          className="adm-search"
          onSubmit={(event) => {
            event.preventDefault();
            onSearch();
          }}
        >
          <Icon name="search" size={15} />
          <input
            className="input"
            value={query}
            onChange={(event) => onQuery(event.target.value)}
            placeholder="Ism yoki email"
            aria-label="Foydalanuvchi qidirish"
          />
          <button type="submit" className="btn btn--sm btn--secondary">
            Qidirish
          </button>
        </form>
      </div>
      <div className="table-wrap scroll-thin">
        <table className="table">
          <thead>
            <tr>
              <th>Hisob</th>
              <th>Rol</th>
              <th>{tr('admStatus')}</th>
              <th>Loyihalar</th>
              <th>{tr('edPreview')}</th>
              <th>Oxirgi faollik</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.user_id}>
                <td>
                  <strong>{user.full_name || 'Ism kiritilmagan'}</strong>
                  <span className="table__sub">{user.email || '—'}</span>
                </td>
                <td>{user.role === 'admin' ? 'Admin' : 'Foydalanuvchi'}</td>
                <td>
                  <span className={`tag ${user.status === 'active' ? 'tag--green' : ''}`}>
                    {user.status === 'active' ? tr('admActive') : tr('admSuspended')}
                  </span>
                </td>
                <td className="tabular">
                  {user.invitations} / {user.published}
                </td>
                <td className="tabular">{user.views}</td>
                <td>
                  {user.last_activity ? relativeTime(user.last_activity, language) : "Yo'q"}
                </td>
                <td>
                  <button type="button" className="btn btn--ghost btn--sm" onClick={() => onSelect(user)}>
                    Batafsil
                  </button>
                </td>
              </tr>
            ))}
            {users.length === 0 ? (
              <tr>
                <td colSpan={7} className="small">
                  Hisoblar topilmadi.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
      <p className="field__hint adm-panel__hint">
        Rolni o‘zgartirish faqat SQL orqali: <code>update public.profiles set role = …</code>. Bu
        ataylab shunday — ilova o‘z-o‘zini admin qila olmaydi.
      </p>
    </section>
  );
}

function InvitationsTab({
  rows,
  query,
  onQuery,
  onSearch,
  onSelect,
}: {
  rows: AdminInvitationRow[];
  query: string;
  onQuery: (value: string) => void;
  onSearch: () => void;
  onSelect: (row: AdminInvitationRow) => void;
}) {
  const { tr, language } = useLanguage();
  return (
    <section className="panel adm-panel">
      <div className="panel__head adm-toolbar">
        <div>
          <h2 className="panel__title">Barcha taklifnomalar</h2>
          <span className="small">{rows.length} ta yozuv</span>
        </div>
        <form
          className="adm-search"
          onSubmit={(event) => {
            event.preventDefault();
            onSearch();
          }}
        >
          <Icon name="search" size={15} />
          <input
            className="input"
            value={query}
            onChange={(event) => onQuery(event.target.value)}
            placeholder="Nomi, slug yoki egasi"
            aria-label="Taklifnoma qidirish"
          />
          <button type="submit" className="btn btn--sm btn--secondary">
            Qidirish
          </button>
        </form>
      </div>
      <div className="table-wrap scroll-thin">
        <table className="table">
          <thead>
            <tr>
              <th>Taklifnoma</th>
              <th>Egasi</th>
              <th>{tr('admStatus')}</th>
              <th>{tr('edPreview')}</th>
              <th>Unikal</th>
              <th>RSVP</th>
              <th>Yangilangan</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>
                  <strong>{row.title}</strong>
                  <span className="table__sub">/i/{row.slug}</span>
                </td>
                <td>
                  {row.owner_name || '—'}
                  <span className="table__sub">{row.owner_email}</span>
                </td>
                <td>
                  <span className={`tag ${row.status === 'published' ? 'tag--green' : ''}`}>
                    {row.status === 'published' ? tr('admPublished') : tr('admDraft')}
                  </span>
                </td>
                <td className="tabular">{row.views}</td>
                <td className="tabular">{row.unique_views}</td>
                <td className="tabular">
                  {row.rsvps} / {row.attending}
                </td>
                <td>{relativeTime(row.updated_at, language)}</td>
                <td>
                  <button type="button" className="btn btn--ghost btn--sm" onClick={() => onSelect(row)}>
                    Analitika
                  </button>
                </td>
              </tr>
            ))}
            {rows.length === 0 ? (
              <tr>
                <td colSpan={8} className="small">
                  Taklifnoma topilmadi.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function RsvpTab({ rows }: { rows: RsvpRow[] }) {
  const { language, tr } = useLanguage();
  const counts = useMemo(() => {
    const yes = rows.filter((row) => row.answer === 'yes');
    return {
      yes: yes.length,
      seats: yes.reduce((sum, row) => sum + row.seats, 0),
      no: rows.filter((row) => row.answer === 'no').length,
      maybe: rows.filter((row) => row.answer === 'maybe').length,
    };
  }, [rows]);

  return (
    <>
      <div className="adm-stats adm-stats--three">
        <Stat label="Keladi" value={counts.yes} note={`${counts.seats} o'rin`} />
        <Stat label="Kela olmaydi" value={counts.no} />
        <Stat label="Noaniq" value={counts.maybe} />
      </div>
      <section className="panel adm-panel">
        <div className="panel__head">
          <h2 className="panel__title">So‘nggi javoblar</h2>
          <span className="small">{rows.length} yozuv · serverdan</span>
        </div>
        <div className="table-wrap scroll-thin">
          <table className="table">
            <thead>
              <tr>
                <th>Mehmon</th>
                <th>Taklifnoma</th>
                <th>Javob</th>
                <th>O‘rin</th>
                <th>Xabar</th>
                <th>Vaqt</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td>{row.name}</td>
                  <td>{row.invitation_title}</td>
                  <td>
                    <span className={`tag ${row.answer === 'yes' ? 'tag--green' : ''}`}>
                      {row.answer === 'yes' ? 'Keladi' : row.answer === 'no' ? 'Kela olmaydi' : 'Noaniq'}
                    </span>
                  </td>
                  <td className="tabular">{row.seats}</td>
                  <td className="small">{row.message || '—'}</td>
                  <td>{relativeTime(row.created_at, language)}</td>
                </tr>
              ))}
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="small">
                    {tr('admNoReplies')}
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

function TemplatesTab({
  templates,
  usageOf,
  onEdit,
  onToggleArchive,
}: {
  templates: TemplateRecord[];
  usageOf: (id: string) => TemplateUsage | undefined;
  onEdit: (row: TemplateRecord) => void;
  onToggleArchive: (row: TemplateRecord) => void;
}) {
  const { tr } = useLanguage();
  const rows = [...templates].sort((a, b) => {
    const aUse = usageOf(a.id)?.invitations ?? 0;
    const bUse = usageOf(b.id)?.invitations ?? 0;
    return bUse - aUse;
  });

  return (
    <section className="panel adm-panel">
      <div className="panel__head">
        <div>
          <h2 className="panel__title">Shablonlar boshqaruvi</h2>
          <span className="small">{rows.length} shablon · server jadvalidan</span>
        </div>
      </div>
      <div className="table-wrap scroll-thin">
        <table className="table">
          <thead>
            <tr>
              <th>Shablon</th>
              <th>Loyihalar</th>
              <th>Nashr</th>
              <th>{tr('admStatus')}</th>
              <th>Tanlangan</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const usage = usageOf(row.id);
              return (
                <tr key={row.id}>
                  <td>
                    <strong>{row.name}</strong>
                    <span className="table__sub">{row.description || row.id}</span>
                  </td>
                  <td className="tabular">{usage?.invitations ?? 0}</td>
                  <td className="tabular">{usage?.published ?? 0}</td>
                  <td>
                    <span className={`tag ${row.archived ? '' : 'tag--green'}`}>
                      {row.archived ? tr('admArchived') : tr('admActive')}
                    </span>
                    {row.featured ? (
                      <span className="tag" style={{ marginLeft: 6 }}>
                        <Icon name="star" size={11} /> Tanlangan
                      </span>
                    ) : null}
                  </td>
                  <td className="small">
                    {(usage?.invitations ?? 0) > 0
                      ? `${usage?.invitations} loyiha ishlatadi`
                      : 'Hali tanlanmagan'}
                  </td>
                  <td>
                    <div className="table__actions">
                      <button type="button" className="btn btn--ghost btn--sm" onClick={() => onEdit(row)}>
                        <Icon name="edit" size={13} />
                        {tr('admEdit')}
                      </button>
                      <button
                        type="button"
                        className="btn btn--ghost btn--sm"
                        onClick={() => onToggleArchive(row)}
                      >
                        <Icon name="archive" size={13} />
                        {row.archived ? 'Qaytarish' : 'Arxivlash'}
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {rows.length === 0 ? (
              <tr>
                <td colSpan={6} className="small">
                  Shablonlar jadvali bo‘sh. 0001 migratsiyasi katalog ma’lumotini yuklamaydi.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
      <p className="field__hint adm-panel__hint">
        “Tanlangan” yorlig‘i faqat qo‘lda belgilanadi. Avtomatik “mashhur” yorlig‘i yo‘q — buning
        uchun loyiha soni dalil bo‘lishi kerak.
      </p>
    </section>
  );
}

function CategoriesTab({
  categories,
  draft,
  onDraft,
  onCreate,
}: {
  categories: CategoryRecord[];
  draft: { id: string; name: string; description: string };
  onDraft: (value: { id: string; name: string; description: string }) => void;
  onCreate: () => void;
}) {
  return (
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
                <span className="small">{category.id}</span>
              </div>
              <span className="small">{category.description || '—'}</span>
            </li>
          ))}
          {categories.length === 0 ? <li className="small">Kategoriya yo‘q.</li> : null}
        </ul>
      </section>

      <section className="panel adm-panel">
        <div className="panel__head">
          <h2 className="panel__title">Kategoriya qo‘shish</h2>
        </div>
        <form
          className="panel__body"
          onSubmit={(event) => {
            event.preventDefault();
            onCreate();
          }}
        >
          <div className="field">
            <label className="field__label" htmlFor="adm-cat-name">
              Nomi
            </label>
            <input
              id="adm-cat-name"
              className="input"
              value={draft.name}
              onChange={(event) => onDraft({ ...draft, name: event.target.value })}
              placeholder="Xatna to‘yi"
            />
          </div>
          <div className="field">
            <label className="field__label" htmlFor="adm-cat-desc">
              Tavsif
            </label>
            <textarea
              id="adm-cat-desc"
              className="textarea"
              rows={3}
              value={draft.description}
              onChange={(event) => onDraft({ ...draft, description: event.target.value })}
            />
          </div>
          <button type="submit" className="btn btn--sm">
            <Icon name="plus" size={14} />
            Saqlash
          </button>
          <p className="field__hint">Kategoriya serverdagi `categories` jadvaliga yoziladi.</p>
        </form>
      </section>
    </div>
  );
}

function HealthTab({ checks, onRun }: { checks: HealthCheck[] | null; onRun: () => void }) {
  return (
    <section className="panel adm-panel">
      <div className="panel__head">
        <div>
          <h2 className="panel__title">Tizim holati</h2>
          <span className="small">Har bir qator haqiqiy tekshiruv natijasi</span>
        </div>
        <button type="button" className="btn btn--secondary btn--sm" onClick={onRun}>
          <Icon name="undo" size={14} />
          Qayta tekshirish
        </button>
      </div>
      <div className="panel__body">
        {checks ? (
          <ul className="adm-health">
            {checks.map((check) => (
              <li key={check.id} data-state={check.state}>
                <span className="adm-health__dot" />
                <div>
                  <strong>{check.label}</strong>
                  <span className="small">{check.detail}</span>
                </div>
                <span className="tag">
                  {check.state === 'ok'
                    ? 'Ishlaydi'
                    : check.state === 'warn'
                      ? 'Ogohlantirish'
                      : check.state === 'fail'
                        ? 'Xato'
                        : 'Noma’lum'}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <div className="adm-skeleton">Tekshirilmoqda…</div>
        )}
      </div>
    </section>
  );
}

function SettingsTab({
  access,
  settings,
  onChange,
  onRefresh,
}: {
  access: Access | null;
  settings: PlatformSettings;
  onChange: (patch: Partial<PlatformSettings>) => void;
  onRefresh: () => void;
}) {
  const { tr } = useLanguage();
  return (
    <div className="adm-grid adm-grid--two">
      <section className="panel adm-panel">
        <div className="panel__head">
          <h2 className="panel__title">{tr('admTabSettings')}</h2>
          <span className="small">{tr('admLocalOwnerDevice')}</span>
        </div>
        <div className="panel__body">
          <div className="field">
            <label className="field__label" htmlFor="adm-studio">
              {tr('setStudioLabel')}
            </label>
            <input
              id="adm-studio"
              className="input"
              value={settings.studioName}
              onChange={(event) => onChange({ studioName: event.target.value })}
            />
          </div>
          <div className="field">
            <label className="field__label" htmlFor="adm-email">
              {tr('setContactEmailLabel')}
            </label>
            <input
              id="adm-email"
              type="email"
              className="input"
              value={settings.contactEmail}
              onChange={(event) => onChange({ contactEmail: event.target.value })}
            />
          </div>
          <div className="field">
            <label className="field__label" htmlFor="adm-motion">
              {tr('setMotionLabel')}
            </label>
            <select
              id="adm-motion"
              className="select"
              value={settings.motion}
              onChange={(event) => onChange({ motion: event.target.value as typeof settings.motion })}
            >
              <option value="system">{tr('setMotionSystem')}</option>
              <option value="reduced">{tr('setMotionReduced')}</option>
              <option value="full">{tr('setMotionFull')}</option>
            </select>
          </div>
        </div>
      </section>

      <section className="panel adm-panel">
        <div className="panel__head">
          <h2 className="panel__title">Xavfsizlik modeli</h2>
        </div>
        <div className="panel__body">
          <p className="small">
            Joriy hisob: <strong>{access?.email ?? '—'}</strong> ·{' '}
            {access?.role === 'admin' ? 'Administrator' : 'Foydalanuvchi'}
          </p>
          <ul className="checklist">
            <li>
              <Icon name="check" size={14} />
              RLS: ega o‘z loyihasini ko‘radi, boshqasiniki ko‘rinmaydi.
            </li>
            <li>
              <Icon name="check" size={14} />
              Admin RPC’lari <code>is_admin()</code> bilan himoyalangan.
            </li>
            <li>
              <Icon name="check" size={14} />
              <code>guests</code> jadvali anon kalitda o‘qilmaydi; token orqali RPC bor.
            </li>
            <li>
              <Icon name="check" size={14} />
              Parol, token va IP manzil hech qaysi javobda qaytmaydi.
            </li>
          </ul>
          <button type="button" className="btn btn--secondary btn--sm" onClick={onRefresh}>
            {tr('setRecheck')}
          </button>
          <p className="field__hint">
            Migratsiyalar: <code>supabase/migrations/0001_init.sql</code>,{' '}
            <code>0002_admin_analytics.sql</code>.
          </p>
        </div>
      </section>
    </div>
  );
}

export default AdminPage;

export function isAdminUiAvailable(): boolean {
  return isSupabaseConfigured;
}
