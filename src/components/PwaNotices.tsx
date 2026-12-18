import { useEffect, useState } from 'react';
import { useSyncExternalStore } from 'react';
import { Icon } from './Icon';
import { useLanguage } from '../lib/i18n';
import {
  applyPwaUpdate,
  dismissPwaInstall,
  getPwaState,
  promptPwaInstall,
  subscribePwa,
} from '../lib/pwa';
import {
  dismissPwaSyncNotice,
  getPwaSyncSnapshot,
  subscribePwaSync,
} from '../lib/pwa-sync';

/** Update, install and offline-queue messages. Mounted once above the app. */
export function PwaNotices() {
  const { tr } = useLanguage();
  const pwa = useSyncExternalStore(subscribePwa, getPwaState, getPwaState);
  const sync = useSyncExternalStore(subscribePwaSync, getPwaSyncSnapshot, getPwaSyncSnapshot);
  const [hideUpdate, setHideUpdate] = useState(false);
  const [hideSynced, setHideSynced] = useState(false);
  const [hideError, setHideError] = useState(false);

  useEffect(() => {
    if (sync.notice !== 'synced') {
      setHideSynced(false);
      return;
    }
    const timer = window.setTimeout(() => setHideSynced(true), 4500);
    return () => window.clearTimeout(timer);
  }, [sync.notice]);

  useEffect(() => {
    if (sync.notice !== 'error') {
      setHideError(false);
      return;
    }
    const timer = window.setTimeout(() => setHideError(true), 6500);
    return () => window.clearTimeout(timer);
  }, [sync.notice]);

  const showInstall =
    !pwa.installed && !pwa.installDismissed && (pwa.canInstall || pwa.iosHint);
  const showUpdate = pwa.updateReady && !hideUpdate;
  const showPending = sync.pending > 0;
  const showSynced = sync.notice === 'synced' && !hideSynced;
  const showError = sync.notice === 'error' && !hideError;

  if (!showInstall && !showUpdate && !showPending && !showSynced && !showError) return null;

  return (
    <div className="pwa-notices" aria-live="polite">
      {showUpdate ? (
        <div className="sys-notice sys-notice--update" role="status">
          <Icon name="sparkles" size={15} />
          <span className="pwa-notice__text">
            <strong>{tr('pwaUpdateTitle')}</strong> {tr('pwaUpdateText')}
          </span>
          <button
            type="button"
            className="btn btn--sm pwa-notice__action"
            onClick={() => applyPwaUpdate()}
            disabled={pwa.applyingUpdate}
          >
            {pwa.applyingUpdate ? tr('pwaUpdating') : tr('pwaUpdateAction')}
          </button>
          <button
            type="button"
            className="sys-notice__close"
            aria-label={tr('pwaLater')}
            onClick={() => setHideUpdate(true)}
          >
            <Icon name="close" size={14} />
          </button>
        </div>
      ) : null}

      {showInstall ? (
        <div className="sys-notice sys-notice--install" role="status">
          <Icon name="download" size={15} />
          <span className="pwa-notice__text">
            <strong>{tr(pwa.iosHint ? 'pwaInstallIosTitle' : 'pwaInstallTitle')}</strong>{' '}
            {tr(pwa.iosHint ? 'pwaInstallIosText' : 'pwaInstallText')}
          </span>
          {!pwa.iosHint ? (
            <button
              type="button"
              className="btn btn--sm pwa-notice__action"
              onClick={() => void promptPwaInstall()}
            >
              {tr('pwaInstallAction')}
            </button>
          ) : null}
          <button
            type="button"
            className="sys-notice__close"
            aria-label={tr('pwaDismiss')}
            onClick={() => dismissPwaInstall()}
          >
            <Icon name="close" size={14} />
          </button>
        </div>
      ) : null}

      {showPending ? (
        <div className="sys-notice sys-notice--pending" role="status">
          <Icon name="clock" size={15} />
          <span className="pwa-notice__text">
            {tr('pwaPending').replace('{count}', String(sync.pending))}
            {!sync.syncing ? ` ${tr('pwaPendingNote')}` : ''}
          </span>
        </div>
      ) : null}

      {showSynced ? (
        <div className="sys-notice sys-notice--ok" role="status">
          <Icon name="check" size={15} />
          <span>{tr('pwaSynced')}</span>
          <button
            type="button"
            className="sys-notice__close"
            aria-label={tr('pwaDismiss')}
            onClick={() => {
              setHideSynced(true);
              dismissPwaSyncNotice();
            }}
          >
            <Icon name="close" size={14} />
          </button>
        </div>
      ) : null}

      {showError ? (
        <div className="sys-notice sys-notice--error" role="alert">
          <Icon name="alert" size={15} />
          <span>{tr('pwaSyncError')}</span>
          <button
            type="button"
            className="sys-notice__close"
            aria-label={tr('pwaDismiss')}
            onClick={() => {
              setHideError(true);
              dismissPwaSyncNotice();
            }}
          >
            <Icon name="close" size={14} />
          </button>
        </div>
      ) : null}
    </div>
  );
}
