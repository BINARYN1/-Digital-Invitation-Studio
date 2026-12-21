import { Suspense, lazy, useEffect, useRef, type ReactNode } from 'react';
import { Route, Routes, useLocation, useNavigationType } from 'react-router-dom';
import { SiteLayout } from './components/Layout';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HomePage } from './pages/Home';
import { NotFoundPage } from './pages/NotFound';
import { trackProductEvent } from './lib/product-analytics';

const TemplatesPage = lazy(() =>
  import('./pages/Templates').then((module) => ({ default: module.TemplatesPage })),
);
const DashboardPage = lazy(() =>
  import('./pages/Dashboard').then((module) => ({ default: module.DashboardPage })),
);
const PrivacyPage = lazy(() =>
  import('./pages/Legal').then((module) => ({ default: module.PrivacyPage })),
);
const TermsPage = lazy(() =>
  import('./pages/Legal').then((module) => ({ default: module.TermsPage })),
);

// The editor, public invitation and admin panel pull in heavy code (3D scenes,
// QR, music synthesis), so they load on demand.
const EditorPage = lazy(() =>
  import('./pages/Editor').then((module) => ({ default: module.EditorPage })),
);
const TemplateDetailPage = lazy(() =>
  import('./pages/TemplateDetail').then((module) => ({ default: module.TemplateDetailPage })),
);
const PublicInvitationPage = lazy(() =>
  import('./pages/InvitationPublic').then((module) => ({ default: module.PublicInvitationPage })),
);
const GuestsPage = lazy(() =>
  import('./pages/Guests').then((module) => ({ default: module.GuestsPage })),
);
const AdminPage = lazy(() =>
  import('./pages/Admin').then((module) => ({ default: module.AdminPage })),
);
const SettingsPage = lazy(() =>
  import('./pages/Settings').then((module) => ({ default: module.SettingsPage })),
);
const MusicReviewPage = lazy(() =>
  import('./pages/MusicReview').then((module) => ({ default: module.MusicReviewPage })),
);

const LoginPage = lazy(() =>
  import('./pages/Login').then((module) => ({ default: module.LoginPage })),
);

function RouteFallback({ full = false }: { full?: boolean }) {
  return (
    <div
      className={`route-fallback${full ? ' route-fallback--full' : ''}`}
      role="status"
      aria-live="polite"
    >
      <span className="monogram-lg" aria-hidden="true">
        TS
      </span>
      <span className="spinner" />
      <span>Yuklanmoqda…</span>
    </div>
  );
}

function LazyRoute({
  children,
  full = false,
}: {
  children: ReactNode;
  full?: boolean;
}) {
  return <Suspense fallback={<RouteFallback full={full} />}>{children}</Suspense>;
}

/** Route-level boundary for screens outside the site layout (editor, public). */
function ScreenBoundary({ children, context }: { children: ReactNode; context: string }) {
  const location = useLocation();
  return (
    <ErrorBoundary
      variant="full"
      context={context}
      resetKeys={[location.pathname, location.search]}
    >
      {children}
    </ErrorBoundary>
  );
}

/**
 * Keeps scroll position per history entry, handles `/#hash` deep links and
 * gives every route change a clear top position. Query-string changes (for
 * example catalogue filters or admin tabs) do not scroll the page.
 */
function RouteScrollManager() {
  const location = useLocation();
  const navigationType = useNavigationType();
  const { pathname, hash, key } = location;
  const previousPath = useRef(pathname);
  const previousHash = useRef(hash);
  const firstRender = useRef(true);

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
  }, []);

  // Save scroll position for the current history entry (also on leave).
  useEffect(() => {
    const storageKey = `taklifnoma.scroll:${key}`;
    let frame = 0;
    const save = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        try {
          window.sessionStorage.setItem(storageKey, String(window.scrollY));
        } catch {
          /* session storage can be blocked in private mode */
        }
      });
    };
    window.addEventListener('scroll', save, { passive: true });
    return () => {
      window.removeEventListener('scroll', save);
      if (frame) window.cancelAnimationFrame(frame);
      try {
        window.sessionStorage.setItem(storageKey, String(window.scrollY));
      } catch {
        /* ignore */
      }
    };
  }, [key]);

  useEffect(() => {
    const pathChanged = previousPath.current !== pathname;
    const hashChanged = previousHash.current !== hash;
    previousPath.current = pathname;
    previousHash.current = hash;

    if (hash) {
      // Wait a few frames for lazy pages (for example Settings) to mount.
      let attempts = 0;
      let frame = 0;
      const id = decodeURIComponent(hash.slice(1));
      const tryScroll = () => {
        const target = document.getElementById(id);
        if (target) {
          target.scrollIntoView({ block: 'start', behavior: 'auto' });
          return;
        }
        if (attempts < 40) {
          attempts += 1;
          frame = window.requestAnimationFrame(tryScroll);
        }
      };
      frame = window.requestAnimationFrame(tryScroll);
      return () => window.cancelAnimationFrame(frame);
    }

    if (firstRender.current) {
      firstRender.current = false;
      if (navigationType === 'POP') {
        let saved: string | null = null;
        try {
          saved = window.sessionStorage.getItem(`taklifnoma.scroll:${key}`);
        } catch {
          saved = null;
        }
        if (saved !== null) {
          const y = Number(saved);
          window.scrollTo(0, Number.isFinite(y) ? y : 0);
          return;
        }
      }
      window.scrollTo(0, 0);
      return;
    }

    // Same pathname with only a filter/query change: keep the user in place.
    if (!pathChanged && !hashChanged) return;

    if (navigationType === 'POP' && pathChanged) {
      let saved: string | null = null;
      try {
        saved = window.sessionStorage.getItem(`taklifnoma.scroll:${key}`);
      } catch {
        saved = null;
      }
      if (saved !== null) {
        const y = Number(saved);
        window.scrollTo(0, Number.isFinite(y) ? y : 0);
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash, key, navigationType]);

  return null;
}

/**
 * Records funnel entry points for the public journey. Only fixed event names
 * are sent — no page path, slug, name or guest token (see product-analytics).
 */
function RouteAnalytics() {
  const { pathname } = useLocation();
  const last = useRef('');
  useEffect(() => {
    if (pathname === last.current) return;
    last.current = pathname;
    if (pathname === '/') {
      trackProductEvent('home_visit');
    } else if (pathname === '/shablonlar' || pathname.startsWith('/kategoriya/')) {
      trackProductEvent('catalog_visit', { route: 'catalog' });
    } else if (pathname.startsWith('/shablon/')) {
      trackProductEvent('template_view', { route: 'template' });
    } else if (pathname.startsWith('/editor/')) {
      trackProductEvent('editor_opened', { route: 'editor' });
    } else if (pathname.startsWith('/i/')) {
      trackProductEvent('invitation_view', { route: 'invitation' });
    }
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <>
      <RouteScrollManager />
      <RouteAnalytics />
      <Routes>
        <Route element={<SiteLayout />}>
          <Route index element={<HomePage />} />
          <Route
            path="/shablonlar"
            element={
              <LazyRoute>
                <TemplatesPage />
              </LazyRoute>
            }
          />
          <Route
            path="/kategoriya/:id"
            element={
              <LazyRoute>
                <TemplatesPage />
              </LazyRoute>
            }
          />
          <Route
            path="/shablon/:id"
            element={
              <LazyRoute>
                <TemplateDetailPage />
              </LazyRoute>
            }
          />
          <Route
            path="/boshqaruv"
            element={
              <LazyRoute>
                <DashboardPage />
              </LazyRoute>
            }
          />
          <Route
            path="/maxfiylik"
            element={
              <LazyRoute>
                <PrivacyPage />
              </LazyRoute>
            }
          />
          <Route
            path="/shartlar"
            element={
              <LazyRoute>
                <TermsPage />
              </LazyRoute>
            }
          />
          <Route
            path="/boshqaruv/mehmonlar/:id"
            element={
              <LazyRoute>
                <GuestsPage />
              </LazyRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <LazyRoute>
                <AdminPage />
              </LazyRoute>
            }
          />
          <Route
            path="/sozlamalar"
            element={
              <LazyRoute>
                <SettingsPage />
              </LazyRoute>
            }
          />
          <Route
            path="/musiqa"
            element={
              <LazyRoute>
                <MusicReviewPage />
              </LazyRoute>
            }
          />
          <Route
            path="/kirish"
            element={
              <LazyRoute>
                <LoginPage />
              </LazyRoute>
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
        <Route
          path="/editor/:id"
          element={
            <ScreenBoundary context="editor">
              <LazyRoute full>
                <EditorPage />
              </LazyRoute>
            </ScreenBoundary>
          }
        />
        <Route
          path="/i/:slug"
          element={
            <ScreenBoundary context="public-invitation">
              <LazyRoute full>
                <PublicInvitationPage />
              </LazyRoute>
            </ScreenBoundary>
          }
        />
        <Route
          path="/i/:slug/g/:token"
          element={
            <ScreenBoundary context="public-invitation">
              <LazyRoute full>
                <PublicInvitationPage />
              </LazyRoute>
            </ScreenBoundary>
          }
        />
      </Routes>
    </>
  );
}
