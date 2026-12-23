import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Icon } from './Icon';
import { ErrorBoundary } from './ErrorBoundary';
import { useStudio } from '../state/StudioContext';
import { LANGUAGES, useLanguage, type Language } from '../lib/i18n';

function useNavItems() {
  const { tr } = useLanguage();
  return [
    { to: '/shablonlar', label: tr('navTemplates') },
    { to: '/#kategoriyalar', label: tr('navCategories'), anchor: true },
    { to: '/#qanday', label: tr('navHow'), anchor: true },
    { to: '/boshqaruv', label: tr('navProjects') },
  ];
}

function LanguageSelect({ className = '' }: { className?: string }) {
  const { language, setLanguage, tr } = useLanguage();
  return (
    <label className={`nav__lang${className ? ` ${className}` : ''}`}>
      <span className="visually-hidden">{tr('langLabel')}</span>
      <select
        className="select"
        value={language}
        onChange={(event) => setLanguage(event.target.value as Language)}
        aria-label={tr('langLabel')}
        title={tr('langLabel')}
      >
        {LANGUAGES.map((item) => (
          <option key={item.code} value={item.code}>
            {item.short}
          </option>
        ))}
      </select>
    </label>
  );
}

function Nav() {
  const [open, setOpen] = useState(false);
  const burgerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const { account } = useStudio();
  const { tr } = useLanguage();
  const navItems = useNavItems();

  // Close after every navigation, including hash links on the same page.
  useEffect(
    () => setOpen(false),
    [location.pathname, location.search, location.hash, location.key],
  );

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Escape closes the menu; Tab stays inside it; resizing to desktop closes it.
  useEffect(() => {
    if (!open) return;
    const focusables = () => {
      const nodes = menuRef.current?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), select:not([disabled]), input:not([disabled])',
      );
      return nodes ? Array.from(nodes) : [];
    };
    focusables()[0]?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        burgerRef.current?.focus();
        return;
      }
      if (event.key !== 'Tab') return;
      const items = focusables();
      const burger = burgerRef.current;
      const order = burger ? [burger, ...items] : items;
      if (order.length === 0) return;
      const first = order[0];
      const last = order[order.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || !order.includes(active as HTMLElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };
    const onResize = () => {
      if (window.innerWidth > 1120) setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  const closeMenu = () => setOpen(false);

  return (
    <header className={`nav${scrolled ? ' is-scrolled' : ''}`}>
      <div className="nav__inner page">
        <Link to="/" className="brand" aria-label={tr('navBrandHome')}>
          <span className="brand__mark">TS</span>
          <span className="brand__name">
            Taklifnoma<em>Studio</em>
          </span>
        </Link>

        <nav className="nav__links" aria-label={tr('navMain')}>
          {navItems.map((item) =>
            'anchor' in item && item.anchor ? (
              <Link key={item.to} to={item.to} className="nav__link">
                {item.label}
              </Link>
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
          <LanguageSelect />
          <Link
            to="/kirish"
            className="icon-btn nav__settings"
            aria-label={account ? `${tr('navAccount')}: ${account.email}` : tr('navSignIn')}
            title={account ? account.email : tr('navSignIn')}
          >
            <Icon name="users" size={17} />
          </Link>
          <Link
            to="/sozlamalar"
            className="icon-btn nav__settings"
            aria-label={tr('navSettings')}
            title={tr('navSettings')}
          >
            <Icon name="settings" size={17} />
          </Link>
          <Link to="/shablonlar" className="btn btn--sm nav__cta">
            {tr('navCreate')}
          </Link>
          <button
            ref={burgerRef}
            type="button"
            className="icon-btn nav__burger"
            aria-label={open ? tr('navCloseMenu') : tr('navMenu')}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((value) => !value)}
          >
            <Icon name={open ? 'close' : 'list'} size={19} />
          </button>
        </div>
      </div>

      {open ? (
        <>
          <button
            type="button"
            className="nav__scrim"
            tabIndex={-1}
            aria-hidden="true"
            onClick={closeMenu}
          />
          <div
            id="mobile-menu"
            ref={menuRef}
            className="nav__mobile"
            role="dialog"
            aria-modal="true"
            aria-label={tr('navMobile')}
          >
            <nav className="page nav__mobile-inner" aria-label={tr('navMobile')}>
              <Link to="/" className="nav__mobile-link" onClick={closeMenu}>
                {tr('navHome')}
                <Icon name="chevron-right" size={16} />
              </Link>
              {navItems.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="nav__mobile-link"
                  onClick={closeMenu}
                >
                  {item.label}
                  <Icon name="chevron-right" size={16} />
                </Link>
              ))}
              <Link to="/sozlamalar" className="nav__mobile-link" onClick={closeMenu}>
                {tr('navSettings')}
                <Icon name="chevron-right" size={16} />
              </Link>
              <Link to="/kirish" className="nav__mobile-link" onClick={closeMenu}>
                {account ? `${tr('navAccount')} · ${account.email}` : tr('navSignIn')}
                <Icon name="chevron-right" size={16} />
              </Link>
              <Link
                to="/shablonlar"
                className="btn btn--sm nav__mobile-cta"
                onClick={closeMenu}
              >
                {tr('navCreate')}
              </Link>
              <LanguageSelect />
            </nav>
          </div>
        </>
      ) : null}
    </header>
  );
}

function Footer() {
  const { tr } = useLanguage();
  return (
    <footer className="footer">
      <div className="page footer__inner">
        <div className="footer__brand">
          <span className="brand__mark brand__mark--invert">TS</span>
          <p className="footer__word">
            Taklifnoma
            <em>Studio</em>
          </p>
          <p className="footer__text">{tr('footerText')}</p>
        </div>

        <div className="footer__col">
          <span className="footer__label">{tr('footerProduct')}</span>
          <Link to="/shablonlar">{tr('navTemplates')}</Link>
          <Link to="/boshqaruv">{tr('navProjects')}</Link>
          <Link to="/sozlamalar">{tr('navSettings')}</Link>
        </div>
        <div className="footer__col">
          <span className="footer__label">{tr('footerPlatform')}</span>
          <Link to="/admin">{tr('footerAdmin')}</Link>
          <Link to="/shablonlar?3d=1">{tr('footer3d')}</Link>
          <Link to="/sozlamalar">{tr('footerSettingsExport')}</Link>
        </div>
        <div className="footer__col">
          <span className="footer__label">{tr('footerContact')}</span>
          <span className="footer__muted">{tr('footerLocation')}</span>
          <a className="footer__muted" href="mailto:hello@taklifnoma.studio">hello@taklifnoma.studio</a>
          <Link to="/maxfiylik">{tr('footerPrivacy')}</Link>
          <Link to="/shartlar">{tr('footerTerms')}</Link>
        </div>
      </div>
      <div className="page footer__base">
        <span>© {new Date().getFullYear()} Taklifnoma Studio</span>
        <span>{tr('footerBase')}</span>
      </div>
    </footer>
  );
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
  const { pathname } = useLocation();
  const { language } = useLanguage();
  const mainRef = useRef<HTMLElement>(null);
  const firstRoute = useRef(true);
  useEffect(() => {
    if (firstRoute.current) {
      firstRoute.current = false;
      return;
    }
    mainRef.current?.focus({ preventScroll: true });
  }, [pathname]);
  const skipLabel =
    language === 'ru'
      ? 'Перейти к основному содержанию'
      : language === 'en'
        ? 'Skip to main content'
        : 'Asosiy mazmunga o‘tish';
  return (
    <div className="app">
      <a className="skip-link" href="#main-content">
        {skipLabel}
      </a>
      <ScrollProgress />
      <Nav />
      <main id="main-content" ref={mainRef} className="app__main" tabIndex={-1}>
        <div className="route-view" key={pathname}>
          {/* If one page crashes, the header, navigation and footer stay usable. */}
          <ErrorBoundary variant="page" context={`route:${pathname}`} resetKeys={[pathname]}>
            <Outlet />
          </ErrorBoundary>
        </div>
      </main>
      <Footer />
    </div>
  );
}
