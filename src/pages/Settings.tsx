import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from 'react';
import { Link } from 'react-router-dom';
import { useStudio } from '../state/StudioContext';
import { Seo } from '../components/Seo';
import { Icon, type IconName } from '../components/Icon';
import { Modal } from '../components/Modal';
import { storageUsage } from '../lib/storage';
import { aiConfig, checkAiStatus, type AiStatus } from '../lib/ai';
import {
  clearMediaLibrary,
  deleteAsset,
  listAssets,
  mediaRef,
  parseMediaRef,
  saveAssetFromFile,
  setAssetCloudUrl,
  type MediaAssetView,
} from '../lib/media';
import { deleteMediaByUrl, uploadMediaWithProgress } from '../lib/remote';
import { IMAGE_ACCEPT_ATTR } from '../lib/image';
import {
  LANGUAGES,
  fill,
  isLanguage,
  setGlobalLanguage,
  storeLanguage,
  t,
  useLanguage,
} from '../lib/i18n';
import { useMediaSrc } from '../hooks/useMediaSrc';
import { getErrorMessage, reportError, withRetry } from '../lib/errors';
import {
  changePassword,
  deleteOwnAccount,
  readRemoteProfile,
  readSessionDetails,
  requestEmailChange,
  saveRemoteProfile,
  type SessionDetails,
} from '../lib/account';
import type { PageKey } from '../lib/i18n-pages';
import type {
  AccountLanguage,
  NotificationPreferences,
  PlatformSettings,
  ThemePreference,
} from '../lib/types';
import '../styles/settings.css';

const SECTION_LINKS: { id: string; label: PageKey; icon: IconName }[] = [
  { id: 'profile', label: 'setNavProfile', icon: 'users' },
  { id: 'avatar', label: 'setNavAvatar', icon: 'image' },
  { id: 'email', label: 'setNavEmail', icon: 'envelope' },
  { id: 'language', label: 'setNavLanguage', icon: 'type' },
  { id: 'theme', label: 'setNavTheme', icon: 'palette' },
  { id: 'notifications', label: 'setNavNotifications', icon: 'volume' },
  { id: 'security', label: 'setNavSecurity', icon: 'lock' },
  { id: 'sessions', label: 'setNavSessions', icon: 'laptop' },
  { id: 'export', label: 'setNavExport', icon: 'download' },
  { id: 'danger', label: 'setNavDanger', icon: 'trash' },
];

const THEMES: { id: ThemePreference; label: PageKey; hint: PageKey }[] = [
  { id: 'light', label: 'setThemeLightLabel', hint: 'setThemeLightHint' },
  { id: 'dark', label: 'setThemeDarkLabel', hint: 'setThemeDarkHint' },
  { id: 'system', label: 'setThemeSystemLabel', hint: 'setThemeSystemHint' },
];

const NOTIFICATION_ROWS: {
  key: keyof Pick<NotificationPreferences, 'emailRsvp' | 'emailViews' | 'emailProduct'>;
  title: PageKey;
  hint: PageKey;
}[] = [
  { key: 'emailRsvp', title: 'setNotifRsvpTitle', hint: 'setNotifRsvpHint' },
  { key: 'emailViews', title: 'setNotifViewsTitle', hint: 'setNotifViewsHint' },
  { key: 'emailProduct', title: 'setNotifProductTitle', hint: 'setNotifProductHint' },
];

type FlashTone = 'ok' | 'error' | 'info';
type CloudSaveState = 'idle' | 'saving' | 'saved' | 'error';

function normalizePhrase(value: string): string {
  return value
    .trim()
    .toUpperCase()
    .replace(/[‘’'`]/g, "'")
    .replace(/\s+/g, ' ');
}

function initialsOf(name: string, email: string): string {
  const source = name.trim() || email.split('@')[0] || 'TS';
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length > 1) {
    return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

function formatDateTime(value: string | number | null | undefined, language: string): string {
  if (value === null || value === undefined || value === '') return '—';
  const date = typeof value === 'number' ? new Date(value * 1000) : new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString(language === 'ru' ? 'ru-RU' : language === 'en' ? 'en-GB' : 'uz-UZ', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function SettingsSection({
  id,
  icon,
  title,
  hint,
  children,
}: {
  id: string;
  icon: IconName;
  title: string;
  hint: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="panel set-panel" aria-labelledby={`${id}-title`}>
      <header className="set-panel__head">
        <span className="set-panel__icon" aria-hidden="true">
          <Icon name={icon} size={17} />
        </span>
        <div>
          <h2 id={`${id}-title`} className="set-panel__title">
            {title}
          </h2>
          <p className="set-panel__hint">{hint}</p>
        </div>
      </header>
      <div className="set-panel__body">{children}</div>
    </section>
  );
}

function Switch({
  id,
  checked,
  onChange,
  label,
  hint,
  disabled,
}: {
  id: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  hint: string;
  disabled?: boolean;
}) {
  return (
    <div className="set-switch-row">
      <div className="set-switch-row__text">
        <label htmlFor={id} className="set-switch-row__label">
          {label}
        </label>
        <p className="set-switch-row__hint">{hint}</p>
      </div>
      <label className={`set-switch${disabled ? ' is-disabled' : ''}`}>
        <input
          id={id}
          type="checkbox"
          checked={checked}
          disabled={disabled}
          onChange={(event) => onChange(event.target.checked)}
        />
        <span className="set-switch__track" aria-hidden="true">
          <span className="set-switch__thumb" />
        </span>
      </label>
    </div>
  );
}

export function SettingsPage() {
  const {
    state,
    profile,
    settings,
    account,
    cloudReady,
    saving,
    lastSavedAt,
    storageError,
    saveNow,
    updateProfile,
    updateSettings,
    resetWorkspace,
    signOutEverywhere,
    invitations,
  } = useStudio();

  const { language: uiLanguage, tr } = useLanguage();
  const usage = storageUsage();
  const [flash, setFlash] = useState<{ tone: FlashTone; text: string } | null>(null);
  const flashTimer = useRef<number | null>(null);
  const notify = useCallback((tone: FlashTone, text: string) => {
    setFlash({ tone, text });
    if (flashTimer.current !== null) window.clearTimeout(flashTimer.current);
    flashTimer.current = window.setTimeout(() => setFlash(null), 4500);
  }, []);
  useEffect(
    () => () => {
      if (flashTimer.current !== null) window.clearTimeout(flashTimer.current);
    },
    [],
  );

  // ---------------- Navigation ----------------
  const [activeSection, setActiveSection] = useState('profile');
  useEffect(() => {
    const elements = SECTION_LINKS.map((link) => document.getElementById(link.id)).filter(
      (element): element is HTMLElement => Boolean(element),
    );
    if (elements.length === 0 || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        }
      },
      { rootMargin: '-12% 0px -68% 0px', threshold: [0, 0.15] },
    );
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  // ---------------- Profile form (explicit save) ----------------
  const [draft, setDraft] = useState({
    name: profile.name,
    phone: profile.phone,
    email: profile.email,
    studioName: settings.studioName,
  });
  const [profileTouched, setProfileTouched] = useState(false);

  useEffect(() => {
    setDraft({
      name: profile.name,
      phone: profile.phone,
      email: profile.email,
      studioName: settings.studioName,
    });
  }, [profile.name, profile.phone, profile.email, settings.studioName]);

  const profileDirty =
    draft.name !== profile.name ||
    draft.phone !== profile.phone ||
    draft.email !== profile.email ||
    draft.studioName !== settings.studioName;

  const nameError = !draft.name.trim()
    ? tr('setNameRequired')
    : draft.name.trim().length > 80
      ? tr('setNameMax')
      : null;
  const contactEmailError =
    draft.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email.trim())
      ? tr('setContactEmailError')
      : null;
  const phoneError =
    draft.phone.trim() && !/^[+0-9()\s-]{5,24}$/.test(draft.phone.trim())
      ? tr('setPhoneError')
      : null;
  const draftValid = !nameError && !contactEmailError && !phoneError;

  useEffect(() => {
    if (!profileDirty) return;
    const handler = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [profileDirty]);

  const saveProfile = useCallback(() => {
    setProfileTouched(true);
    if (!profileDirty) return;
    if (!draftValid) {
      notify('error', tr('setProfileErrors'));
      return;
    }
    const next = {
      name: draft.name.trim(),
      phone: draft.phone.trim(),
      email: draft.email.trim(),
      studioName: draft.studioName.trim() || 'Taklifnoma Studio',
    };
    updateProfile({ name: next.name, phone: next.phone, email: next.email });
    updateSettings({ studioName: next.studioName });
    setDraft(next);
    setProfileTouched(false);
    window.setTimeout(() => saveNow(), 0);
    notify('ok', tr('setProfileSaved'));
  }, [draft, draftValid, notify, profileDirty, saveNow, updateProfile, updateSettings]);

  const resetProfileDraft = () => {
    setDraft({
      name: profile.name,
      phone: profile.phone,
      email: profile.email,
      studioName: settings.studioName,
    });
    setProfileTouched(false);
    notify('info', tr('setChangesDiscarded'));
  };

  // ---------------- Cloud profile sync ----------------
  const [cloudSave, setCloudSave] = useState<CloudSaveState>('idle');
  const [cloudMessage, setCloudMessage] = useState<string | null>(null);
  const [remoteState, setRemoteState] = useState<'idle' | 'loading' | 'ok' | 'error'>('idle');
  const [remoteMessage, setRemoteMessage] = useState<string | null>(null);
  const pulledFor = useRef<string | null>(null);

  const syncCloud = useCallback(async () => {
    if (!account) return;
    setCloudSave('saving');
    setCloudMessage(null);
    const result = await saveRemoteProfile(account.id, {
      fullName: profile.name,
      phone: profile.phone,
      avatar: profile.avatar ?? '',
      settings,
    });
    if (result.error) {
      setCloudSave('error');
      setCloudMessage(result.error);
    } else if (result.warning) {
      setCloudSave('saved');
      setCloudMessage(result.warning);
    } else {
      setCloudSave('saved');
      setCloudMessage(tr('setCloudSaved'));
    }
  }, [account, profile, settings]);
  const syncCloudRef = useRef(syncCloud);
  syncCloudRef.current = syncCloud;

  const cloudKey = JSON.stringify([
    account?.id ?? '',
    profile.name,
    profile.phone,
    profile.avatar ?? '',
    settings.studioName,
    settings.theme,
    settings.language,
    settings.notifications,
    settings.motion,
    settings.quality,
  ]);
  const prevCloudKey = useRef(cloudKey);
  const prevCloudAccount = useRef<string | null>(account?.id ?? null);
  const cloudTimer = useRef<number | null>(null);

  useEffect(() => {
    const currentAccountId = account?.id ?? null;
    if (currentAccountId !== prevCloudAccount.current) {
      prevCloudAccount.current = currentAccountId;
      prevCloudKey.current = cloudKey;
      return;
    }
    if (prevCloudKey.current === cloudKey) return;
    prevCloudKey.current = cloudKey;
    if (!account) return;
    if (cloudTimer.current !== null) window.clearTimeout(cloudTimer.current);
    cloudTimer.current = window.setTimeout(() => {
      cloudTimer.current = null;
      void syncCloudRef.current();
    }, 900);
    return () => {
      if (cloudTimer.current !== null) {
        window.clearTimeout(cloudTimer.current);
        cloudTimer.current = null;
      }
    };
  }, [cloudKey, account?.id]);

  // Read the signed-in profile once per account; local changes stay local-only for guests.
  useEffect(() => {
    if (!account || !cloudReady) {
      pulledFor.current = null;
      setRemoteState('idle');
      setRemoteMessage(null);
      return;
    }
    if (pulledFor.current === account.id) return;
    pulledFor.current = account.id;
    let alive = true;
    setRemoteState('loading');
    void readRemoteProfile(account.id).then(({ profile: remote, error }) => {
      if (!alive) return;
      if (error) {
        setRemoteState('error');
        setRemoteMessage(error);
        return;
      }
      setRemoteState('ok');
      setRemoteMessage(null);
      if (!remote) return;
      if (remote.fullName || remote.phone || remote.avatar) {
        updateProfile({
          ...(remote.fullName ? { name: remote.fullName } : {}),
          ...(remote.phone ? { phone: remote.phone } : {}),
          ...(remote.avatar ? { avatar: remote.avatar } : {}),
        });
      }
      const prefs = remote.preferences;
      if (prefs && typeof prefs === 'object') {
        const patch: Partial<PlatformSettings> = {};
        if (prefs.theme === 'light' || prefs.theme === 'dark' || prefs.theme === 'system') {
          patch.theme = prefs.theme;
        }
        if (isLanguage(prefs.language)) {
          patch.language = prefs.language;
          storeLanguage(prefs.language);
        }
        if (typeof prefs.studioName === 'string' && prefs.studioName.trim()) {
          patch.studioName = prefs.studioName.trim().slice(0, 80);
        }
        if (prefs.motion === 'system' || prefs.motion === 'reduced' || prefs.motion === 'full') {
          patch.motion = prefs.motion;
        }
        if (
          prefs.quality === 'auto' ||
          prefs.quality === 'high' ||
          prefs.quality === 'balanced' ||
          prefs.quality === 'battery'
        ) {
          patch.quality = prefs.quality;
        }
        if (prefs.notifications && typeof prefs.notifications === 'object') {
          const incoming = prefs.notifications as Partial<NotificationPreferences>;
          patch.notifications = {
            browser: settings.notifications.browser && incoming.browser === true,
            emailRsvp:
              typeof incoming.emailRsvp === 'boolean'
                ? incoming.emailRsvp
                : settings.notifications.emailRsvp,
            emailViews:
              typeof incoming.emailViews === 'boolean'
                ? incoming.emailViews
                : settings.notifications.emailViews,
            emailProduct:
              typeof incoming.emailProduct === 'boolean'
                ? incoming.emailProduct
                : settings.notifications.emailProduct,
          };
        }
        if (Object.keys(patch).length > 0) updateSettings(patch);
      }
    });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [account?.id, cloudReady, updateProfile, updateSettings]);

  // ---------------- Avatar ----------------
  const avatarSrc = useMediaSrc(profile.avatar);
  const [avatarBusy, setAvatarBusy] = useState(false);
  const [avatarProgress, setAvatarProgress] = useState(0);
  const [avatarLabel, setAvatarLabel] = useState('');
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [avatarBroken, setAvatarBroken] = useState(false);

  useEffect(() => {
    setAvatarBroken(false);
  }, [avatarSrc]);

  const releaseMediaRef = useCallback(async (ref: string | null | undefined) => {
    if (!ref) return;
    const id = parseMediaRef(ref);
    try {
      if (id) await deleteAsset(id, []);
      else if (/^https?:\/\//i.test(ref)) await deleteMediaByUrl(ref);
    } catch {
      // Cleanup failure must not hide the new avatar.
    }
  }, []);

  const handleAvatarFile = async (file: File | undefined) => {
    if (!file || avatarBusy) return;
    setAvatarError(null);
    setAvatarBusy(true);
    setAvatarProgress(2);
    setAvatarLabel(tr('setChecking'));
    try {
      const { meta, processed } = await saveAssetFromFile(file, file.name || 'avatar', {
        maxEdge: 768,
        thumbEdge: 160,
        quality: 0.86,
        thumbQuality: 0.8,
        originalSize: file.size,
        onProgress: (fraction, label) => {
          setAvatarProgress(Math.max(3, Math.round(fraction * 65)));
          setAvatarLabel(label);
        },
      });
      let ref = mediaRef(meta.id);
      let cloudFailed = false;
      if (account) {
        try {
          setAvatarProgress(70);
          setAvatarLabel(tr('setUploading'));
          const url = await withRetry(
            () =>
              uploadMediaWithProgress(
                account.id,
                `avatar-${meta.id}.webp`,
                processed.source,
                (fraction) => {
                  setAvatarProgress(70 + Math.round(fraction * 28));
                  setAvatarLabel(`${tr('setUploading')} ${Math.round(fraction * 100)}%`);
                },
              ),
            { attempts: 2, baseDelayMs: 900, context: { area: 'media', action: 'avatar-upload' } },
          );
          await setAssetCloudUrl(meta.id, url);
          ref = url;
        } catch (cloudError) {
          cloudFailed = true;
          reportError(cloudError, { area: 'media', action: 'avatar-cloud-upload' });
        }
      }
      setAvatarProgress(100);
      setAvatarLabel('Tayyor');
      const oldRef = profile.avatar ?? '';
      updateProfile({ avatar: ref });
      if (oldRef && oldRef !== ref) void releaseMediaRef(oldRef);
      notify(
        cloudFailed ? 'info' : 'ok',
        cloudFailed
          ? tr('setAvatarSavedLocal')
          : tr('setAvatarUpdated'),
      );
    } catch (error) {
      reportError(error, { area: 'media', action: 'avatar-upload' });
      setAvatarError(getErrorMessage(error, tr('setAvatarUploadError')));
    } finally {
      setAvatarBusy(false);
    }
  };

  const removeAvatar = () => {
    if (!profile.avatar || avatarBusy) return;
    const oldRef = profile.avatar;
    updateProfile({ avatar: '' });
    setAvatarBroken(false);
    setAvatarError(null);
    void releaseMediaRef(oldRef);
    notify('ok', tr('setAvatarRemoved'));
  };

  const avatarBadge = parseMediaRef(profile.avatar)
    ? tr('setAvatarBadgeLocal')
    : /^https?:\/\//i.test(profile.avatar ?? '')
      ? tr('setAvatarBadgeCloud')
      : tr('setAvatarBadgeDefault');

  // ---------------- Session details ----------------
  const [sessionDetails, setSessionDetails] = useState<SessionDetails | null>(null);
  const [sessionLoading, setSessionLoading] = useState(false);
  const [sessionNotice, setSessionNotice] = useState<string | null>(null);
  const [globalSignOutOpen, setGlobalSignOutOpen] = useState(false);
  const [globalSignOutBusy, setGlobalSignOutBusy] = useState(false);

  const refreshSession = useCallback(async () => {
    if (!account) {
      setSessionDetails(null);
      return;
    }
    setSessionLoading(true);
    try {
      setSessionDetails(await readSessionDetails());
    } finally {
      setSessionLoading(false);
    }
  }, [account]);

  useEffect(() => {
    void refreshSession();
  }, [refreshSession]);

  const confirmGlobalSignOut = async () => {
    setGlobalSignOutBusy(true);
    const error = await signOutEverywhere();
    setGlobalSignOutBusy(false);
    setGlobalSignOutOpen(false);
    if (error) {
      setSessionNotice(fill(tr('setSessionSignOutError'), { error }));
    } else {
      setSessionDetails(null);
      setSessionNotice(tr('setSessionSignedOut'));
    }
  };

  // ---------------- Email ----------------
  const [newEmail, setNewEmail] = useState('');
  const [emailBusy, setEmailBusy] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [emailMessage, setEmailMessage] = useState<string | null>(null);

  const submitEmailChange = async (event: FormEvent) => {
    event.preventDefault();
    setEmailError(null);
    setEmailMessage(null);
    if (!account) {
      setEmailError(tr('setEmailRequired'));
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail.trim())) {
      setEmailError(tr('setEmailUpdateError'));
      return;
    }
    setEmailBusy(true);
    const result = await requestEmailChange(newEmail);
    setEmailBusy(false);
    if (result.error) setEmailError(result.error);
    else {
      setEmailMessage(result.message ?? tr('setEmailLinkSent'));
      setNewEmail('');
    }
  };

  // ---------------- Notifications ----------------
  const [notifPermission, setNotifPermission] = useState<NotificationPermission | 'unsupported'>(
    () => {
      if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
      return Notification.permission;
    },
  );
  const [notifError, setNotifError] = useState<string | null>(null);
  const [notifNotice, setNotifNotice] = useState<string | null>(null);

  const updateNotifications = (patch: Partial<NotificationPreferences>) => {
    updateSettings({ notifications: { ...settings.notifications, ...patch } });
  };

  const toggleBrowserNotifications = async (checked: boolean) => {
    setNotifError(null);
    setNotifNotice(null);
    if (!checked) {
      updateNotifications({ browser: false });
      setNotifNotice(tr('setNotifOff'));
      return;
    }
    if (notifPermission === 'unsupported') {
      setNotifError(tr('setNotifUnsupportedError'));
      return;
    }
    let permission: NotificationPermission = notifPermission;
    if (permission === 'default') {
      try {
        permission = await Notification.requestPermission();
      } catch {
        permission = 'denied';
      }
    }
    setNotifPermission(permission);
    if (permission === 'granted') {
      updateNotifications({ browser: true });
      setNotifNotice(tr('setNotifOn'));
    } else {
      updateNotifications({ browser: false });
      setNotifError(
        permission === 'denied'
          ? 'Brauzer ruxsat bermadi. Sayt sozlamalaridan bildirishnomaga ruxsat bering.'
          : 'Bildirishnoma uchun ruxsat berilmadi.',
      );
    }
  };

  const sendTestNotification = () => {
    setNotifError(null);
    setNotifNotice(null);
    if (notifPermission !== 'granted') {
      setNotifError(tr('setNotifPermissionError'));
      return;
    }
    try {
      new Notification('Taklifnoma Studio', {
        body: tr('setTestNotifBody'),
      });
      setNotifNotice(tr('setNotifSent'));
    } catch (error) {
      reportError(error, { area: 'notifications', action: 'test-notification' });
      setNotifError(getErrorMessage(error, tr('setNotifSendError')));
    }
  };

  // ---------------- Password ----------------
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordBusy, setPasswordBusy] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordMessage, setPasswordMessage] = useState<string | null>(null);

  const submitPassword = async (event: FormEvent) => {
    event.preventDefault();
    setPasswordError(null);
    setPasswordMessage(null);
    if (!account) {
      setPasswordError(tr('setPasswordNeedAccount'));
      return;
    }
    if (!currentPassword) {
      setPasswordError(tr('setPasswordCurrentRequired'));
      return;
    }
    if (newPassword.length < 8) {
      setPasswordError(tr('setPasswordTooShort'));
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError(tr('setPasswordMismatch'));
      return;
    }
    setPasswordBusy(true);
    const result = await changePassword(currentPassword, newPassword);
    setPasswordBusy(false);
    if (result.error) {
      setPasswordError(result.error);
    } else {
      setPasswordMessage(result.message ?? tr('setPasswordChanged'));
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      void refreshSession();
    }
  };

  // ---------------- Export ----------------
  const [assetCount, setAssetCount] = useState(0);
  const [exportBusy, setExportBusy] = useState(false);
  const [exportMessage, setExportMessage] = useState<string | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    void listAssets()
      .then((assets) => {
        if (alive) setAssetCount(assets.length);
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [profile.avatar, profile.name]);

  const exportData = async () => {
    setExportBusy(true);
    setExportError(null);
    setExportMessage(null);
    try {
      let assets: MediaAssetView[] = [];
      try {
        assets = await listAssets();
      } catch {
        assets = [];
      }
      const exportedAt = new Date().toISOString();
      const payload = {
        format: 'taklifnoma-studio-export',
        version: 1,
        exportedAt,
        account: account ? { id: account.id, email: account.email } : null,
        profile,
        settings,
        invitations: state.invitations,
        favorites: state.favorites,
        archivedTemplates: state.archivedTemplates,
        customCategories: state.customCategories,
        categoryOverrides: state.categoryOverrides,
        media: assets.map((asset) => ({
          id: asset.id,
          name: asset.name,
          createdAt: asset.createdAt,
          width: asset.width,
          height: asset.height,
          size: asset.size,
          mime: asset.mime,
          originalSize: asset.originalSize,
          cloudUrl: asset.cloudUrl,
        })),
      };
      const json = JSON.stringify(payload, null, 2);
      const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `taklifnoma-studio-${exportedAt.slice(0, 10)}.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1500);
      setExportMessage(
        fill(tr('setExportReady'), { name: link.download, size: Math.max(1, Math.round(blob.size / 1024)) }),
      );
    } catch (error) {
      reportError(error, { area: 'export', action: 'workspace-export' });
      setExportError(getErrorMessage(error, tr('setExportError')));
    } finally {
      setExportBusy(false);
    }
  };

  // ---------------- Danger zone ----------------
  const [clearOpen, setClearOpen] = useState(false);
  const [clearPhrase, setClearPhrase] = useState('');
  const [clearBusy, setClearBusy] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletePhrase, setDeletePhrase] = useState('');
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const clearPhraseOk = normalizePhrase(clearPhrase) === 'TOZALASH';
  const deletePhraseOk = normalizePhrase(deletePhrase) === "O'CHIRISH";

  const finishLocalWipe = async () => {
    resetWorkspace();
    try {
      await clearMediaLibrary();
    } catch {
      // The database may not exist; local state is already cleared.
    }
    try {
      window.localStorage.removeItem('taklifnoma.language');
      window.localStorage.removeItem('taklifnoma.recent-templates');
    } catch {
      // Private mode: nothing else to clear.
    }
  };

  const confirmClearWorkspace = async () => {
    if (!clearPhraseOk || clearBusy) return;
    setClearBusy(true);
    await finishLocalWipe();
    window.location.replace('/');
  };

  const confirmDeleteAccount = async () => {
    if (!deletePhraseOk || deleteBusy) return;
    setDeleteError(null);
    if (account && deletePassword.length === 0) {
      setDeleteError(tr('setDeletePasswordRequired'));
      return;
    }
    setDeleteBusy(true);
    if (account) {
      const result = await deleteOwnAccount(deletePassword);
      if (result.error) {
        setDeleteError(result.error);
        setDeleteBusy(false);
        return;
      }
    }
    await finishLocalWipe();
    window.location.replace('/');
  };

  // ---------------- AI / system diagnostics ----------------
  const [aiStatus, setAiStatus] = useState<AiStatus | null>(null);
  const [aiChecking, setAiChecking] = useState(true);
  useEffect(() => {
    let alive = true;
    void checkAiStatus()
      .then((next) => {
        if (!alive) return;
        setAiStatus(next);
        setAiChecking(false);
      })
      .catch(() => {
        if (alive) setAiChecking(false);
      });
    return () => {
      alive = false;
    };
  }, []);
  const refreshAi = () => {
    setAiChecking(true);
    void checkAiStatus()
      .then((next) => {
        setAiStatus(next);
        setAiChecking(false);
      })
      .catch(() => setAiChecking(false));
  };

  // ---------------- Shared helpers ----------------
  const applyLanguage = (language: AccountLanguage) => {
    updateSettings({ language });
    if (isLanguage(language)) {
      storeLanguage(language);
      setGlobalLanguage(language);
      document.documentElement.lang = language;
    }
    notify('ok', tr('setLangSaved'));
  };

  const applyTheme = (theme: ThemePreference) => {
    updateSettings({ theme });
    notify('ok', tr('setThemeSaved'));
  };

  const saveAll = () => {
    if (profileDirty) {
      if (!draftValid) {
        setProfileTouched(true);
        notify('error', tr('setProfileErrorsShort'));
        return;
      }
      saveProfile();
      if (account) void syncCloudRef.current();
      return;
    }
    saveNow();
    if (account) void syncCloudRef.current();
    notify('ok', tr('setSavedChanges'));
  };

  const status = storageError
    ? { tone: 'error', text: tr('setStorageError') }
    : profileDirty
      ? { tone: 'warn', text: tr('setUnsaved') }
      : saving || avatarBusy || cloudSave === 'saving'
        ? { tone: 'saving', text: tr('setSavingNow') }
        : lastSavedAt
          ? {
              tone: 'ok',
              text: fill(tr('setSavedAt'), {
                time: new Date(lastSavedAt).toLocaleTimeString(
                  uiLanguage === 'ru' ? 'ru-RU' : uiLanguage === 'en' ? 'en-GB' : 'uz-UZ',
                  { hour: '2-digit', minute: '2-digit' },
                ),
              }),
            }
          : { tone: 'idle', text: tr('setAutoSaveOn') };

  const guestsCount = useMemo(
    () => invitations.reduce((sum, invitation) => sum + invitation.guests.length, 0),
    [invitations],
  );
  const rsvpsCount = useMemo(
    () => invitations.reduce((sum, invitation) => sum + invitation.rsvps.length, 0),
    [invitations],
  );
  const viewsCount = useMemo(
    () => invitations.reduce((sum, invitation) => sum + invitation.views.length, 0),
    [invitations],
  );

  const accountLabel = profile.name.trim() || account?.email || 'Mehmon foydalanuvchi';
  const accountSub = account?.email ?? profile.email ?? 'Lokal rejim';

  return (
    <>
      <Seo title={tr('setPageTitle')} noindex />

      <header className="page page-head page-head--row">
        <div>
          <span className="eyebrow">Hisob</span>
          <h1 className="display display--lg">Sozlamalar</h1>
          <p className="lede">
            {tr('setPageSubtitle')}
          </p>
        </div>
        <div className="set-head-actions">
          <span
            className={`set-status set-status--${status.tone}`}
            role="status"
            aria-live="polite"
          >
            <span className="status-dot" aria-hidden="true" />
            {status.text}
          </span>
          <button type="button" className="btn btn--sm" onClick={saveAll}>
            <Icon name="check" size={14} />
            {tr('commonSave')}
          </button>
        </div>
      </header>

      <div className="page settings-center">
        <aside className="set-nav" aria-label={tr('setNavAria')}>
          <div className="set-nav__account">
            <span className="set-nav__avatar" aria-hidden="true">
              {profile.avatar && avatarSrc && !avatarBroken ? (
                <img src={avatarSrc} alt="" />
              ) : (
                initialsOf(profile.name, account?.email ?? profile.email)
              )}
            </span>
            <span className="set-nav__identity">
              <strong>{accountLabel}</strong>
              <span>{accountSub}</span>
              <span className={`media-badge${account ? ' is-cloud' : ''}`}>
                {account ? tr('setCloudAccountBadge') : tr('setLocalModeBadge')}
              </span>
            </span>
          </div>
          <nav className="set-nav__links">
            {SECTION_LINKS.map((link) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                className={`set-nav__link${activeSection === link.id ? ' is-active' : ''}`}
                onClick={() => setActiveSection(link.id)}
              >
                <Icon name={link.icon} size={15} />
                <span>{tr(link.label)}</span>
              </a>
            ))}
          </nav>
          <div className="set-nav__foot">
            {account ? (
              <span className="set-nav__cloud">
                <span className="status-dot status-dot--live" aria-hidden="true" />
                {cloudSave === 'saving'
                  ? tr('setCloudSaving')
                  : cloudSave === 'error'
                    ? tr('setCloudSaveError')
                    : cloudMessage ?? tr('setCloudConnected')}
              </span>
            ) : (
              <span className="set-nav__cloud">
                <span className="status-dot" aria-hidden="true" />
                {tr('setSettingsLocal')}
              </span>
            )}
            <Link to={account ? '/boshqaruv' : '/kirish'} className="set-nav__back">
              <Icon name="arrow-left" size={14} />
              {account ? tr('setMyProjects') : tr('setSignIn')}
            </Link>
          </div>
        </aside>

        <div className="set-main">
          {flash ? (
            <div
              className={`inline-notice set-flash${
                flash.tone === 'error'
                  ? ' set-flash--error'
                  : flash.tone === 'ok'
                    ? ' set-flash--ok'
                    : ''
              }`}
              role={flash.tone === 'error' ? 'alert' : 'status'}
            >
              <Icon
                name={flash.tone === 'error' ? 'alert' : flash.tone === 'ok' ? 'check' : 'sparkles'}
                size={15}
              />
              <span>{flash.text}</span>
              <button
                type="button"
                className="icon-btn"
                aria-label={tr('setClose')}
                onClick={() => setFlash(null)}
              >
                <Icon name="close" size={14} />
              </button>
            </div>
          ) : null}
          {storageError ? (
            <div className="inline-notice set-flash set-flash--error" role="alert">
              <Icon name="alert" size={15} />
              <span>{storageError.message}</span>
            </div>
          ) : null}

          {/* 1. Profile */}
          <SettingsSection
            id="profile"
            icon="users"
            title={tr('setNavProfile')}
            hint={tr('setProfileHint')}
          >
            <div className="set-grid-2">
              <div className="field">
                <label className="field__label" htmlFor="profile-name">
                  {tr('setNameLabel')}
                </label>
                <input
                  id="profile-name"
                  className={`input${profileTouched && nameError ? ' input--error' : ''}`}
                  value={draft.name}
                  onChange={(event) => {
                    setProfileTouched(true);
                    setDraft((current) => ({ ...current, name: event.target.value }));
                  }}
                  placeholder={tr('setNamePlaceholder')}
                  autoComplete="name"
                  maxLength={100}
                  aria-invalid={profileTouched && nameError ? true : undefined}
                  aria-describedby={profileTouched && nameError ? 'profile-name-error' : undefined}
                />
                {profileTouched && nameError ? (
                  <span className="field__error" id="profile-name-error" role="alert">
                    {nameError}
                  </span>
                ) : null}
              </div>

              <div className="field">
                <label className="field__label" htmlFor="profile-phone">
                  {tr('setPhoneLabel')}
                </label>
                <input
                  id="profile-phone"
                  className={`input${profileTouched && phoneError ? ' input--error' : ''}`}
                  value={draft.phone}
                  onChange={(event) => {
                    setProfileTouched(true);
                    setDraft((current) => ({ ...current, phone: event.target.value }));
                  }}
                  placeholder="+998 90 000 00 00"
                  autoComplete="tel"
                  inputMode="tel"
                  aria-invalid={profileTouched && phoneError ? true : undefined}
                  aria-describedby={profileTouched && phoneError ? 'profile-phone-error' : undefined}
                />
                {profileTouched && phoneError ? (
                  <span className="field__error" id="profile-phone-error" role="alert">
                    {phoneError}
                  </span>
                ) : null}
              </div>

              <div className="field">
                <label className="field__label" htmlFor="profile-studio">
                  {tr('setStudioLabel')}
                </label>
                <input
                  id="profile-studio"
                  className="input"
                  value={draft.studioName}
                  onChange={(event) =>
                    setDraft((current) => ({ ...current, studioName: event.target.value }))
                  }
                  placeholder={tr('setStudioPlaceholder')}
                  maxLength={80}
                />
                <span className="field__hint">{tr('setStudioHint')}</span>
              </div>

              <div className="field">
                <span className="field__label">{tr('setAccountType')}</span>
                <div className="set-account-box">
                  <span className={`tag${account && cloudReady ? ' tag--green' : ''}`}>
                    {account ? tr('setSupabaseAccount') : tr('setLocalAccount')}
                  </span>
                  <span className="small">
                    {account
                      ? account.email
                      : tr('setLocalAccountHint')}
                  </span>
                </div>
                {account ? (
                  <span className="field__hint">
                    {tr('setServerLabel')}:{' '}
                    {remoteState === 'loading'
                      ? tr('setProfileLoading')
                      : remoteState === 'error'
                        ? remoteMessage ?? tr('setRemoteError')
                        : remoteState === 'ok'
                          ? tr('setProfileSynced')
                          : tr('setWaiting')}
                  </span>
                ) : null}
              </div>
            </div>

            <div className="set-actions">
              <button
                type="button"
                className="btn btn--sm"
                onClick={saveProfile}
                disabled={!profileDirty || saving}
              >
                {tr('setSaveProfile')}
              </button>
              {profileDirty ? (
                <>
                  <span className="set-dirty" role="status">
                    <span className="status-dot" aria-hidden="true" />
                    {tr('setUnsaved')}
                  </span>
                  <button type="button" className="btn btn--ghost btn--sm" onClick={resetProfileDraft}>
                    {tr('setDiscard')}
                  </button>
                </>
              ) : (
                <span className="field__hint">{tr('setAllSaved')}</span>
              )}
            </div>
            {profileDirty ? (
              <p className="field__hint">
                {tr('setLeaveWarning')}
              </p>
            ) : null}
          </SettingsSection>

          {/* 2. Avatar */}
          <SettingsSection
            id="avatar"
            title={tr('setAvatarTitle')}
            icon="image"
            hint={tr('setAvatarHint')}
          >
            <div className="set-avatar">
              <div className="set-avatar__circle" aria-hidden="true">
                {profile.avatar && avatarSrc && !avatarBroken ? (
                  <img src={avatarSrc} alt="" onError={() => setAvatarBroken(true)} />
                ) : (
                  <span>{initialsOf(profile.name, account?.email ?? profile.email)}</span>
                )}
              </div>
              <div className="set-avatar__meta">
                <div className="set-avatar__title">
                  <strong>{accountLabel}</strong>
                  <span className="media-badge">{avatarBadge}</span>
                </div>
                <p className="field__hint">
                  {tr('setAvatarFormatHint')}
                </p>
                {avatarError ? (
                  <p className="field__error" role="alert">
                    {avatarError}
                  </p>
                ) : null}
                {avatarBusy ? (
                  <div className="set-progress-wrap" role="status" aria-live="polite">
                    <div
                      className="media-progress"
                      role="progressbar"
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={avatarProgress}
                    >
                      <span
                        className="media-progress__bar"
                        style={{ width: `${avatarProgress}%` }}
                      />
                    </div>
                    <span className="field__hint">
                      {avatarLabel || tr('setUploading')} {avatarProgress}%
                    </span>
                  </div>
                ) : null}
                <div className="set-actions">
                  <label
                    className={`btn btn--secondary btn--sm${avatarBusy ? ' is-disabled' : ''}`}
                  >
                    <Icon name="upload" size={14} />
                    {profile.avatar ? tr('setChangeImage') : tr('setUploadImage')}
                    <input
                      id="avatar-file"
                      type="file"
                      accept={IMAGE_ACCEPT_ATTR}
                      className="visually-hidden"
                      disabled={avatarBusy}
                      onChange={(event) => {
                        const file = event.target.files?.[0];
                        void handleAvatarFile(file);
                        event.target.value = '';
                      }}
                    />
                  </label>
                  {profile.avatar ? (
                    <button
                      type="button"
                      className="btn btn--ghost btn--sm"
                      onClick={removeAvatar}
                      disabled={avatarBusy}
                    >
                      {tr('setRemove')}
                    </button>
                  ) : null}
                </div>
              </div>
            </div>
          </SettingsSection>

          {/* 3. Email */}
          <SettingsSection
            id="email"
            icon="envelope"
            title={tr('setEmailTitle')}
            hint={tr('setEmailHint')}
          >
            <div className="set-account-box set-account-box--column">
              <div className="set-kv">
                <span className="field__label">{tr('setAccountEmail')}</span>
                <div className="set-kv__value">
                  {account ? (
                    <>
                      <strong>{account.email}</strong>
                      <span
                        className={`tag${
                          sessionDetails?.emailConfirmed ? ' tag--green' : ''
                        }`}
                      >
                        {sessionDetails
                          ? sessionDetails.emailConfirmed
                            ? tr('setConfirmed')
                            : tr('setUnconfirmed')
                          : tr('setChecking')}
                      </span>
                    </>
                  ) : (
                    <span className="small">{tr('setNotSignedIn')}</span>
                  )}
                </div>
              </div>

              {!cloudReady ? (
                <p className="field__hint">
                  {tr('setSupabaseMissing')}
                </p>
              ) : account ? (
                <form className="set-email-form" onSubmit={submitEmailChange}>
                  <div className="field">
                    <label className="field__label" htmlFor="account-new-email">
                      {tr('setNewEmailLabel')}
                    </label>
                    <div className="set-inline">
                      <input
                        id="account-new-email"
                        type="email"
                        className="input"
                        value={newEmail}
                        onChange={(event) => setNewEmail(event.target.value)}
                        placeholder="yangi@example.com"
                        autoComplete="email"
                      />
                      <button
                        type="submit"
                        className="btn btn--secondary btn--sm"
                        disabled={emailBusy || !newEmail.trim()}
                      >
                        {emailBusy ? tr('setSending') : tr('setChange')}
                      </button>
                    </div>
                    {emailError ? (
                      <p className="field__error" role="alert">
                        {emailError}
                      </p>
                    ) : null}
                    {emailMessage ? (
                      <p className="set-success" role="status">
                        {emailMessage}
                      </p>
                    ) : null}
                    <span className="field__hint">
                      {tr('setEmailChangeHint')}
                    </span>
                  </div>
                </form>
              ) : (
                <p className="field__hint">
                  {tr('setChangeEmailPrefix')}{' '}
                  <Link to="/kirish" className="set-link">
                    {tr('setSignInLink')}
                  </Link>
                  .
                </p>
              )}
            </div>

            <div className="field">
              <label className="field__label" htmlFor="profile-email">
                {tr('setContactEmailLabel')}
              </label>
              <input
                id="profile-email"
                type="email"
                className={`input${profileTouched && contactEmailError ? ' input--error' : ''}`}
                value={draft.email}
                onChange={(event) => {
                  setProfileTouched(true);
                  setDraft((current) => ({ ...current, email: event.target.value }));
                }}
                placeholder="siz@example.com"
                autoComplete="email"
              />
              {profileTouched && contactEmailError ? (
                <span className="field__error">{contactEmailError}</span>
              ) : null}
              <span className="field__hint">
                {tr('setContactEmailHint')}
              </span>
            </div>
            <div className="set-actions">
              <button
                type="button"
                className="btn btn--sm"
                onClick={saveProfile}
                disabled={!profileDirty || saving}
              >
                {tr('setSaveEmail')}
              </button>
              {profileDirty ? (
                <span className="set-dirty">
                  <span className="status-dot" aria-hidden="true" />
                  {tr('setUnsaved')}
                </span>
              ) : null}
            </div>
          </SettingsSection>

          {/* 4. Language */}
          <SettingsSection
            id="language"
            icon="type"
            title={tr('setLanguageTitle')}
            hint={tr('setLanguageHint')}
          >
            <div className="set-choices" role="radiogroup" aria-label={tr('setLanguageGroup')}>
              {LANGUAGES.map((language) => {
                const active = settings.language === language.code;
                return (
                  <label
                    key={language.code}
                    className={`set-choice${active ? ' is-active' : ''}`}
                  >
                    <input
                      type="radio"
                      name="settings-language"
                      value={language.code}
                      checked={active}
                      onChange={() => applyLanguage(language.code)}
                    />
                    <span className="set-choice__body">
                      <span className="set-choice__top">
                        <strong>{language.label}</strong>
                        <span className="set-choice__code">{language.short}</span>
                      </span>
                      <span className="set-choice__hint">
                        {t(language.code, 'introOpen')} · {t(language.code, 'rsvpSend')}
                      </span>
                    </span>
                  </label>
                );
              })}
            </div>
            <p className="field__hint">
              {tr('setLanguageNote')}
            </p>
          </SettingsSection>

          {/* 5. Theme */}
          <SettingsSection
            id="theme"
            icon="palette"
            title={tr('setThemeTitle')}
            hint={tr('setThemeHint')}
          >
            <div className="set-choices set-choices--3" role="radiogroup" aria-label={tr('setThemeGroup')}>
              {THEMES.map((theme) => {
                const active = settings.theme === theme.id;
                return (
                  <label
                    key={theme.id}
                    className={`set-choice set-choice--theme${active ? ' is-active' : ''}`}
                  >
                    <input
                      type="radio"
                      name="settings-theme"
                      value={theme.id}
                      checked={active}
                      onChange={() => applyTheme(theme.id)}
                    />
                    <span className="set-choice__body">
                      <span
                        className={`set-swatch set-swatch--${theme.id}`}
                        aria-hidden="true"
                      >
                        <span />
                        <span />
                      </span>
                      <span className="set-choice__top">
                        <strong>{tr(theme.label)}</strong>
                      </span>
                      <span className="set-choice__hint">{tr(theme.hint)}</span>
                    </span>
                  </label>
                );
              })}
            </div>

            <hr className="rule" />

            <div className="set-grid-2">
              <div className="field">
                <label className="field__label" htmlFor="motion-setting">
                  {tr('setMotionLabel')}
                </label>
                <div className="select-wrap">
                  <select
                    id="motion-setting"
                    className="select"
                    value={settings.motion}
                    onChange={(event) =>
                      updateSettings({ motion: event.target.value as PlatformSettings['motion'] })
                    }
                  >
                    <option value="system">{tr('setMotionSystem')}</option>
                    <option value="reduced">{tr('setMotionReduced')}</option>
                    <option value="full">{tr('setMotionFull')}</option>
                  </select>
                </div>
                <span className="field__hint">
                  {tr('setMotionHint')}
                </span>
              </div>

              <div className="field">
                <label className="field__label" htmlFor="quality-setting">
                  {tr('setQualityLabel')}
                </label>
                <div className="select-wrap">
                  <select
                    id="quality-setting"
                    className="select"
                    value={settings.quality}
                    onChange={(event) =>
                      updateSettings({ quality: event.target.value as PlatformSettings['quality'] })
                    }
                  >
                    <option value="auto">{tr('setQualityAuto')}</option>
                    <option value="high">{tr('setQualityHigh')}</option>
                    <option value="balanced">{tr('setQualityBalanced')}</option>
                    <option value="battery">{tr('setQualityBattery')}</option>
                  </select>
                </div>
                <span className="field__hint">
                  {tr('setQualityHint')}
                </span>
              </div>
            </div>
          </SettingsSection>

          {/* 6. Notifications */}
          <SettingsSection
            id="notifications"
            icon="volume"
            title={tr('setNotifTitle')}
            hint={tr('setNotifHint')}
          >
            <div className="set-switches">
              <Switch
                id="notif-browser"
                checked={settings.notifications.browser}
                onChange={(checked) => void toggleBrowserNotifications(checked)}
                label={tr('setBrowserNotif')}
                hint={
                  notifPermission === 'unsupported'
                    ? tr('setNotifUnsupported')
                    : notifPermission === 'granted'
                      ? tr('setNotifGranted')
                      : notifPermission === 'denied'
                        ? tr('setNotifDenied')
                        : tr('setNotifPrompt')
                }
              />
              <div className="set-test-notify">
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  onClick={sendTestNotification}
                  disabled={!settings.notifications.browser}
                >
                  {tr('setTestNotify')}
                </button>
                {notifError ? (
                  <p className="field__error" role="alert">
                    {notifError}
                  </p>
                ) : null}
                {notifNotice ? (
                  <p className="set-success" role="status">
                    {notifNotice}
                  </p>
                ) : null}
              </div>
            </div>

            <hr className="rule" />

            <span className="field__label">{tr('setEmailNotifs')}</span>
            <div className="set-switches">
              {NOTIFICATION_ROWS.map((row) => (
                <Switch
                  key={row.key}
                  id={`notif-${row.key}`}
                  checked={settings.notifications[row.key]}
                  onChange={(checked) => updateNotifications({ [row.key]: checked })}
                  label={tr(row.title)}
                  hint={tr(row.hint)}
                />
              ))}
            </div>
            <p className="field__hint">
              {tr('setNotifServerHint')}
            </p>
          </SettingsSection>

          {/* 7. Security */}
          <SettingsSection
            id="security"
            icon="lock"
            title={tr('setSecurityTitle')}
            hint={tr('setSecurityHint')}
          >
            {account ? (
              <form className="set-password-form" onSubmit={submitPassword}>
                <div className="set-grid-2">
                  <div className="field set-grid-full">
                    <label className="field__label" htmlFor="current-password">
                      {tr('setCurrentPassword')}
                    </label>
                    <input
                      id="current-password"
                      type="password"
                      className="input"
                      value={currentPassword}
                      onChange={(event) => setCurrentPassword(event.target.value)}
                      autoComplete="current-password"
                    />
                  </div>
                  <div className="field">
                    <label className="field__label" htmlFor="new-password">
                      {tr('setNewPassword')}
                    </label>
                    <input
                      id="new-password"
                      type="password"
                      className="input"
                      value={newPassword}
                      onChange={(event) => setNewPassword(event.target.value)}
                      autoComplete="new-password"
                      placeholder={tr('setPasswordPlaceholder')}
                    />
                  </div>
                  <div className="field">
                    <label className="field__label" htmlFor="confirm-password">
                      {tr('setConfirmPassword')}
                    </label>
                    <input
                      id="confirm-password"
                      type="password"
                      className="input"
                      value={confirmPassword}
                      onChange={(event) => setConfirmPassword(event.target.value)}
                      autoComplete="new-password"
                    />
                  </div>
                </div>
                {passwordError ? (
                  <p className="field__error" role="alert">
                    {passwordError}
                  </p>
                ) : null}
                {passwordMessage ? (
                  <p className="set-success" role="status">
                    {passwordMessage}
                  </p>
                ) : null}
                <div className="set-actions">
                  <button type="submit" className="btn btn--sm" disabled={passwordBusy}>
                    {passwordBusy ? tr('setChanging') : tr('setChangePassword')}
                  </button>
                  <span className="field__hint">
                    {tr('setPasswordHint')}
                  </span>
                </div>
              </form>
            ) : (
              <div className="set-account-box set-account-box--column">
                <p className="small">
                  {tr('setPasswordLocalHint')}
                </p>
                <div className="set-actions">
                  <Link to="/kirish" className="btn btn--secondary btn--sm">
                    <Icon name="users" size={14} />
                    {tr('setSignIn')}
                  </Link>
                  <span className="field__hint">
                    {tr('setSignInHint')}
                  </span>
                </div>
              </div>
            )}

            <hr className="rule" />

            <div className="set-kv-grid">
              <div>
                <span className="field__label">{tr('setEmailStatus')}</span>
                <p className="small">
                  {account
                    ? sessionDetails?.emailConfirmed
                      ? tr('setConfirmed')
                      : sessionDetails
                        ? tr('setNotConfirmedYet')
                        : tr('setChecking')
                    : tr('setNoAccount')}
                </p>
              </div>
              <div>
                <span className="field__label">{tr('setProvider')}</span>
                <p className="small">{sessionDetails?.provider ?? (account ? '—' : tr('setLocal'))}</p>
              </div>
              <div>
                <span className="field__label">{tr('setAccessLabel')}</span>
                <p className="small">{tr('setAccessValue')}</p>
              </div>
            </div>

            <details className="set-diagnostics">
              <summary>{tr('setDiagnostics')}</summary>
              <div className="set-diagnostics__body">
                <dl className="settings-facts">
                  <div>
                    <dt>Endpoint</dt>
                    <dd>{aiConfig().endpoint}</dd>
                  </div>
                  <div>
                    <dt>Provayder</dt>
                    <dd>{aiStatus?.provider ?? '—'}</dd>
                  </div>
                  <div>
                    <dt>Model</dt>
                    <dd>{aiStatus?.model ?? '—'}</dd>
                  </div>
                  <div>
                    <dt>{tr('commonStatus')}</dt>
                    <dd>
                      {aiChecking
                        ? tr('setDiagWaiting')
                        : aiStatus?.available
                          ? tr('setDiagKeySet')
                          : (aiStatus?.reason ?? tr('setDiagNoResponse'))}
                    </dd>
                  </div>
                </dl>
                <div className="set-actions">
                  <button
                    type="button"
                    className="btn btn--secondary btn--sm"
                    onClick={refreshAi}
                    disabled={aiChecking}
                  >
                    {aiChecking ? tr('setChecking') : tr('setRecheck')}
                  </button>
                  <Link to="/admin" className="btn btn--ghost btn--sm">
                    <Icon name="lock" size={14} />
                    {tr('setAdminPanel')}
                  </Link>
                  <Link to="/shablonlar" className="btn btn--ghost btn--sm">
                    <Icon name="grid" size={14} />
                    {tr('setTemplatesLink')}
                  </Link>
                </div>
                <p className="field__hint">
                  {tr('setAiHint')}
                </p>
              </div>
            </details>
          </SettingsSection>

          {/* 8. Sessions */}
          <SettingsSection
            id="sessions"
            icon="laptop"
            title={tr('setSessionsTitle')}
            hint={tr('setSessionsHint')}
          >
            {!cloudReady ? (
              <div className="inline-notice">
                <Icon name="alert" size={15} />
                <span>
                  {tr('setSessionsNeedCloud')}
                </span>
              </div>
            ) : !account ? (
              <div className="set-account-box set-account-box--column">
                <p className="small">
                  {tr('setNoCloudSession')}
                </p>
                <div className="set-actions">
                  <Link to="/kirish" className="btn btn--secondary btn--sm">
                    Hisobga kirish
                  </Link>
                </div>
              </div>
            ) : sessionLoading && !sessionDetails ? (
              <p className="field__hint">{tr('setLoadingSession')}</p>
            ) : sessionDetails ? (
              <>
                <div className="set-session-card">
                  <div className="set-session-card__head">
                    <div>
                      <strong>
                        {sessionDetails.browser} · {sessionDetails.system}
                      </strong>
                      <span className="small">
                        {sessionDetails.device === 'mobile'
                          ? tr('setPhone')
                          : sessionDetails.device === 'tablet'
                            ? tr('setTablet')
                            : tr('setComputer')}
                      </span>
                    </div>
                    <span className="tag tag--green">
                      <span className="status-dot status-dot--live" aria-hidden="true" />
                      {tr('setCurrentSession')}
                    </span>
                  </div>
                  <dl className="set-kv-grid">
                    <div>
                      <dt>Email</dt>
                      <dd>{sessionDetails.email}</dd>
                    </div>
                    <div>
                      <dt>{tr('setAccountCreated')}</dt>
                      <dd>{formatDateTime(sessionDetails.createdAt, uiLanguage)}</dd>
                    </div>
                    <div>
                      <dt>{tr('setLastSignIn')}</dt>
                      <dd>{formatDateTime(sessionDetails.lastSignInAt, uiLanguage)}</dd>
                    </div>
                    <div>
                      <dt>{tr('setSessionExpires')}</dt>
                      <dd>{formatDateTime(sessionDetails.expiresAt, uiLanguage)}</dd>
                    </div>
                  </dl>
                </div>
                {sessionNotice ? (
                  <p className="set-success" role="status">
                    {sessionNotice}
                  </p>
                ) : null}
                <div className="set-actions">
                  <button
                    type="button"
                    className="btn btn--secondary btn--sm"
                    onClick={() => void refreshSession()}
                    disabled={sessionLoading}
                  >
                    {sessionLoading ? tr('setRefreshing') : tr('setRefreshSession')}
                  </button>
                  <button
                    type="button"
                    className="btn btn--danger-ghost btn--sm"
                    onClick={() => setGlobalSignOutOpen(true)}
                  >
                    {tr('setSignOutAll')}
                  </button>
                </div>
                <p className="field__hint">
                  {tr('setSessionsExtraHint')}
                </p>
              </>
            ) : (
              <p className="field__hint">{tr('setSessionNotFound')}</p>
            )}
          </SettingsSection>

          {/* 9. Export */}
          <SettingsSection
            id="export"
            icon="download"
            title={tr('setExportSectionTitle')}
            hint={tr('setExportHint')}
          >
            <div className="set-stats">
              <div className="set-stat">
                <span className="field__label">{tr('setProjectsLabel')}</span>
                <strong>{invitations.length}</strong>
              </div>
              <div className="set-stat">
                <span className="field__label">{tr('setGuestsLabel')}</span>
                <strong>{guestsCount}</strong>
              </div>
              <div className="set-stat">
                <span className="field__label">RSVP</span>
                <strong>{rsvpsCount}</strong>
              </div>
              <div className="set-stat">
                <span className="field__label">{tr('setViewsLabel')}</span>
                <strong>{viewsCount}</strong>
              </div>
              <div className="set-stat">
                <span className="field__label">Media</span>
                <strong>{assetCount}</strong>
              </div>
              <div className="set-stat">
                <span className="field__label">{tr('setStorageLabel')}</span>
                <strong>{usage.readable}</strong>
              </div>
            </div>
            {exportError ? (
              <p className="field__error" role="alert">
                {exportError}
              </p>
            ) : null}
            {exportMessage ? (
              <p className="set-success" role="status">
                {exportMessage}
              </p>
            ) : null}
            <div className="set-actions">
              <button
                type="button"
                className="btn btn--sm"
                onClick={() => void exportData()}
                disabled={exportBusy}
              >
                <Icon name="download" size={14} />
                {exportBusy ? tr('setPreparing') : tr('setDownloadJson')}
              </button>
              <span className="field__hint">
                {tr('setExportFileHint')}
              </span>
            </div>
          </SettingsSection>

          {/* 10. Danger */}
          <section
            id="danger"
            className="panel set-panel set-panel--danger"
            aria-labelledby="danger-title"
          >
            <header className="set-panel__head">
              <span className="set-panel__icon set-panel__icon--danger" aria-hidden="true">
                <Icon name="trash" size={17} />
              </span>
              <div>
                <h2 id="danger-title" className="set-panel__title">
                  {tr('setNavDanger')}
                </h2>
                <p className="set-panel__hint">
                  {tr('setDangerPanelHint')}
                </p>
              </div>
            </header>
            <div className="set-panel__body">
              <div className="set-danger-row">
                <div>
                  <strong>{tr('setResetLocalTitle')}</strong>
                  <p className="field__hint">
                    {fill(tr('setResetLocalHint'), { size: usage.readable })}
                  </p>
                </div>
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  onClick={() => {
                    setClearPhrase('');
                    setClearOpen(true);
                  }}
                >
                  {tr('setResetLocalAction')}
                </button>
              </div>

              <div className="set-danger-row">
                <div>
                  <strong>
                    {account
                      ? tr('setDeleteCloudTitle')
                      : tr('setDeleteLocalTitle')}
                  </strong>
                  <p className="field__hint">
                    {account
                      ? tr('setDeleteCloudHint')
                      : tr('setDeleteLocalHint')}
                  </p>
                </div>
                <button
                  type="button"
                  className="btn btn--danger btn--sm"
                  onClick={() => {
                    setDeleteError(null);
                    setDeletePhrase('');
                    setDeletePassword('');
                    setDeleteOpen(true);
                  }}
                >
                  {tr('setNavDanger')}
                </button>
              </div>
            </div>
          </section>

          <p className="set-foot-note">
            {tr('setFootNote')}
          </p>
        </div>
      </div>

      {/* Global sign-out confirmation */}
      <Modal
        open={globalSignOutOpen}
        onClose={() => {
          if (!globalSignOutBusy) setGlobalSignOutOpen(false);
        }}
        title={tr('setSignOutAll')}
        eyebrow={tr('setSecurityTitle')}
        size="sm"
        footer={
          <>
            <button
              type="button"
              className="btn btn--secondary btn--sm"
              onClick={() => setGlobalSignOutOpen(false)}
              disabled={globalSignOutBusy}
            >
              Bekor qilish
            </button>
            <button
              type="button"
              className="btn btn--danger btn--sm"
              onClick={() => void confirmGlobalSignOut()}
              disabled={globalSignOutBusy}
            >
              {globalSignOutBusy ? tr('setSigningOut') : tr('setSignOutConfirm')}
            </button>
          </>
        }
      >
        <p className="lede">
          {tr('setGlobalSignOutText')}
        </p>
      </Modal>

      {/* Clear workspace confirmation */}
      <Modal
        open={clearOpen}
        onClose={() => {
          if (!clearBusy) setClearOpen(false);
        }}
        title={tr('setResetTitle')}
        eyebrow={tr('setDangerEyebrow')}
        size="sm"
        footer={
          <>
            <button
              type="button"
              className="btn btn--secondary btn--sm"
              onClick={() => setClearOpen(false)}
              disabled={clearBusy}
            >
              Bekor qilish
            </button>
            <button
              type="button"
              className="btn btn--danger btn--sm"
              onClick={() => void confirmClearWorkspace()}
              disabled={!clearPhraseOk || clearBusy}
            >
              {clearBusy ? tr('setClearing') : tr('setResetAction')}
            </button>
          </>
        }
      >
        <div className="set-confirm">
          <p className="lede">
            {fill(tr('setClearText'), { projects: invitations.length, guests: guestsCount, rsvps: rsvpsCount })}
          </p>
          <div className="field">
            <label className="field__label" htmlFor="clear-phrase">
              {tr('setTypeToConfirm').replace('TOZALASH', '')}<code>TOZALASH</code>
            </label>
            <input
              id="clear-phrase"
              className="input"
              value={clearPhrase}
              onChange={(event) => setClearPhrase(event.target.value)}
              autoComplete="off"
              placeholder="TOZALASH"
            />
          </div>
        </div>
      </Modal>

      {/* Delete account confirmation */}
      <Modal
        open={deleteOpen}
        onClose={() => {
          if (!deleteBusy) setDeleteOpen(false);
        }}
        title={tr('setDangerTitle')}
        eyebrow={tr('setDangerEyebrow')}
        size="sm"
        footer={
          <>
            <button
              type="button"
              className="btn btn--secondary btn--sm"
              onClick={() => setDeleteOpen(false)}
              disabled={deleteBusy}
            >
              Bekor qilish
            </button>
            <button
              type="button"
              className="btn btn--danger btn--sm"
              onClick={() => void confirmDeleteAccount()}
              disabled={
                !deletePhraseOk ||
                deleteBusy ||
                (Boolean(account) && deletePassword.trim().length === 0)
              }
            >
              {deleteBusy ? tr('setDeleting') : tr('setDeleteForever')}
            </button>
          </>
        }
      >
        <div className="set-confirm">
          <p className="lede">
            {account
              ? tr('setDeleteCloudText')
              : tr('setDeleteLocalText')}
          </p>
          {account ? (
            <div className="field">
              <label className="field__label" htmlFor="delete-password">
                {tr('setDeletePasswordLabel')}
              </label>
              <input
                id="delete-password"
                type="password"
                className="input"
                value={deletePassword}
                onChange={(event) => setDeletePassword(event.target.value)}
                autoComplete="current-password"
              />
            </div>
          ) : null}
          <div className="field">
            <label className="field__label" htmlFor="delete-phrase">
              {tr('setTypeToConfirm').replace('O‘CHIRISH', '')}<code>O‘CHIRISH</code>
            </label>
            <input
              id="delete-phrase"
              className="input"
              value={deletePhrase}
              onChange={(event) => setDeletePhrase(event.target.value)}
              autoComplete="off"
              placeholder="O‘CHIRISH"
            />
          </div>
          {deleteError ? (
            <p className="field__error" role="alert">
              {deleteError}
            </p>
          ) : null}
          {account ? (
            <p className="field__hint">
              {tr('setDeleteMigrationHint')}
            </p>
          ) : null}
        </div>
      </Modal>
    </>
  );
}
