import { useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useStudio } from '../state/StudioContext';
import { Seo } from '../components/Seo';
import { Icon } from '../components/Icon';
import { fill, useLanguage } from '../lib/i18n';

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
  const { tr } = useLanguage();

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const requestedNext = searchParams.get('next') ?? '';
  // Only in-app paths are allowed; `//host` or full URLs could redirect away.
  const nextPath = requestedNext.startsWith('/') && !requestedNext.startsWith('//') ? requestedNext : '';
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setOk(null);
    if (!email.trim() || password.length < 6) {
      setError(tr('loginEmailPasswordError'));
      if (!email.trim()) emailRef.current?.focus();
      else passwordRef.current?.focus();
      return;
    }
    setBusy(true);
    const message =
      mode === 'signin'
        ? await signIn(email.trim(), password)
        : await signUp(email.trim(), password, fullName.trim());
    setBusy(false);
    if (message) setError(message);
    else if (mode === 'signin') {
      setOk(tr('loginSuccess'));
      if (nextPath) navigate(nextPath, { replace: true });
    }
  };

  const pushAll = async () => {
    setError(null);
    const drafts = invitations.filter((invitation) => !invitation.remoteId);
    if (drafts.length === 0) {
      setOk(tr('loginAllCloud'));
      return;
    }
    for (const invitation of drafts) {
      const message = await pushToCloud(invitation.id);
      if (message) {
        setError(message);
        return;
      }
    }
    setOk(fill(tr('loginPushed'), { count: drafts.length }));
  };

  const pull = async () => {
    setError(null);
    const message = await pullFromCloud();
    if (message) setError(message);
    else setOk(tr('loginPulled'));
  };

  return (
    <>
      <Seo title={tr('loginSeo')} noindex />
      <header className="page page-head">
        <span className="eyebrow">{tr('loginEyebrow')}</span>
        <h1 className="display display--lg">{tr('loginTitle')}</h1>
        <p className="lede">{tr('loginLede')}</p>
      </header>

      <div className="page" style={{ paddingBottom: 80 }}>
        {nextPath ? (
          <div className="inline-notice" role="status">
            <Icon name="lock" size={15} />
            <span>{fill(tr('loginNext'), { path: nextPath })}</span>
          </div>
        ) : null}

        {!cloudReady ? (
          <div className="inline-notice" role="alert">
            <Icon name="alert" size={15} />
            <span>
              {fill(tr('loginSupabaseMissing'), {
                env: '.env',
                url: 'VITE_SUPABASE_URL',
                key: 'VITE_SUPABASE_ANON_KEY',
              })}
            </span>
          </div>
        ) : null}

        {error ? (
          <div className="inline-notice" id="login-error" role="alert">
            <Icon name="alert" size={15} />
            <span>{error}</span>
          </div>
        ) : null}
        {ok ? (
          <div className="inline-notice" role="status" aria-live="polite">
            <Icon name="check" size={15} />
            <span>{ok}</span>
          </div>
        ) : null}
        {cloudNote ? (
          <div className="inline-notice" role="status">
            <Icon name="upload" size={15} />
            <span>{cloudNote}</span>
            <button type="button" className="icon-btn" aria-label={tr('commonClose')} onClick={clearCloudNote}>
              <Icon name="close" size={14} />
            </button>
          </div>
        ) : null}

        {account ? (
          <section className="panel" style={{ marginTop: 20, padding: 24 }}>
            <h2 className="panel__title">{tr('loginSignedIn')}</h2>
            <p className="small" style={{ marginTop: 8 }}>
              {account.email}
            </p>
            <div className="head-actions" style={{ marginTop: 18, flexWrap: 'wrap' }}>
              <button type="button" className="btn btn--sm" onClick={pushAll} disabled={cloudBusy}>
                <Icon name="upload" size={14} />
                {cloudBusy ? tr('loginUploading') : tr('loginUploadAll')}
              </button>
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={pull}
                disabled={cloudBusy}
              >
                <Icon name="download" size={14} />
                {tr('loginPull')}
              </button>
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={() => void signOut()}
              >
                {tr('loginSignOut')}
              </button>
            </div>
            <p className="field__hint" style={{ marginTop: 14 }}>
              {tr('loginAfterUploadHint')}
            </p>
            <Link to="/boshqaruv" className="back-link" style={{ marginTop: 18, display: 'inline-flex' }}>
              <Icon name="arrow-left" size={14} />
              {tr('navProjects')}
            </Link>
          </section>
        ) : (
          <section className="panel" style={{ marginTop: 20, padding: 24, maxWidth: 520 }}>
            <div className="seg" style={{ marginBottom: 20 }}>
              <button
                type="button"
                className={`seg__item${mode === 'signin' ? ' is-active' : ''}`}
                aria-pressed={mode === 'signin'}
                onClick={() => setMode('signin')}
              >
                {tr('loginSignIn')}
              </button>
              <button
                type="button"
                className={`seg__item${mode === 'signup' ? ' is-active' : ''}`}
                aria-pressed={mode === 'signup'}
                onClick={() => setMode('signup')}
              >
                {tr('loginSignUp')}
              </button>
            </div>

            <form onSubmit={submit} style={{ display: 'grid', gap: 16 }}>
              {mode === 'signup' ? (
                <div className="field">
                  <label className="field__label" htmlFor="account-name">
                    {tr('loginName')}
                  </label>
                  <input
                    id="account-name"
                    className="input"
                    value={fullName}
                    onChange={(event) => setFullName(event.target.value)}
                    autoComplete="name"
                    placeholder={tr('loginNamePlaceholder')}
                    aria-describedby={error ? 'login-error' : undefined}
                  />
                </div>
              ) : null}

              <div className="field">
                <label className="field__label" htmlFor="account-email">
                  {tr('commonEmail')}
                </label>
                <input
                  ref={emailRef}
                  id="account-email"
                  className="input"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  autoComplete="email"
                  placeholder="siz@example.com"
                  aria-invalid={error ? true : undefined}
                  aria-describedby={error ? 'login-error' : undefined}
                />
              </div>

              <div className="field">
                <label className="field__label" htmlFor="account-password">
                  {tr('commonPassword')}
                </label>
                <input
                  ref={passwordRef}
                  id="account-password"
                  className="input"
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                  placeholder={tr('loginPasswordPlaceholder')}
                  aria-invalid={error ? true : undefined}
                  aria-describedby={error ? 'login-error' : undefined}
                />
              </div>

              <button
                type="submit"
                className="btn"
                disabled={busy || !cloudReady}
                aria-busy={busy}
              >
                <Icon name="users" size={15} />
                {busy ? tr('loginChecking') : mode === 'signin' ? tr('loginSignIn') : tr('loginCreate')}
              </button>
            </form>

            <p className="field__hint" style={{ marginTop: 16 }}>
              {tr('loginHint')}
            </p>
          </section>
        )}
      </div>
    </>
  );
}
