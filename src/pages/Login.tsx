import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useStudio } from '../state/StudioContext';
import { Seo } from '../components/Seo';
import { Icon } from '../components/Icon';

/**
 * Hosted account screen. Local-first still works without signing in; an account
 * only adds what a browser cannot do alone: opening a published invitation on
 * another device, collecting RSVP and views on a server, and storing photos.
 */
export function LoginPage() {
  const {
    account,
    cloudReady,
    cloudBusy,
    cloudNote,
    signIn,
    signUp,
    signOut,
    pushToCloud,
    pullFromCloud,
    invitations,
    clearCloudNote,
  } = useStudio();

  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setOk(null);
    if (!email.trim() || password.length < 6) {
      setError('Email va kamida 6 belgili parol kiriting.');
      return;
    }
    setBusy(true);
    const message =
      mode === 'signin'
        ? await signIn(email.trim(), password)
        : await signUp(email.trim(), password, fullName.trim());
    setBusy(false);
    if (message) setError(message);
    else if (mode === 'signin') setOk('Kirdingiz.');
  };

  const pushAll = async () => {
    setError(null);
    const drafts = invitations.filter((invitation) => !invitation.remoteId);
    if (drafts.length === 0) {
      setOk('Barcha loyihalar allaqachon bulutda.');
      return;
    }
    for (const invitation of drafts) {
      const message = await pushToCloud(invitation.id);
      if (message) {
        setError(message);
        return;
      }
    }
    setOk(`${drafts.length} ta loyiha bulutga yuklandi.`);
  };

  const pull = async () => {
    setError(null);
    const message = await pullFromCloud();
    if (message) setError(message);
    else setOk('Bulutdagi loyihalar olindi.');
  };

  return (
    <>
      <Seo title="Hisob — Taklifnoma Studio" />
      <header className="page page-head">
        <span className="eyebrow">Hisob</span>
        <h1 className="display display--lg">Bulut hisobi</h1>
        <p className="lede">
          Hisob ochsangiz, nashr etilgan taklifnoma boshqa qurilmada ham ochiladi, RSVP va
          tashriflar serverda yig‘iladi, suratlar bulutda saqlanadi.
        </p>
      </header>

      <div className="page" style={{ paddingBottom: 80 }}>
        {!cloudReady ? (
          <div className="inline-notice" role="alert">
            <Icon name="alert" size={15} />
            <span>
              Supabase sozlanmagan. <code>.env</code> fayliga <code>VITE_SUPABASE_URL</code> va{' '}
              <code>VITE_SUPABASE_ANON_KEY</code> ni kiriting, so‘ng serverni qayta ishga
              tushiring.
            </span>
          </div>
        ) : null}

        {error ? (
          <div className="inline-notice" role="alert">
            <Icon name="alert" size={15} />
            <span>{error}</span>
          </div>
        ) : null}
        {ok ? (
          <div className="inline-notice" role="status">
            <Icon name="check" size={15} />
            <span>{ok}</span>
          </div>
        ) : null}
        {cloudNote ? (
          <div className="inline-notice" role="status">
            <Icon name="upload" size={15} />
            <span>{cloudNote}</span>
            <button type="button" className="icon-btn" aria-label="Yopish" onClick={clearCloudNote}>
              <Icon name="close" size={14} />
            </button>
          </div>
        ) : null}

        {account ? (
          <section className="panel" style={{ marginTop: 20, padding: 24 }}>
            <h2 className="panel__title">Kirgan hisob</h2>
            <p className="small" style={{ marginTop: 8 }}>
              {account.email}
            </p>
            <div className="head-actions" style={{ marginTop: 18, flexWrap: 'wrap' }}>
              <button type="button" className="btn btn--sm" onClick={pushAll} disabled={cloudBusy}>
                <Icon name="upload" size={14} />
                {cloudBusy ? 'Yuklanmoqda…' : 'Loyihalarni bulutga yuklash'}
              </button>
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={pull}
                disabled={cloudBusy}
              >
                <Icon name="download" size={14} />
                Bulutdan olish
              </button>
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={() => void signOut()}
              >
                Chiqish
              </button>
            </div>
            <p className="field__hint" style={{ marginTop: 14 }}>
              Bulutga yuklangandan keyin loyihani tahrirlaganingizda qayta yuklang yoki muharrirda
              «Nashr etish» tugmasini bosing.
            </p>
            <Link to="/boshqaruv" className="back-link" style={{ marginTop: 18, display: 'inline-flex' }}>
              <Icon name="arrow-left" size={14} />
              Loyihalarim
            </Link>
          </section>
        ) : (
          <section className="panel" style={{ marginTop: 20, padding: 24, maxWidth: 520 }}>
            <div className="seg" style={{ marginBottom: 20 }}>
              <button
                type="button"
                className={`seg__item${mode === 'signin' ? ' is-active' : ''}`}
                onClick={() => setMode('signin')}
              >
                Kirish
              </button>
              <button
                type="button"
                className={`seg__item${mode === 'signup' ? ' is-active' : ''}`}
                onClick={() => setMode('signup')}
              >
                Ro‘yxatdan o‘tish
              </button>
            </div>

            <form onSubmit={submit} style={{ display: 'grid', gap: 16 }}>
              {mode === 'signup' ? (
                <div className="field">
                  <label className="field__label" htmlFor="account-name">
                    Ism
                  </label>
                  <input
                    id="account-name"
                    className="input"
                    value={fullName}
                    onChange={(event) => setFullName(event.target.value)}
                    autoComplete="name"
                    placeholder="Ism familiya"
                  />
                </div>
              ) : null}

              <div className="field">
                <label className="field__label" htmlFor="account-email">
                  Email
                </label>
                <input
                  id="account-email"
                  className="input"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  autoComplete="email"
                  placeholder="siz@example.com"
                />
              </div>

              <div className="field">
                <label className="field__label" htmlFor="account-password">
                  Parol
                </label>
                <input
                  id="account-password"
                  className="input"
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                  placeholder="Kamida 6 belgi"
                />
              </div>

              <button
                type="submit"
                className="btn"
                disabled={busy || !cloudReady}
              >
                <Icon name="users" size={15} />
                {busy ? 'Tekshirilmoqda…' : mode === 'signin' ? 'Kirish' : 'Hisob ochish'}
              </button>
            </form>

            <p className="field__hint" style={{ marginTop: 16 }}>
              Parol Supabase Auth’da saqlanadi; ilova uni hech qayerda ko‘rsatmaydi. Email
              tasdiqlash yoqilgan bo‘lsa, tasdiqlash havolasi keladi.
            </p>
          </section>
        )}
      </div>
    </>
  );
}
