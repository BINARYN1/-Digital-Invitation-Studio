import { Suspense, lazy } from 'react';
import { Route, Routes } from 'react-router-dom';
import { SiteLayout } from './components/Layout';
import { HomePage } from './pages/Home';
import { TemplatesPage } from './pages/Templates';
import { DashboardPage } from './pages/Dashboard';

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
const NotFoundPage = lazy(() =>
  import('./pages/NotFound').then((module) => ({ default: module.NotFoundPage })),
);

function RouteFallback() {
  return (
    <div className="route-fallback" role="status" aria-live="polite">
      <span className="spinner" />
      <span>Yuklanmoqda…</span>
    </div>
  );
}

export default function App() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route element={<SiteLayout />}>
          <Route index element={<HomePage />} />
          <Route path="/shablonlar" element={<TemplatesPage />} />
          <Route path="/kategoriya/:id" element={<TemplatesPage />} />
          <Route path="/shablon/:id" element={<TemplateDetailPage />} />
          <Route path="/boshqaruv" element={<DashboardPage />} />
          <Route path="/boshqaruv/mehmonlar/:id" element={<GuestsPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/sozlamalar" element={<SettingsPage />} />
          <Route path="/musiqa" element={<MusicReviewPage />} />
          <Route path="/kirish" element={<LoginPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
        <Route path="/editor/:id" element={<EditorPage />} />
        <Route path="/i/:slug" element={<PublicInvitationPage />} />
        <Route path="/i/:slug/g/:token" element={<PublicInvitationPage />} />
      </Routes>
    </Suspense>
  );
}
