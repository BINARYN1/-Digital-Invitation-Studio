import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useStudio } from '../state/StudioContext';
import { Seo } from '../components/Seo';
import { Icon } from '../components/Icon';
import { Modal } from '../components/Modal';
import { useCopy } from '../hooks/useCopy';
import {
  downloadDataUrl,
  qrDataUrl,
  safeGuestInvitationUrl,
  safePublicInvitationUrl,
} from '../lib/qr';
import { formatClock, formatLongDate, relativeTime } from '../lib/format';
import { fill, useLanguage } from '../lib/i18n';
import { ViewsPanel } from '../components/analytics/ViewsPanel';
import type { Guest } from '../lib/types';

export function GuestsPage() {
  const { language, tr } = useLanguage();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    findInvitation,
    addGuest,
    removeGuest,
    setGuestCheckIn,
    account,
    cloudReady,
    syncRecords,
    recordSync,
  } = useStudio();
  const invitation = id ? findInvitation(id) : undefined;
  const sync = id ? recordSync[id] : undefined;

  const [name, setName] = useState('');
  const [group, setGroup] = useState('');
  const [seats, setSeats] = useState(1);
  const [formError, setFormError] = useState<string | null>(null);
  const [qrGuest, setQrGuest] = useState<Guest | null>(null);
  const [qr, setQr] = useState<string | null>(null);
  const [qrError, setQrError] = useState<string | null>(null);
  const [code, setCode] = useState('');
  const [codeMessage, setCodeMessage] = useState<{ tone: 'ok' | 'error'; text: string } | null>(
    null,
  );
  const { copy, copied, failed } = useCopy();

  const remoteId = invitation?.remoteId;
  // Real answers and visits live on the server for a published invitation;
  // read them once when the page opens so nothing here is a local guess.
  useEffect(() => {
    if (!id || !remoteId || !cloudReady || !account) return;
    void syncRecords(id);
  }, [id, remoteId, cloudReady, account?.id, syncRecords]);

  const stats = useMemo(() => {
    if (!invitation) return null;
    const yes = invitation.rsvps.filter((rsvp) => rsvp.answer === 'yes');
    return {
      guests: invitation.guests.length,
      yes: yes.length,
      no: invitation.rsvps.filter((rsvp) => rsvp.answer === 'no').length,
      maybe: invitation.rsvps.filter((rsvp) => rsvp.answer === 'maybe').length,
      seats: yes.reduce((sum, rsvp) => sum + rsvp.seats, 0),
      checkedIn: invitation.guests.filter((guest) => guest.checkedInAt).length,
      arrivedSeats: invitation.guests
        .filter((guest) => guest.checkedInAt)
        .reduce((sum, guest) => sum + guest.seats, 0),
      views: invitation.views.length,
      uniqueVisitors: new Set(
        invitation.views.map((view) => view.visitorId ?? view.guestId ?? view.id),
      ).size,
    };
  }, [invitation]);

  const guestNames = useMemo(() => {
    const map: Record<string, string> = {};
    invitation?.guests.forEach((guest) => {
      map[guest.id] = guest.name;
    });
    return map;
  }, [invitation]);

  if (!invitation || !stats) {
    return (
      <div className="page page-head">
        <Seo title={`${tr('guestsNotFoundTitle')} — Taklifnoma Studio`} noindex />
        <span className="eyebrow">{tr('guestsNotFoundEyebrow')}</span>
        <h1 className="display display--md">{tr('guestsNotFoundTitle')}</h1>
        <p className="lede">{tr('guestsNotFoundText')}</p>
        <div className="notfound__actions" style={{ justifyContent: 'flex-start' }}>
          <Link to="/boshqaruv" className="btn">
            {tr('guestsBackProjects')}
          </Link>
          <Link to="/shablonlar" className="btn btn--secondary">
            {tr('navTemplates')}
          </Link>
        </div>
      </div>
    );
  }

  const addGuestHandler = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setFormError(tr('guestsNameError'));
      return;
    }
    if (invitation.guests.some((guest) => guest.name.toLowerCase() === trimmed.toLowerCase())) {
      setFormError(tr('guestsNameDuplicate'));
      return;
    }
    addGuest(invitation.id, { name: trimmed, group: group.trim(), seats });
    setName('');
    setGroup('');
    setSeats(1);
    setFormError(null);
  };

  /** Door check-in from the code printed on a guest's QR pass. */
  const handleCodeCheckIn = (event: React.FormEvent) => {
    event.preventDefault();
    const raw = code.trim();
    if (raw.length < 4) {
      setCodeMessage({ tone: 'error', text: tr('guestsCodeShort') });
      return;
    }
    const cleaned = (raw.split('/g/')[1] ?? raw).replace(/[^a-z0-9]/gi, '').toUpperCase();
    const guest = invitation.guests.find(
      (item) =>
        item.token.toUpperCase() === cleaned || item.token.toUpperCase().endsWith(cleaned),
    );
    if (!guest) {
      setCodeMessage({ tone: 'error', text: tr('guestsCodeNotFound') });
      return;
    }
    if (guest.checkedInAt) {
      setCodeMessage({ tone: 'error', text: fill(tr('guestsCodeAlready'), { name: guest.name }) });
      return;
    }
    setGuestCheckIn(invitation.id, guest.id, true);
    setCode('');
    setCodeMessage({ tone: 'ok', text: fill(tr('guestsCodeChecked'), { name: guest.name }) });
  };

  const isPublished = invitation.status === 'published';
  const publicUrl = isPublished ? safePublicInvitationUrl(invitation.slug) : null;
  const activeGuestUrl =
    qrGuest && isPublished ? safeGuestInvitationUrl(invitation.slug, qrGuest.token) : null;

  const openQr = async (guest: Guest) => {
    setQrGuest(guest);
    setQr(null);
    setQrError(null);
    if (!isPublished) {
      setQrError(tr('guestsQrNotPublished'));
      return;
    }
    const url = safeGuestInvitationUrl(invitation.slug, guest.token);
    if (!url) {
      setQrError(tr('guestsQrBadLink'));
      return;
    }
    try {
      const value = await qrDataUrl(url, 512);
      setQr(value);
    } catch {
      setQr(null);
      setQrError(tr('guestsQrError'));
    }
  };

  const exportCsv = () => {
    const header = `${[
      tr('guestsCsvName'),
      tr('guestsCsvGroup'),
      tr('guestsCsvSeat'),
      tr('guestsCsvAnswer'),
      tr('guestsCsvGuests'),
      tr('guestsCsvDate'),
      tr('guestsCsvEnter'),
    ].join(',')}\n`;
    const rows = invitation.guests
      .map((guest) => {
        const rsvp = invitation.rsvps.find((item) => item.guestId === guest.id);
        return [
          `"${guest.name.replace(/"/g, '""')}"`,
          `"${guest.group.replace(/"/g, '""')}"`,
          guest.seats,
          rsvp?.answer ?? tr('guestsCsvNoAnswer'),
          rsvp?.seats ?? '',
          rsvp ? formatClock(rsvp.createdAt, language) : '',
          guest.checkedInAt ? formatClock(guest.checkedInAt, language) : '',
        ].join(',');
      })
      .join('\n');
    const blob = new Blob([`${header}${rows}`], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${invitation.slug}-mehmonlar.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const deviceCounts = {
    mobile: invitation.views.filter((view) => view.device === 'mobile').length,
    tablet: invitation.views.filter((view) => view.device === 'tablet').length,
    desktop: invitation.views.filter((view) => view.device === 'desktop').length,
  };
  const maxDevice = Math.max(1, deviceCounts.mobile, deviceCounts.tablet, deviceCounts.desktop);

  return (
    <>
      <Seo title={fill(tr('guestsSeo'), { title: invitation.title })} noindex />

      <header className="page page-head page-head--row">
        <div>
          <Link to="/boshqaruv" className="back-link">
            <Icon name="arrow-left" size={14} />
            {tr('guestsBackProjects')}
          </Link>
          <span className="eyebrow">{tr("guestsNotFoundEyebrow")}</span>
          <h1 className="display display--lg">{invitation.title}</h1>
          <p className="lede">
            {formatLongDate(invitation.content.dateISO, language)} · {invitation.content.venue}
          </p>
          {cloudReady && invitation.remoteId && account ? (
            <p className="small" role="status">
              {sync?.busy
                ? tr('guestsSyncLoading')
                : sync?.error
                  ? fill(tr('guestsSyncError'), { error: sync.error })
                  : sync?.at
                    ? fill(tr('guestsSyncOk'), { time: relativeTime(sync.at, language) })
                    : tr('guestsSyncNever')}
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={() => void syncRecords(invitation.id)}
                disabled={sync?.busy}
              >
                {tr('commonRefresh')}
              </button>
            </p>
          ) : (
            <p className="small">
              {invitation.remoteId
                ? tr('guestsSyncSignIn')
                : tr('guestsSyncLocalOnly')}
            </p>
          )}
        </div>
        <div className="head-actions">
          <Link to={`/editor/${invitation.id}`} className="btn btn--secondary btn--sm">
            <Icon name="edit" size={14} />
            {tr('guestsEdit')}
          </Link>
          <a
            href={
              invitation.status === 'published'
                ? `/i/${encodeURIComponent(invitation.slug)}`
                : `/i/${encodeURIComponent(invitation.slug)}?preview=1`
            }
            target="_blank"
            rel="noreferrer"
            className="btn btn--secondary btn--sm"
          >
            <Icon name="eye" size={14} />
            {tr('guestsInvitation')}
          </a>
          <button type="button" className="btn btn--sm" onClick={exportCsv}>
            <Icon name="download" size={14} />
            CSV
          </button>
        </div>
      </header>

      <div className="page">
        <div className="dash-stats">
          <div className="dash-stat">
            <span className="dash-stat__label">{tr('guestsStatGuests')}</span>
            <strong className="dash-stat__value">{stats.guests}</strong>
            <span className="dash-stat__note">{tr('guestsStatPersonal')}</span>
          </div>
          <div className="dash-stat">
            <span className="dash-stat__label">{tr('guestsStatConfirmed')}</span>
            <strong className="dash-stat__value">{stats.yes}</strong>
            <span className="dash-stat__note">
              {fill(tr('guestsStatSeats'), { count: stats.seats })}
            </span>
          </div>
          <div className="dash-stat">
            <span className="dash-stat__label">{tr('guestsStatArrived')}</span>
            <strong className="dash-stat__value">{stats.checkedIn}</strong>
            <span className="dash-stat__note">
              {stats.guests > 0
                ? fill(tr('guestsStatArrivedNote'), {
                    percent: Math.round((stats.checkedIn / stats.guests) * 100),
                    seats: stats.arrivedSeats,
                  })
                : tr('guestsStatCheckinNotStarted')}
            </span>
          </div>
          <div className="dash-stat">
            <span className="dash-stat__label">{tr('guestsStatNo')}</span>
            <strong className="dash-stat__value">{stats.no}</strong>
            <span className="dash-stat__note">
              {fill(tr('guestsStatMaybe'), { count: stats.maybe })}
            </span>
          </div>
          <div className="dash-stat">
            <span className="dash-stat__label">{tr('dashViews')}</span>
            <strong className="dash-stat__value">{stats.views}</strong>
            <span className="dash-stat__note">
              {fill(tr('guestsStatUnique'), { count: stats.uniqueVisitors })}
            </span>
          </div>
        </div>

        <ViewsPanel
          views={invitation.views}
          guestNames={guestNames}
          rsvps={invitation.rsvps}
          loading={sync?.busy ?? false}
          error={sync?.error ?? null}
          syncedAt={sync?.at ?? null}
          viewsCapped={sync?.viewsCapped ?? false}
        />

        <div className="guests-layout">
          <section className="panel">
            <div className="panel__head">
              <div>
                <h2 className="panel__title">{tr('guestsListTitle')}</h2>
                <span className="small">{tr('guestsListSub')}</span>
              </div>
            </div>

            <form className="guest-form" onSubmit={addGuestHandler}>
              <div className="guest-form__row">
                <div className="field">
                  <label className="field__label" htmlFor="guest-name">
                    {tr('commonName')}
                  </label>
                  <input
                    id="guest-name"
                    className={`input${formError ? ' input--error' : ''}`}
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder={tr('guestsNamePlaceholder')}
                    aria-invalid={formError ? true : undefined}
                    aria-describedby={formError ? 'guest-form-error' : undefined}
                  />
                </div>
                <div className="field">
                  <label className="field__label" htmlFor="guest-group">
                    {tr('guestsGroup')}
                  </label>
                  <input
                    id="guest-group"
                    className="input"
                    value={group}
                    onChange={(event) => setGroup(event.target.value)}
                    placeholder={tr('guestsGroupPlaceholder')}
                  />
                </div>
                <div className="field field--narrow">
                  <label className="field__label" htmlFor="guest-seats">
                    {tr('guestsSeats')}
                  </label>
                  <input
                    id="guest-seats"
                    type="number"
                    min={1}
                    max={12}
                    className="input"
                    value={seats}
                    onChange={(event) => setSeats(Number(event.target.value))}
                  />
                </div>
                <button type="submit" className="btn btn--sm guest-form__submit">
                  <Icon name="plus" size={14} />
                  {tr('guestsAdd')}
                </button>
              </div>
              {formError ? (
                <p className="field__error" id="guest-form-error" role="alert">
                  {formError}
                </p>
              ) : null}
            </form>

            {invitation.guests.length === 0 ? (
              <div className="empty empty--inline">
                <Icon name="users" size={20} />
                <p className="small">{tr('guestsEmpty')}</p>
              </div>
            ) : (
              <div className="table-wrap scroll-thin">
                <table className="table">
                  <thead>
                    <tr>
                      <th>{tr('guestsColGuest')}</th>
                      <th>{tr('guestsGroup')}</th>
                      <th>{tr('guestsSeats')}</th>
                      <th>{tr('guestsColAnswer')}</th>
                      <th>{tr('guestsColEntry')}</th>
                      <th>{tr('commonLink')}</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {invitation.guests.map((guest) => {
                      const rsvp = invitation.rsvps.find((item) => item.guestId === guest.id);
                      return (
                        <tr key={guest.id}>
                          <td>
                            <strong>{guest.name}</strong>
                            <span className="table__sub">{relativeTime(guest.createdAt, language)}</span>
                          </td>
                          <td>{guest.group || '—'}</td>
                          <td className="tabular">{guest.seats}</td>
                          <td>
                            {rsvp ? (
                              <span
                                className={`tag ${
                                  rsvp.answer === 'yes'
                                    ? 'tag--green'
                                    : rsvp.answer === 'maybe'
                                      ? 'tag--accent'
                                      : ''
                                }`}
                              >
                                {rsvp.answer === 'yes'
                                  ? tr('guestsAnswerYes')
                                  : rsvp.answer === 'maybe'
                                    ? tr('guestsAnswerMaybe')
                                    : tr('guestsAnswerNo')}
                              </span>
                            ) : (
                              <span className="small">{tr('guestsAnswerNone')}</span>
                            )}
                          </td>
                          <td>
                            <button
                              type="button"
                              className={`btn btn--sm ${guest.checkedInAt ? 'btn--secondary' : 'btn--ghost'}`}
                              onClick={() =>
                                setGuestCheckIn(invitation.id, guest.id, !guest.checkedInAt)
                              }
                              aria-pressed={Boolean(guest.checkedInAt)}
                            >
                              {guest.checkedInAt ? (
                                <>
                                  <Icon name="check" size={13} />
                                  {tr('guestsArrived')}
                                </>
                              ) : (
                                tr('guestsMark')
                              )}
                            </button>
                            {guest.checkedInAt ? (
                              <span className="table__sub">
                                {formatClock(guest.checkedInAt, language)}
                              </span>
                            ) : null}
                          </td>
                          <td>
                            <div className="table__actions">
                              <button
                                type="button"
                                className="btn btn--ghost btn--sm"
                                disabled={!isPublished || !safeGuestInvitationUrl(invitation.slug, guest.token)}
                                onClick={() => {
                                  const url = safeGuestInvitationUrl(invitation.slug, guest.token);
                                  if (url) void copy(url, guest.id);
                                }}
                              >
                                <Icon name="copy" size={13} />
                                {copied === guest.id
                                  ? tr('commonCopied')
                                  : failed === guest.id
                                    ? tr('guestsCopyFailed')
                                    : tr('commonCopy')}
                              </button>
                              <button
                                type="button"
                                className="icon-btn"
                                onClick={() => void openQr(guest)}
                                aria-label={fill(tr('guestsQrAria'), { name: guest.name })}
                              >
                                <Icon name="qr" size={15} />
                              </button>
                            </div>
                          </td>
                          <td>
                            <button
                              type="button"
                              className="icon-btn"
                              onClick={() => removeGuest(invitation.id, guest.id)}
                              aria-label={fill(tr('guestsRemoveAria'), { name: guest.name })}
                            >
                              <Icon name="trash" size={15} />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <aside className="guests-side">
            <section className="panel">
              <div className="panel__head">
                <h2 className="panel__title">{tr('guestsDoorTitle')}</h2>
                <span className="small">{tr('guestsDoorSub')}</span>
              </div>
              <div className="panel__body">
                <p className="small">{tr('guestsDoorText')}</p>
                <p className="field__hint">{tr('guestsDoorHint')}</p>
                <form className="checkin-form" onSubmit={handleCodeCheckIn}>
                  <input
                    className="input"
                    value={code}
                    onChange={(event) => {
                      setCode(event.target.value);
                      setCodeMessage(null);
                    }}
                    placeholder={tr('guestsCodePlaceholder')}
                    aria-label={tr('guestsCodeAria')}
                  />
                  <button type="submit" className="btn btn--sm">
                    {tr('guestsMark')}
                  </button>
                </form>
                {codeMessage ? (
                  <p
                    className={`checkin-msg checkin-msg--${codeMessage.tone}`}
                    role={codeMessage.tone === 'error' ? 'alert' : 'status'}
                  >
                    {codeMessage.text}
                  </p>
                ) : null}
              </div>
            </section>

            <section className="panel">
              <div className="panel__head">
                <h2 className="panel__title">{tr('guestsAnswersTitle')}</h2>
                <span className="small">
                  {fill(tr('guestsAnswersCount'), { count: invitation.rsvps.length })}
                </span>
              </div>
              {invitation.rsvps.length === 0 ? (
                <div className="panel__body">
                  <p className="small">{tr('guestsAnswersEmpty')}</p>
                </div>
              ) : (
                <ul className="rsvp-list">
                  {invitation.rsvps.map((rsvp) => (
                    <li key={rsvp.id}>
                      <div className="rsvp-list__head">
                        <strong>{rsvp.name}</strong>
                        <span className="small">
                          {relativeTime(rsvp.createdAt, language)}
                        </span>
                      </div>
                      <div className="rsvp-list__meta">
                        <span
                          className={`tag ${
                            rsvp.answer === 'yes'
                              ? 'tag--green'
                              : rsvp.answer === 'maybe'
                                ? 'tag--accent'
                                : ''
                          }`}
                        >
                          {rsvp.answer === 'yes'
                            ? fill(tr('guestsAnswerYesSeats'), { seats: rsvp.seats })
                            : rsvp.answer === 'maybe'
                              ? tr('guestsAnswerMaybe')
                              : tr('guestsAnswerNo')}
                        </span>
                        {rsvp.guestId ? (
                          <span className="tag">{tr('guestsPersonalLink')}</span>
                        ) : (
                          <span className="tag">{tr('guestsPublicLink')}</span>
                        )}
                      </div>
                      {rsvp.message ? <p className="rsvp-list__note">«{rsvp.message}»</p> : null}
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="panel">
              <div className="panel__head">
                <h2 className="panel__title">{tr('guestsDevicesTitle')}</h2>
              </div>
              <div className="panel__body">
                {(
                  [
                    { key: 'mobile', label: tr('guestsDeviceMobile') },
                    { key: 'tablet', label: tr('guestsDeviceTablet') },
                    { key: 'desktop', label: tr('guestsDeviceDesktop') },
                  ] as const
                ).map((item) => (
                  <div key={item.key} className="bar-row">
                    <span className="bar-row__label">{item.label}</span>
                    <span className="bar-row__track">
                      <span
                        className="bar-row__fill"
                        style={{ width: `${(deviceCounts[item.key] / maxDevice) * 100}%` }}
                      />
                    </span>
                    <span className="bar-row__value tabular">{deviceCounts[item.key]}</span>
                  </div>
                ))}
                <p className="field__hint">{tr('guestsDevicesHint')}</p>
              </div>
            </section>

            <section className="panel">
              <div className="panel__head">
                <h2 className="panel__title">{tr('guestsPublicTitle')}</h2>
              </div>
              <div className="panel__body">
                <p className="small">{tr('guestsPublicText')}</p>
                <input
                  className="input"
                  aria-label={tr('guestsPublicLink')}
                  readOnly
                  value={publicUrl ?? ''}
                  onFocus={(event) => event.currentTarget.select()}
                />
                {!publicUrl ? (
                  <p className="field__hint">{tr('edShareNotPublishedHint')}</p>
                ) : null}
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  style={{ marginTop: 10 }}
                  disabled={!publicUrl}
                  onClick={() => void copy(publicUrl ?? '', 'public')}
                >
                  <Icon name="copy" size={13} />
                  {copied === 'public'
                    ? tr('commonCopied')
                    : failed === 'public'
                      ? tr('guestsCopyFailed')
                      : tr('guestsCopyAction')}
                </button>
                <Link
                  to={`/editor/${invitation.id}`}
                  className="btn btn--ghost btn--sm"
                  style={{ marginTop: 10 }}
                >
                  {tr('guestsManageLink')}
                </Link>
              </div>
            </section>
          </aside>
        </div>
      </div>

      <Modal
        open={Boolean(qrGuest)}
        onClose={() => setQrGuest(null)}
        title={qrGuest?.name ?? ''}
        eyebrow={tr('guestsQrEyebrow')}
        size="sm"
        footer={
          qrGuest ? (
            <>
              <button
                type="button"
                className="btn btn--secondary"
                disabled={!activeGuestUrl}
                onClick={() => void copy(activeGuestUrl ?? '', 'qr-guest')}
              >
                <Icon name="copy" size={14} />
                {copied === 'qr-guest'
                  ? tr('commonCopied')
                  : failed === 'qr-guest'
                    ? tr('guestsCopyFailed')
                    : tr('guestsCopyLink')}
              </button>
              {qr ? (
                <button
                  type="button"
                  className="btn"
                  onClick={() => {
                    try {
                      downloadDataUrl(qr, `${invitation.slug}-${qrGuest.name}.png`);
                    } catch {
                      setQrError(tr('guestsQrError'));
                    }
                  }}
                >
                  <Icon name="download" size={14} />
                  {tr('guestsDownloadQr')}
                </button>
              ) : null}
            </>
          ) : null
        }
      >
        {qrGuest ? (
          <div className="qr-panel">
            {qr ? (
              <img src={qr} alt={fill(tr('guestsQrAlt'), { name: qrGuest.name })} />
            ) : qrError ? (
              <p className="field__error" role="alert">
                {qrError}
              </p>
            ) : (
              <div className="qr-panel__loading">
                <span className="spinner" /> {tr('guestsQrLoading')}
              </div>
            )}
            {!invitation.remoteId ? (
              <p className="small">{tr('guestsQrLocalWarning')}</p>
            ) : null}
            <p className="small">
              {fill(tr('guestsQrPersonalNote'), { name: qrGuest.name })}
            </p>
            <code className="qr-panel__url">{activeGuestUrl ?? ''}</code>
          </div>
        ) : null}
      </Modal>

      <div className="page">
        <button type="button" className="btn btn--ghost btn--sm" onClick={() => navigate('/boshqaruv')}>
          <Icon name="arrow-left" size={14} />
          {tr('guestsAllProjects')}
        </button>
      </div>
    </>
  );
}
