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
import './styles/mobile-compat.css';
import { loadState } from './lib/storage';
import { applyThemePreference } from './lib/theme';
import { assertPublicEnv } from './lib/env';

// Validate public configuration before the app starts. A bad configuration
// shows a readable message instead of a blank page; values are never printed.
try {
  assertPublicEnv();
} catch (error) {
  const container = document.getElementById('root');
  if (container) {
    const box = document.createElement('div');
    box.setAttribute('role', 'alert');
    box.style.cssText = 'max-width:640px;margin:48px auto;padding:24px;font-family:Georgia,serif;line-height:1.5;color:#14120f;background:#faf8f4;border:1px solid #d9d2c5';
    const title = document.createElement('h1');
    title.textContent = 'Sozlamada xatolik';
    title.style.fontSize = '22px';
    const body = document.createElement('pre');
    body.textContent = error instanceof Error ? error.message : String(error);
    body.style.whiteSpace = 'pre-wrap';
    box.append(title, body);
    container.replaceChildren(box);
  }
  throw error;
}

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
      <BrowserRouter>
        <StudioProvider>
          <SystemNotices />
          <PwaNotices />
          <App />
        </StudioProvider>
      </BrowserRouter>
    </ErrorBoundary>
  </StrictMode>,
);
