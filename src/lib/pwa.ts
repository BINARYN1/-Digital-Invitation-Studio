import { cleanupOldPublicCaches } from './public-cache';
import { initPwaSync } from './pwa-sync';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export interface PwaState {
  updateReady: boolean;
  applyingUpdate: boolean;
  canInstall: boolean;
  installed: boolean;
  iosHint: boolean;
  installDismissed: boolean;
}

const DISMISS_KEY = 'taklifnoma.pwa.installDismissed';
const DISMISS_MS = 7 * 24 * 60 * 60 * 1000;

function isStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  const media = window.matchMedia?.('(display-mode: standalone)').matches ?? false;
  const iosStandalone = (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
  return media || iosStandalone;
}

function isIosSafari(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent;
  const ios = /iphone|ipad|ipod/i.test(ua) || (ua.includes('Macintosh') && navigator.maxTouchPoints > 1);
  if (!ios) return false;
  return /safari/i.test(ua) && !/chrome|crios|fxios|edgios|opios/i.test(ua);
}

function wasInstallDismissed(): boolean {
  try {
    const raw = window.localStorage.getItem(DISMISS_KEY);
    if (!raw) return false;
    const at = Number(raw);
    if (!Number.isFinite(at)) return false;
    return Date.now() - at < DISMISS_MS;
  } catch {
    return false;
  }
}

let deferredPrompt: BeforeInstallPromptEvent | null = null;
let registration: ServiceWorkerRegistration | null = null;
let waitingWorker: ServiceWorker | null = null;
let reloadingForUpdate = false;
let initialized = false;

let state: PwaState = {
  updateReady: false,
  applyingUpdate: false,
  canInstall: false,
  installed: isStandalone(),
  iosHint: false,
  installDismissed: false,
};

const listeners = new Set<() => void>();

function publish(next: Partial<PwaState>): void {
  state = { ...state, ...next };
  listeners.forEach((listener) => listener());
}

export function subscribePwa(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getPwaState(): PwaState {
  return state;
}

function markUpdateReady(worker: ServiceWorker | null): void {
  if (!worker) return;
  waitingWorker = worker;
  publish({ updateReady: true });
}

export function applyPwaUpdate(): void {
  if (!waitingWorker) {
    if (registration?.waiting) waitingWorker = registration.waiting;
    else return;
  }
  if (reloadingForUpdate) return;
  reloadingForUpdate = true;
  publish({ applyingUpdate: true });
  if (navigator.serviceWorker) {
    navigator.serviceWorker.addEventListener(
      'controllerchange',
      () => {
        window.location.reload();
      },
      { once: true },
    );
  }
  waitingWorker.postMessage({ type: 'SKIP_WAITING' });
  // Fallback if controllerchange is missed for any reason.
  window.setTimeout(() => {
    if (reloadingForUpdate) window.location.reload();
  }, 2500);
}

export async function promptPwaInstall(): Promise<'accepted' | 'dismissed' | 'unavailable'> {
  if (!deferredPrompt) return 'unavailable';
  const prompt = deferredPrompt;
  deferredPrompt = null;
  try {
    await prompt.prompt();
    const choice = await prompt.userChoice;
    if (choice.outcome === 'accepted') {
      publish({ canInstall: false, installed: true });
    } else {
      publish({ canInstall: false });
    }
    return choice.outcome;
  } catch {
    return 'unavailable';
  }
}

export function dismissPwaInstall(): void {
  try {
    window.localStorage.setItem(DISMISS_KEY, String(Date.now()));
  } catch {
    /* ignore */
  }
  publish({ installDismissed: true });
}

export function initPwa(): void {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  publish({
    installed: isStandalone(),
    iosHint: isIosSafari() && !isStandalone(),
    installDismissed: wasInstallDismissed(),
  });

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredPrompt = event as BeforeInstallPromptEvent;
    if (!isStandalone()) publish({ canInstall: true, iosHint: false });
  });
  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    publish({ canInstall: false, installed: true, iosHint: false });
  });

  initPwaSync();
  void cleanupOldPublicCaches();

  if (import.meta.env.DEV || !('serviceWorker' in navigator)) return;

  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js', { scope: '/' })
      .then((reg) => {
        registration = reg;
        if (reg.waiting && navigator.serviceWorker.controller) markUpdateReady(reg.waiting);
        reg.addEventListener('updatefound', () => {
          const installing = reg.installing;
          if (!installing) return;
          installing.addEventListener('statechange', () => {
            if (installing.state === 'installed' && navigator.serviceWorker.controller) {
              markUpdateReady(installing);
            }
          });
        });
        const checkForUpdate = () => {
          if (navigator.onLine !== false) void reg.update().catch(() => undefined);
        };
        window.setInterval(checkForUpdate, 60 * 60 * 1000);
        window.addEventListener('online', checkForUpdate);
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'visible') checkForUpdate();
        });
      })
      .catch(() => {
        /* Registration fails on unsupported or insecure contexts; the app works. */
      });
  });
}
