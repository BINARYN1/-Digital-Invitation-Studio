import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon, type IconName } from './Icon';
import { relativeTime } from '../lib/format';
import {
  createNotification,
  filterByType,
  getUnreadCount,
  isDuplicate,
  markAllAsRead,
  markAsRead,
  removeNotification,
  trimNotifications,
  type AppNotification,
  type NotificationType,
} from '../lib/notifications';
import '../styles/notifications.css';

interface NotificationCenterProps {
  notifications: AppNotification[];
  onNotificationsChange: (notifications: AppNotification[]) => void;
  loading?: boolean;
  error?: string | null;
}

const TYPE_ICONS: Record<NotificationType, IconName> = {
  'invitation-saved': 'check',
  'invitation-published': 'share',
  'rsvp-received': 'heart',
  'account-activity': 'users',
  'system-announcement': 'help',
};

export function NotificationCenter({
  notifications,
  onNotificationsChange,
  loading = false,
  error = null,
}: NotificationCenterProps) {
  const [filter, setFilter] = useState<'all' | NotificationType>('all');
  const [open, setOpen] = useState(false);

  const unreadCount = getUnreadCount(notifications);
  const filtered =
    filter === 'all' ? notifications : filterByType(notifications, filter);

  const handleMarkRead = useCallback(
    (id: string) => {
      onNotificationsChange(markAsRead(notifications, id));
    },
    [notifications, onNotificationsChange],
  );

  const handleMarkAllRead = useCallback(() => {
    onNotificationsChange(markAllAsRead(notifications));
  }, [notifications, onNotificationsChange]);

  const handleRemove = useCallback(
    (id: string) => {
      onNotificationsChange(removeNotification(notifications, id));
    },
    [notifications, onNotificationsChange],
  );

  return (
    <div className="notif-center">
      <button
        type="button"
        className="notif-center__trigger"
        onClick={() => setOpen(!open)}
        aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ''}`}
        aria-expanded={open}
      >
        <Icon name="check" size={18} />
        {unreadCount > 0 && (
          <span className="notif-center__badge" aria-hidden="true">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="notif-center__panel" role="dialog" aria-label="Notifications">
          <div className="notif-center__head">
            <h3 className="notif-center__title">Bildirishnomalar</h3>
            {unreadCount > 0 && (
              <button
                type="button"
                className="notif-center__mark-all"
                onClick={handleMarkAllRead}
              >
                Barchasini o'qish
              </button>
            )}
          </div>

          <div className="notif-center__filters" role="group" aria-label="Filter">
            <button
              type="button"
              className={`notif-center__filter${filter === 'all' ? ' is-active' : ''}`}
              onClick={() => setFilter('all')}
            >
              Barchasi
            </button>
            <button
              type="button"
              className={`notif-center__filter${filter === 'rsvp-received' ? ' is-active' : ''}`}
              onClick={() => setFilter('rsvp-received')}
            >
              RSVP
            </button>
            <button
              type="button"
              className={`notif-center__filter${filter === 'invitation-published' ? ' is-active' : ''}`}
              onClick={() => setFilter('invitation-published')}
            >
              Nashr
            </button>
          </div>

          {loading ? (
            <div className="notif-center__state" role="status">
              <span className="spinner" /> Yuklanmoqda...
            </div>
          ) : error ? (
            <div className="notif-center__state" role="alert">
              {error}
            </div>
          ) : filtered.length === 0 ? (
            <div className="notif-center__state">
              <p className="small">Bildirishnomalar yo'q.</p>
            </div>
          ) : (
            <ul className="notif-center__list">
              {filtered.map((notif) => (
                <li
                  key={notif.id}
                  className={`notif-center__item${notif.read ? '' : ' is-unread'}`}
                >
                  <div className="notif-center__item-icon">
                    <Icon name={TYPE_ICONS[notif.type]} size={16} />
                  </div>
                  <div className="notif-center__item-body">
                    <div className="notif-center__item-title">{notif.title}</div>
                    <div className="notif-center__item-message">{notif.message}</div>
                    <div className="notif-center__item-time">
                      {relativeTime(notif.createdAt)}
                    </div>
                    {notif.link && (
                      <Link
                        to={notif.link}
                        className="notif-center__item-link"
                        onClick={() => {
                          handleMarkRead(notif.id);
                          setOpen(false);
                        }}
                      >
                        Ko'rish
                      </Link>
                    )}
                  </div>
                  <button
                    type="button"
                    className="notif-center__item-remove"
                    onClick={() => handleRemove(notif.id)}
                    aria-label="O'chirish"
                  >
                    <Icon name="close" size={14} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

export { createNotification, trimNotifications, isDuplicate };
export type { AppNotification };
