import { useEffect, useRef, useState } from 'react';
import { Icon } from './Icon';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { useStudio } from '../state/StudioContext';
import { useLanguage } from '../lib/i18n';

/**
 * Global status messages: network offline/restored and localStorage failures.
 * Mounted once above the router so editor and public pages show them too.
 */
export function SystemNotices() {
  const online = useOnlineStatus();
  const { tr } = useLanguage();
  const wasOffline = useRef(!online);
  const [restored, setRestored] = useState(false);
  const { storageError, dismissStorageError } = useStudio();

  useEffect(() => {
    if (!online) {
      wasOffline.current = true;
      setRestored(false);
      return;
    }
    if (!wasOffline.current) return;
    wasOffline.current = false;
    setRestored(true);
    const timer = window.setTimeout(() => setRestored(false), 3500);
    return () => window.clearTimeout(timer);
  }, [online]);

  if (online && !restored && !storageError) return null;

  return (
    <div className="sys-notices" aria-live="polite">
      {!online ? (
        <div className="sys-notice sys-notice--offline" role="status">
          <Icon name="alert" size={15} />
          <span>{tr('sysOffline')}</span>
        </div>
      ) : restored ? (
        <div className="sys-notice sys-notice--ok" role="status">
          <Icon name="check" size={15} />
          <span>{tr('sysRestored')}</span>
        </div>
      ) : null}

      {storageError ? (
        <div className="sys-notice sys-notice--error" role="alert">
          <Icon name="alert" size={15} />
          <span>
            {storageError.kind === 'quota'
              ? tr('sysStorageQuota')
              : storageError.kind === 'corrupt'
                ? tr('sysStorageCorrupt')
                : tr('sysStorageUnavailable')}
          </span>
          <button
            type="button"
            className="sys-notice__close"
            onClick={dismissStorageError}
            aria-label={tr('sysDismiss')}
          >
            <Icon name="close" size={14} />
          </button>
        </div>
      ) : null}
    </div>
  );
}
