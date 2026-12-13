import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useStudio } from '../state/StudioContext';
import { Seo } from '../components/Seo';
import { Icon } from '../components/Icon';
import { Modal } from '../components/Modal';
import { useCopy } from '../hooks/useCopy';
import { guestInvitationUrl, publicInvitationUrl, qrDataUrl, downloadDataUrl } from '../lib/qr';
import { formatLongDate, relativeTime } from '../lib/format';
import { ViewsPanel } from '../components/analytics/ViewsPanel';
import type { Guest } from '../lib/types';

export function GuestsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { findInvitation, addGuest, removeGuest, setGuestCheckIn } = useStudio();
  const invitation = id ? findInvitation(id) : undefined;

  const [name, setName] = useState('');
  const [group, setGroup] = useState('');
  const [seats, setSeats] = useState(1);
  const [formError, setFormError] = useState<string | null>(null);
  const [qrGuest, setQrGuest] = useState<Guest | null>(null);
  const [qr, setQr] = useState<string | null>(null);
  const [code, setCode] = useState('');
  const [codeMessage, setCodeMessage] = useState<{ tone: 'ok' | 'error'; text: string } | null>(
    null,
  );
  const { copy, copied } = useCopy();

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
        <Seo title="Loyiha topilmadi" />
        <h1 className="display display--md">Loyiha topilmadi</h1>
        <Link to="/boshqaruv" className="btn btn--secondary btn--sm">
          Loyihalarim
        </Link>
      </div>
    );
  }

  const addGuestHandler = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setFormError('Mehmon ismini kiriting (kamida 2 harf).');
      return;
    }
    if (invitation.guests.some((guest) => guest.name.toLowerCase() === trimmed.toLowerCase())) {
      setFormError('Bu ism ro`yxatda bor.');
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
      setCodeMessage({ tone: 'error', text: 'Kamida 4 belgi kiriting — QR kodi oxiri yoki havola.' });
      return;
    }
    const cleaned = (raw.split('/g/')[1] ?? raw).replace(/[^a-z0-9]/gi, '').toUpperCase();
    const guest = invitation.guests.find(
      (item) =>
        item.token.toUpperCase() === cleaned || item.token.toUpperCase().endsWith(cleaned),
    );
    if (!guest) {
      setCodeMessage({ tone: 'error', text: 'Bunday kodli mehmon ro\'yxatda topilmadi.' });
      return;
    }
    if (guest.checkedInAt) {
      setCodeMessage({ tone: 'error', text: `${guest.name} allaqachon kirgan deb belgilangan.` });
      return;
    }
    setGuestCheckIn(invitation.id, guest.id, true);
    setCode('');
    setCodeMessage({ tone: 'ok', text: `${guest.name} kirdi deb belgilandi.` });
  };

  const openQr = async (guest: Guest) => {
    setQrGuest(guest);
    setQr(null);
    try {
      const value = await qrDataUrl(guestInvitationUrl(invitation.slug, guest.token), 360);
      setQr(value);
    } catch {
      setQr(null);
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
          rsvp ? new Date(rsvp.createdAt).toLocaleString('uz-UZ') : '',
          guest.checkedInAt ? new Date(guest.checkedInAt).toLocaleString('uz-UZ') : '',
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
      <Seo title={`Mehmonlar — ${invitation.title}`} />

      <header className="page page-head page-head--row">
        <div>
          <Link to="/boshqaruv" className="back-link">
            <Icon name="arrow-left" size={14} />
            Loyihalarim
          </Link>
          <span className="eyebrow">Mehmonlar boshqaruvi</span>
          <h1 className="display display--lg">{invitation.title}</h1>
          <p className="lede">
            {formatLongDate(invitation.content.dateISO)} · {invitation.content.venue}
          </p>
        </div>
        <div className="head-actions">
          <Link to={`/editor/${invitation.id}`} className="btn btn--secondary btn--sm">
            <Icon name="edit" size={14} />
            Tahrirlash
          </Link>
          <a
            href={`/i/${invitation.slug}`}
            target="_blank"
            rel="noreferrer"
            className="btn btn--secondary btn--sm"
          >
            <Icon name="eye" size={14} />
            Taklifnoma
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
            <span className="dash-stat__label">Mehmonlar</span>
            <strong className="dash-stat__value">{stats.guests}</strong>
            <span className="dash-stat__note">Shaxsiy havolalar</span>
          </div>
          <div className="dash-stat">
            <span className="dash-stat__label">Tasdiqlagan</span>
            <strong className="dash-stat__value">{stats.yes}</strong>
            <span className="dash-stat__note">{stats.seats} o&apos;rindiq</span>
          </div>
          <div className="dash-stat">
            <span className="dash-stat__label">Kirganlar</span>
            <strong className="dash-stat__value">{stats.checkedIn}</strong>
            <span className="dash-stat__note">
              {stats.guests > 0
                ? `${Math.round((stats.checkedIn / stats.guests) * 100)}% · ${stats.arrivedSeats} o'rin`
                : 'Check-in boshlanmagan'}
            </span>
          </div>
          <div className="dash-stat">
            <span className="dash-stat__label">Kela olmaydi</span>
            <strong className="dash-stat__value">{stats.no}</strong>
            <span className="dash-stat__note">{stats.maybe} noaniq</span>
          </div>
          <div className="dash-stat">
            <span className="dash-stat__label">Ko&apos;rishlar</span>
            <strong className="dash-stat__value">{stats.views}</strong>
            <span className="dash-stat__note">{stats.uniqueVisitors} unikal tashrif</span>
          </div>
        </div>

        <ViewsPanel views={invitation.views} guestNames={guestNames} rsvps={invitation.rsvps} />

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
              {formError ? <p className="field__error">{formError}</p> : null}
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
                                onClick={() =>
                                  copy(
                                    guestInvitationUrl(invitation.slug, guest.token),
                                    guest.id,
                                  )
                                }
                              >
                                <Icon name="copy" size={13} />
                                {copied === guest.id ? 'Nusxalandi' : 'Nusxa'}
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
                  <p className={`checkin-msg checkin-msg--${codeMessage.tone}`} role="status">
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
                  readOnly
                  value={publicInvitationUrl(invitation.slug)}
                  onFocus={(event) => event.currentTarget.select()}
                />
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  style={{ marginTop: 10 }}
                  onClick={() => copy(publicInvitationUrl(invitation.slug), 'public')}
                >
                  <Icon name="copy" size={13} />
                  {copied === 'public' ? 'Nusxalandi' : 'Nusxalash'}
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
                onClick={() => {
                  void copy(guestInvitationUrl(invitation.slug, qrGuest.token), 'qr-guest');
                }}
              >
                <Icon name="copy" size={14} />
                {copied === 'qr-guest' ? 'Nusxalandi' : 'Havolani nusxalash'}
              </button>
              {qr ? (
                <button
                  type="button"
                  className="btn"
                  onClick={() => downloadDataUrl(qr, `${invitation.slug}-${qrGuest.name}.png`)}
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
            ) : (
              <div className="qr-panel__loading">
                <span className="spinner" /> QR tayyorlanmoqda…
              </div>
            )}
            <p className="small">
              Bu havola faqat {qrGuest.name} uchun. Ochilganda tashrif shu mehmonga bog&apos;lanadi va
              RSVP formasi uning nomi bilan to&apos;ldiriladi.
            </p>
            <code className="qr-panel__url">{guestInvitationUrl(invitation.slug, qrGuest.token)}</code>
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
