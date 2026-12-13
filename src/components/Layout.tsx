import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Icon } from './Icon';
import { useStudio } from '../state/StudioContext';

const NAV_ITEMS: { to: string; label: string; anchor?: boolean }[] = [
  { to: '/shablonlar', label: 'Shablonlar' },
  { to: '/#kategoriyalar', label: 'Kategoriyalar', anchor: true },
  { to: '/#qanday', label: 'Qanday ishlaydi', anchor: true },
  { to: '/boshqaruv', label: 'Loyihalarim' },
];

function Nav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const { account } = useStudio();

  useEffect(() => setOpen(false), [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className={`nav${scrolled ? ' is-scrolled' : ''}`}>
      <div className="nav__inner page">
        <Link to="/" className="brand" aria-label="Taklifnoma Studio — bosh sahifa">
          <span className="brand__mark">TS</span>
          <span className="brand__name">
            Taklifnoma<em>Studio</em>
          </span>
        </Link>

        <nav className="nav__links" aria-label="Asosiy navigatsiya">
          {NAV_ITEMS.map((item) =>
            item.anchor ? (
              <a key={item.to} href={item.to} className="nav__link">
                {item.label}
              </a>
            ) : (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `nav__link${isActive ? ' is-active' : ''}`}
              >
                {item.label}
              </NavLink>
            ),
          )}
        </nav>

        <div className="nav__actions">
          <Link
            to="/kirish"
            className="icon-btn nav__settings"
            aria-label={account ? `Hisob: ${account.email}` : 'Hisobga kirish'}
            title={account ? account.email : 'Hisobga kirish'}
          >
            <Icon name="users" size={17} />
          </Link>
          <Link to="/sozlamalar" className="icon-btn nav__settings" aria-label="Sozlamalar">
            <Icon name="settings" size={17} />
          </Link>
          <Link to="/shablonlar" className="btn btn--sm nav__cta">
            Taklifnoma yaratish
          </Link>
          <button
            type="button"
            className="icon-btn nav__burger"
            aria-label="Menyu"
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
          >
            <Icon name={open ? 'close' : 'list'} size={19} />
          </button>
        </div>
      </div>

      {open ? (
        <div className="nav__mobile">
          <div className="page nav__mobile-inner">
            {NAV_ITEMS.map((item) =>
              item.anchor ? (
                <a key={item.to} href={item.to} className="nav__mobile-link">
                  {item.label}
                  <Icon name="chevron-right" size={16} />
                </a>
              ) : (
                <Link key={item.to} to={item.to} className="nav__mobile-link">
                  {item.label}
                  <Icon name="chevron-right" size={16} />
                </Link>
              ),
            )}
            <Link to="/sozlamalar" className="nav__mobile-link">
              Sozlamalar
              <Icon name="chevron-right" size={16} />
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  );
}

function StorageNotice() {
  const { storageError, dismissStorageError } = useStudio();
  if (!storageError) return null;
  return (
    <div className="notice" role="alert">
      <Icon name="alert" size={16} />
      <span>{storageError.message}</span>
      <button type="button" className="notice__close" onClick={dismissStorageError} aria-label="Yopish">
        <Icon name="close" size={15} />
      </button>
    </div>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div className="page footer__inner">
        <div className="footer__brand">
          <span className="brand__mark brand__mark--invert">TS</span>
          <p className="footer__word">
            Taklifnoma
            <em>Studio</em>
          </p>
          <p className="footer__text">
            O&apos;zbekistondagi tantanalar uchun nafis raqamli taklifnomalar: shablon, vizual
            muharrir, 3D ochilish va mehmonlar bilan ishlash.
          </p>
        </div>

        <div className="footer__col">
          <span className="footer__label">Mahsulot</span>
          <Link to="/shablonlar">Shablonlar</Link>
          <Link to="/boshqaruv">Loyihalarim</Link>
          <Link to="/sozlamalar">Sozlamalar</Link>
        </div>
        <div className="footer__col">
          <span className="footer__label">Platforma</span>
          <Link to="/admin">Boshqaruv paneli</Link>
          <Link to="/shablonlar">3D namunalar</Link>
          <Link to="/sozlamalar">Hujjatlar va sozlash</Link>
        </div>
        <div className="footer__col">
          <span className="footer__label">Aloqa</span>
          <span className="footer__muted">Toshkent, O&apos;zbekiston</span>
          <span className="footer__muted">hello@taklifnoma.studio</span>
        </div>
      </div>
      <div className="page footer__base">
        <span>© {new Date().getFullYear()} Taklifnoma Studio</span>
        <span>Raqamli taklifnomalar studiyasi</span>
      </div>
    </footer>
  );
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

/** Hairline reading progress; updates a transform directly, never React state. */
function ScrollProgress() {
  const barRef = useRef<HTMLSpanElement | null>(null);
  const { pathname } = useLocation();

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    let frame: number | null = null;

    const paint = () => {
      frame = null;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      bar.style.transform = `scaleX(${ratio})`;
    };
    const onScroll = () => {
      if (frame === null) frame = window.requestAnimationFrame(paint);
    };

    paint();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame !== null) window.cancelAnimationFrame(frame);
    };
  }, [pathname]);

  return (
    <div className="scroll-progress" aria-hidden="true">
      <span ref={barRef} />
    </div>
  );
}

export function SiteLayout() {
  return (
    <div className="app">
      <ScrollToTop />
      <ScrollProgress />
      <Nav />
      <StorageNotice />
      <main className="app__main">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
