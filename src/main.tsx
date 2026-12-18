import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { StudioProvider } from './state/StudioContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { SystemNotices } from './components/SystemNotices';
import { PwaNotices } from './components/PwaNotices';
import { installGlobalErrorHandlers } from './lib/errors';
import { initPwa } from './lib/pwa';
import './styles/tokens.css';
import './styles/base.css';
import './styles/app.css';
import './styles/pages.css';
import './styles/marketplace.css';
import './styles/invitation.css';
import './styles/experience.css';
import './styles/scene.css';
import './styles/experience-film.css';
import './styles/polish.css';
import './styles/studio.css';
import './styles/sequence.css';
import './styles/design-system.css';
import './styles/typography.css';
import './styles/navigation.css';
import './styles/errors.css';
import { loadState } from './lib/storage';
import { applyThemePreference } from './lib/theme';

// Capture uncaught errors and unhandled promise rejections once for the app.
installGlobalErrorHandlers();
initPwa();

// Apply the saved theme before the first render so the page does not flash light.
applyThemePreference(loadState().state.settings.theme);

const container = document.getElementById('root');
if (!container) throw new Error('Root element not found');

createRoot(container).render(
  <StrictMode>
    <ErrorBoundary variant="full" context="app-root">
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <StudioProvider>
          <SystemNotices />
          <PwaNotices />
          <App />
        </StudioProvider>
      </BrowserRouter>
    </ErrorBoundary>
  </StrictMode>,
);
