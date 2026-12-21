/**
 * Notification system for Digital Invitation Studio.
 *
 * Architecture:
 * - In-app notifications: stored in browser state, not persisted to database.
 * - Browser notifications: uses the Notification API (already in Settings).
 * - Email notifications: NOT configured. Preferences are stored in profile.
 *
 * No email service is connected. Email preferences are saved but not delivered.
 * Do not pretend emails are sent.
 *
 * Notification types:
 * - invitation-saved: Invitation was saved successfully.
 * - invitation-published: Invitation was published.
 * - rsvp-received: A new RSVP was submitted.
 * - account-activity: Important account activity.
 * - system-announcement: System-wide announcement.
 */

export type NotificationType =
  | 'invitation-saved'
  | 'invitation-published'
  | 'rsvp-received'
  | 'account-activity'
  | 'system-announcement';

export type NotificationPriority = 'low' | 'normal' | 'high';

export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  priority: NotificationPriority;
  createdAt: string;
  read: boolean;
  /** Link to navigate when clicked. */
  link?: string;
  /** Related invitation ID. */
  invitationId?: string;
}

export interface NotificationPreferences {
  browser: boolean;
  emailRsvp: boolean;
  emailViews: boolean;
  emailProduct: boolean;
}

/**
 * Default notification preferences.
 */
export const DEFAULT_NOTIFICATION_PREFERENCES: NotificationPreferences = {
  browser: false,
  emailRsvp: false,
  emailViews: false,
  emailProduct: false,
};

/**
 * Maximum number of notifications to keep in memory.
 */
export const MAX_NOTIFICATIONS = 50;

/**
 * Notification event types that the system supports.
 * Only these events create notifications. Do not create notifications
 * for events that do not exist.
 */
export const NOTIFICATION_EVENTS = {
  'invitation-saved': {
    type: 'invitation-saved' as NotificationType,
    priority: 'low' as NotificationPriority,
    label: 'Invitation saved',
  },
  'invitation-published': {
    type: 'invitation-published' as NotificationType,
    priority: 'normal' as NotificationPriority,
    label: 'Invitation published',
  },
  'rsvp-received': {
    type: 'rsvp-received' as NotificationType,
    priority: 'normal' as NotificationPriority,
    label: 'RSVP received',
  },
  'account-activity': {
    type: 'account-activity' as NotificationType,
    priority: 'high' as NotificationPriority,
    label: 'Account activity',
  },
  'system-announcement': {
    type: 'system-announcement' as NotificationType,
    priority: 'high' as NotificationPriority,
    label: 'System announcement',
  },
} as const;

/**
 * Create a new notification.
 */
export function createNotification(
  type: NotificationType,
  title: string,
  message: string,
  options?: {
    link?: string;
    invitationId?: string;
    priority?: NotificationPriority;
  },
): AppNotification {
  return {
    id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
    type,
    title,
    message,
    priority: options?.priority ?? NOTIFICATION_EVENTS[type].priority,
    createdAt: new Date().toISOString(),
    read: false,
    link: options?.link,
    invitationId: options?.invitationId,
  };
}

/**
 * Filter notifications by type.
 */
export function filterByType(
  notifications: AppNotification[],
  type: NotificationType,
): AppNotification[] {
  return notifications.filter((n) => n.type === type);
}

/**
 * Get unread count.
 */
export function getUnreadCount(notifications: AppNotification[]): number {
  return notifications.filter((n) => !n.read).length;
}

/**
 * Mark a notification as read.
 */
export function markAsRead(
  notifications: AppNotification[],
  id: string,
): AppNotification[] {
  return notifications.map((n) => (n.id === id ? { ...n, read: true } : n));
}

/**
 * Mark all notifications as read.
 */
export function markAllAsRead(notifications: AppNotification[]): AppNotification[] {
  return notifications.map((n) => ({ ...n, read: true }));
}

/**
 * Remove a notification.
 */
export function removeNotification(
  notifications: AppNotification[],
  id: string,
): AppNotification[] {
  return notifications.filter((n) => n.id !== id);
}

/**
 * Trim notifications to max size (keep newest).
 */
export function trimNotifications(notifications: AppNotification[]): AppNotification[] {
  if (notifications.length <= MAX_NOTIFICATIONS) return notifications;
  return notifications
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, MAX_NOTIFICATIONS);
}

/**
 * Duplicate prevention: check if a similar notification was recently created.
 */
export function isDuplicate(
  notifications: AppNotification[],
  type: NotificationType,
  invitationId?: string,
  withinMs: number = 5000,
): boolean {
  const now = Date.now();
  return notifications.some((n) => {
    if (n.type !== type) return false;
    if (invitationId && n.invitationId !== invitationId) return false;
    const age = now - new Date(n.createdAt).getTime();
    return age < withinMs;
  });
}
