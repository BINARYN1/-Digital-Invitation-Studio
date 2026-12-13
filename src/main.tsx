import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { StudioProvider } from './state/StudioContext';
import { ErrorBoundary } from './components/ErrorBoundary';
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

const container = document.getElementById('root');
if (!container) throw new Error('Root element not found');

createRoot(container).render(
  <StrictMode>
    <ErrorBoundary>
      <BrowserRouter>
        <StudioProvider>
          <App />
        </StudioProvider>
      </BrowserRouter>
    </ErrorBoundary>
  </StrictMode>,
);
