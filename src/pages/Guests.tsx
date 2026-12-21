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
      setQrError('Taklifnoma nashr etilmagan. Shaxsiy havola va QR nashrdan keyin ishlaydi.');
      return;
    }
    const url = safeGuestInvitationUrl(invitation.slug, guest.token);
    if (!url) {
      setQrError('Havola manzili noto\'g\'ri. QR kod yaratilmadi.');
      return;
    }
    try {
      const value = await qrDataUrl(url, 512);
      setQr(value);
    } catch {
      setQr(null);
      setQrError('QR kod yaratilmadi. Qayta urinib ko\'ring.');
    }
  };

  const exportCsv = () => {
    const header = 'Ism,Guruh,O\'rin,RSVP,Mehmonlar,Sana,Kirish\n';
    const rows = invitation.guests
      .map((guest) => {
        const rsvp = invitation.rsvps.find((item) => item.guestId === guest.id);
        return [
          `"${guest.name.replace(/"/g, '""')}"`,
          `"${guest.group.replace(/"/g, '""')}"`,
          guest.seats,
          rsvp?.answer ?? 'javob yo\'q',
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
                <h2 className="panel__title">Mehmon ro&apos;yxati</h2>
                <span className="small">Har bir mehmonga alohida havola va QR</span>
              </div>
            </div>

            <form className="guest-form" onSubmit={addGuestHandler}>
              <div className="guest-form__row">
                <div className="field">
                  <label className="field__label" htmlFor="guest-name">
                    Ism
                  </label>
                  <input
                    id="guest-name"
                    className={`input${formError ? ' input--error' : ''}`}
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Mehmon ismi"
                    aria-invalid={formError ? true : undefined}
                    aria-describedby={formError ? 'guest-form-error' : undefined}
                  />
                </div>
                <div className="field">
                  <label className="field__label" htmlFor="guest-group">
                    Guruh
                  </label>
                  <input
                    id="guest-group"
                    className="input"
                    value={group}
                    onChange={(event) => setGroup(event.target.value)}
                    placeholder="Oila, do'stlar…"
                  />
                </div>
                <div className="field field--narrow">
                  <label className="field__label" htmlFor="guest-seats">
                    O&apos;rin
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
                  Qo&apos;shish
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
                <p className="small">
                  Hozircha mehmon qo&apos;shilmagan. Ro&apos;yxatni yuqoridagi shakl orqali
                  boshlang.
                </p>
              </div>
            ) : (
              <div className="table-wrap scroll-thin">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Mehmon</th>
                      <th>Guruh</th>
                      <th>O&apos;rin</th>
                      <th>Javob</th>
                      <th>Kirish</th>
                      <th>Havola</th>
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
                            <span className="table__sub">{relativeTime(guest.createdAt)}</span>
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
                                  ? 'Keladi'
                                  : rsvp.answer === 'maybe'
                                    ? 'Noaniq'
                                    : 'Kelmaydi'}
                              </span>
                            ) : (
                              <span className="small">Javob yo&apos;q</span>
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
                                  Kirgan
                                </>
                              ) : (
                                'Belgilash'
                              )}
                            </button>
                            {guest.checkedInAt ? (
                              <span className="table__sub">
                                {new Date(guest.checkedInAt).toLocaleTimeString('uz-UZ', {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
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
                                  ? 'Nusxalandi'
                                  : failed === guest.id
                                    ? 'Xato'
                                    : 'Nusxa'}
                              </button>
                              <button
                                type="button"
                                className="icon-btn"
                                onClick={() => void openQr(guest)}
                                aria-label={`${guest.name} uchun QR`}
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
                              aria-label={`${guest.name}ni o'chirish`}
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
                <h2 className="panel__title">Kirish nazorati</h2>
                <span className="small">Eshikda</span>
              </div>
              <div className="panel__body">
                <p className="small">
                  QR kodni skanerlab, oxirgi belgilarini kiriting yoki havolani qo&apos;yib
                  yuboring — mehmon kirgan deb belgilanadi.
                </p>
                <p className="field__hint">
                  Kirish belgilari shu brauzerda saqlanadi va CSV faylga tushadi.
                </p>
                <form className="checkin-form" onSubmit={handleCodeCheckIn}>
                  <input
                    className="input"
                    value={code}
                    onChange={(event) => {
                      setCode(event.target.value);
                      setCodeMessage(null);
                    }}
                    placeholder="A1B2C3 yoki havola"
                    aria-label="Mehmon kodi"
                  />
                  <button type="submit" className="btn btn--sm">
                    Belgilash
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
                <h2 className="panel__title">Javoblar</h2>
                <span className="small">{invitation.rsvps.length} ta</span>
              </div>
              {invitation.rsvps.length === 0 ? (
                <div className="panel__body">
                  <p className="small">
                    Hozircha javob yo&apos;q. Mehmonlar havolani ochib RSVP yuborganda shu joyda
                    ko&apos;rinadi.
                  </p>
                </div>
              ) : (
                <ul className="rsvp-list">
                  {invitation.rsvps.map((rsvp) => (
                    <li key={rsvp.id}>
                      <div className="rsvp-list__head">
                        <strong>{rsvp.name}</strong>
                        <span className="small">{relativeTime(rsvp.createdAt)}</span>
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
                            ? `Keladi · ${rsvp.seats}`
                            : rsvp.answer === 'maybe'
                              ? 'Noaniq'
                              : 'Kelmaydi'}
                        </span>
                        {rsvp.guestId ? <span className="tag">Shaxsiy havola</span> : <span className="tag">Ommaviy havola</span>}
                      </div>
                      {rsvp.message ? <p className="rsvp-list__note">«{rsvp.message}»</p> : null}
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="panel">
              <div className="panel__head">
                <h2 className="panel__title">Qurilmalar</h2>
              </div>
              <div className="panel__body">
                {(
                  [
                    { key: 'mobile', label: 'Mobil' },
                    { key: 'tablet', label: 'Planshet' },
                    { key: 'desktop', label: 'Kompyuter' },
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
                <p className="field__hint">
                  Faqat qurilma turi va tashrif vaqti saqlanadi. IP manzil, brauzer satri va joylashuv
                  yig&apos;ilmaydi.
                </p>
              </div>
            </section>

            <section className="panel">
              <div className="panel__head">
                <h2 className="panel__title">Ommaviy havola</h2>
              </div>
              <div className="panel__body">
                <p className="small">
                  Umumiy havola orqali kelgan tashriflar anonim hisoblanadi — kim ochgani
                  aniqlanmaydi.
                </p>
                <input
                  className="input"
                  aria-label="Ommaviy havola"
                  readOnly
                  value={publicUrl ?? ''}
                  onFocus={(event) => event.currentTarget.select()}
                />
                {!publicUrl ? (
                  <p className="field__hint">
                    Havola faqat nashr etilgandan keyin ochiladi. Hozir loyiha qoralama holatida.
                  </p>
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
                    ? 'Nusxalandi'
                    : failed === 'public'
                      ? 'Nusxalanmadi'
                      : 'Nusxalash'}
                </button>
                <Link
                  to={`/editor/${invitation.id}`}
                  className="btn btn--ghost btn--sm"
                  style={{ marginTop: 10 }}
                >
                  Havolani boshqarish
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
        eyebrow="Shaxsiy havola"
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
                  ? 'Nusxalandi'
                  : failed === 'qr-guest'
                    ? 'Nusxalanmadi'
                    : 'Havolani nusxalash'}
              </button>
              {qr ? (
                <button
                  type="button"
                  className="btn"
                  onClick={() => {
                    try {
                      downloadDataUrl(qr, `${invitation.slug}-${qrGuest.name}.png`);
                    } catch {
                      setQrError('QR kod yaratilmadi. Qayta urinib ko\'ring.');
                    }
                  }}
                >
                  <Icon name="download" size={14} />
                  QR yuklab olish
                </button>
              ) : null}
            </>
          ) : null
        }
      >
        {qrGuest ? (
          <div className="qr-panel">
            {qr ? (
              <img src={qr} alt={`${qrGuest.name} uchun QR kod`} />
            ) : qrError ? (
              <p className="field__error" role="alert">
                {qrError}
              </p>
            ) : (
              <div className="qr-panel__loading">
                <span className="spinner" /> QR tayyorlanmoqda…
              </div>
            )}
            {!invitation.remoteId ? (
              <p className="small">
                Diqqat: bu loyiha serverga yuborilmagan. Shaxsiy havola faqat shu qurilmada
                ochiladi — boshqa telefonda ishlashi uchun loyihani nashr eting.
              </p>
            ) : null}
            <p className="small">
              Bu havola faqat {qrGuest.name} uchun. Ochilganda tashrif shu mehmonga bog&apos;lanadi va
              RSVP formasi uning nomi bilan to&apos;ldiriladi.
            </p>
            <code className="qr-panel__url">{activeGuestUrl ?? ''}</code>
          </div>
        ) : null}
      </Modal>

      <div className="page">
        <button type="button" className="btn btn--ghost btn--sm" onClick={() => navigate('/boshqaruv')}>
          <Icon name="arrow-left" size={14} />
          Barcha loyihalar
        </button>
      </div>
    </>
  );
}
