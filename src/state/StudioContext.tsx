import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type {
  Category,
  Guest,
  Invitation,
  PersistedState,
  PlatformSettings,
  Rsvp,
  Template,
  ViewRecord,
  WorkspaceProfile,
} from '../lib/types';
import { StorageError, clearState, emptyState, loadState, saveState } from '../lib/storage';
import {
  AppError,
  authErrorMessage,
  getErrorMessage,
  isOnline,
  reportError,
} from '../lib/errors';
import { applyThemePreference } from '../lib/theme';
import { readLanguage, storeLanguage } from '../lib/i18n';
import {
  createInvitation as buildInvitation,
  newGuest,
  newGuestToken,
} from '../lib/invitation';
import { CATEGORIES, TEMPLATES } from '../lib/templates/catalog';
import { appendVersion, createSnapshot, nextPublishVersion } from '../lib/publish';
import { uid, uniqueSlug } from '../lib/id';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  fetchOwnRecords,
  listOwnInvitations as listRemoteInvitations,
  pushGuests as pushRemoteGuests,
  pushInvitation as pushRemoteInvitation,
  removeRemoteGuest,
  removeRemoteInvitation,
  type OwnRecords,
} from '../lib/remote';

export interface CloudAccount {
  id: string;
  email: string;
}

/** Result of the last server read for one invitation. */
export interface RecordSyncState {
  busy: boolean;
  /** Non-null only when the server answered with an error. */
  error: string | null;
  /** ISO time of the last successful read; null when never synced. */
  at: string | null;
  /** True when the 500-view response cap was reached. */
  viewsCapped: boolean;
}

/**
 * Replaces the local copy of views and answers with the rows the server
 * actually has, and merges guests by their personal token so a door check-in
 * made on this device is not lost. Nothing is invented: an empty answer means
 * the server has no rows.
 */
function mergeOwnRecords(invitation: Invitation, records: OwnRecords): Invitation {
  const localByToken = new Map(invitation.guests.map((guest) => [guest.token, guest]));
  const remoteGuestToLocal = new Map<string, string>();

  const guests: Guest[] = records.guests.map((row) => {
    const local = localByToken.get(row.token);
    const localId = local?.id ?? row.id;
    remoteGuestToLocal.set(row.id, localId);
    return {
      id: localId,
      token: row.token,
      name: row.name,
      group: row.group_name,
      seats: row.seats,
      createdAt: local?.createdAt ?? row.created_at,
      checkedInAt: local?.checkedInAt ?? null,
      remoteId: row.id,
    };
  });
  const remoteTokens = new Set(records.guests.map((row) => row.token));
  const notOnServer = invitation.guests.filter((guest) => !remoteTokens.has(guest.token));

  const views: ViewRecord[] = records.views.map((row) => ({
    id: `v_${row.id}`,
    at: row.viewed_at,
    device: row.device,
    guestId: row.guest_id ? (remoteGuestToLocal.get(row.guest_id) ?? null) : null,
    visitorId: row.viewer_key ?? undefined,
  }));

  const rsvps: Rsvp[] = records.rsvps.map((row) => ({
    id: `r_${row.id}`,
    invitationId: invitation.id,
    guestId: row.guest_id ? (remoteGuestToLocal.get(row.guest_id) ?? null) : null,
    name: row.name,
    answer: row.answer,
    seats: row.seats,
    message: row.message,
    createdAt: row.created_at,
  }));
  const serverKeys = new Set(rsvps.map((rsvp) => rsvp.guestId ?? rsvp.name.trim().toLowerCase()));
  const localOnly = invitation.rsvps.filter(
    (rsvp) => !serverKeys.has(rsvp.guestId ?? rsvp.name.trim().toLowerCase()),
  );

  return {
    ...invitation,
    guests: [...guests, ...notOnServer],
    views: views.slice(0, 500),
    rsvps: [...rsvps, ...localOnly].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    ),
  };
}

interface StudioContextValue {
  state: PersistedState;
  storageError: StorageError | null;
  saving: boolean;
  lastSavedAt: string | null;
  /** Writes the current workspace to storage right now (manual save). */
  saveNow: () => void;
  invitations: Invitation[];
  favorites: string[];
  categories: Category[];
  templates: Template[];
  archivedTemplates: string[];
  settings: PlatformSettings;
  profile: WorkspaceProfile;
  createInvitation: (template: Template) => Invitation;
  updateInvitation: (id: string, updater: (invitation: Invitation) => Invitation) => void;
  deleteInvitation: (id: string) => void;
  duplicateInvitation: (id: string) => Invitation | null;
  setStatus: (id: string, status: 'draft' | 'published') => void;
  toggleFavorite: (id: string) => void;
  addGuest: (invitationId: string, input: { name: string; group: string; seats: number }) => Guest;
  removeGuest: (invitationId: string, guestId: string) => void;
  setGuestCheckIn: (invitationId: string, guestId: string, checkedIn: boolean) => void;
  recordRsvp: (invitationId: string, input: Omit<Rsvp, 'id' | 'createdAt' | 'invitationId'>) => void;
  recordView: (invitationId: string, view: Omit<ViewRecord, 'id' | 'at'>) => void;
  /** Real server rows for one owned invitation, keyed by local invitation id. */
  recordSync: Record<string, RecordSyncState>;
  /** Reads views, answers and guests from the server (RLS: owner only). */
  syncRecords: (invitationId: string) => Promise<string | null>;
  updateProfile: (patch: Partial<WorkspaceProfile>) => void;
  updateSettings: (patch: Partial<PlatformSettings>) => void;
  toggleArchivedTemplate: (templateId: string) => void;
  addCustomTemplate: (template: Template) => void;
  addCategory: (category: Category) => void;
  updateCategory: (id: string, patch: { name?: string; description?: string }) => void;
  dismissStorageError: () => void;
  findInvitation: (idOrSlug: string) => Invitation | undefined;
  /** Hosted account (Supabase auth), null when signed out. */
  account: CloudAccount | null;
  cloudReady: boolean;
  cloudBusy: boolean;
  cloudNote: string | null;
  signIn: (email: string, password: string) => Promise<string | null>;
  signUp: (email: string, password: string, fullName: string) => Promise<string | null>;
  signOut: () => Promise<void>;
  /** Ends every Supabase session for this account (all devices). */
  signOutEverywhere: () => Promise<string | null>;
  /** Clears the local workspace and media references without a page reload. */
  resetWorkspace: () => void;
  pushToCloud: (
    invitationId: string,
    /** Publish immediately without waiting for the debounced state commit. */
    overrides?: Partial<Invitation>,
  ) => Promise<string | null>;
  pullFromCloud: () => Promise<string | null>;
  clearCloudNote: () => void;
}

const StudioContext = createContext<StudioContextValue | null>(null);

export function StudioProvider({ children }: { children: ReactNode }) {
  const initial = useMemo(() => loadState(), []);
  const [state, setState] = useState<PersistedState>(initial.state);
  // The loaded snapshot is already in storage: do not rewrite it until the
  // workspace actually changes, so a corrupt/unreadable payload is not
  // silently overwritten before the user sees the notice.
  const savedStateRef = useRef(initial.state);
  const [storageError, setStorageError] = useState<StorageError | null>(initial.error);

  useEffect(() => {
    if (initial.error) {
      reportError(initial.error, { area: 'storage', action: 'load' });
    }
  }, [initial.error]);
  const [saving, setSaving] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const timer = useRef<number | null>(null);
  const stateRef = useRef(state);
  stateRef.current = state;

  const [account, setAccount] = useState<CloudAccount | null>(null);
  const [cloudBusy, setCloudBusy] = useState(false);
  const [recordSync, setRecordSync] = useState<Record<string, RecordSyncState>>({});

  const noteRecordError = useCallback((invitationId: string, error: string | null, at?: string) => {
    setRecordSync((current) => ({
      ...current,
      [invitationId]: {
        busy: false,
        error,
        at: at ?? current[invitationId]?.at ?? null,
        viewsCapped: current[invitationId]?.viewsCapped ?? false,
      },
    }));
  }, []);
  const [cloudNote, setCloudNote] = useState<string | null>(null);

  useEffect(() => {
    if (!supabase) return;
    let active = true;
    void supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!active) return;
        const user = data.session?.user;
        setAccount(user ? { id: user.id, email: user.email ?? '' } : null);
      })
      .catch((error: unknown) => {
        // A failed session restore must not break the local workspace.
        if (active) setAccount(null);
        reportError(error, { area: 'auth', action: 'restore-session' });
      });
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      const user = session?.user;
      setAccount(user ? { id: user.id, email: user.email ?? '' } : null);
    });
    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    if (!supabase) return 'Supabase sozlanmagan.';
    if (!isOnline()) return getErrorMessage(new AppError('offline'));
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      return error ? authErrorMessage(error, { area: 'auth', action: 'sign-in' }) : null;
    } catch (error) {
      return getErrorMessage(error, 'Hisobga kirib bo‘lmadi. Qayta urinib ko‘ring.');
    }
  }, []);

  const signUp = useCallback(async (email: string, password: string, fullName: string) => {
    if (!supabase) return 'Supabase sozlanmagan.';
    if (!isOnline()) return getErrorMessage(new AppError('offline'));
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName } },
      });
      if (error) return authErrorMessage(error, { area: 'auth', action: 'sign-up' });
      if (!data.session) {
        setCloudNote('Tasdiqlash havolasi emailingizga yuborildi. Havolani bosgach kiring.');
      }
      return null;
    } catch (error) {
      return getErrorMessage(error, 'Ro‘yxatdan o‘tib bo‘lmadi. Qayta urinib ko‘ring.');
    }
  }, []);

  const signOut = useCallback(async () => {
    if (!supabase) return;
    try {
      await supabase.auth.signOut();
    } catch (error) {
      // Local sign-out still succeeds when the network is down.
      reportError(error, { area: 'auth', action: 'sign-out' });
    }
    setAccount(null);
    setCloudNote(null);
  }, []);

  const signOutEverywhere = useCallback(async () => {
    if (!supabase) return 'Supabase sozlanmagan.';
    if (!isOnline()) return getErrorMessage(new AppError('offline'));
    try {
      const { error } = await supabase.auth.signOut({ scope: 'global' });
      if (error) return authErrorMessage(error, { area: 'auth', action: 'sign-out-everywhere' });
      setAccount(null);
      setCloudNote(null);
      return null;
    } catch (error) {
      return getErrorMessage(error, 'Barcha qurilmalardan chiqib bo‘lmadi.');
    }
  }, []);

  const skipUnloadSave = useRef(false);
  const resetInProgress = useRef(false);

  const resetWorkspace = useCallback(() => {
    if (timer.current !== null) {
      window.clearTimeout(timer.current);
      timer.current = null;
    }
    skipUnloadSave.current = true;
    resetInProgress.current = true;
    const fresh = emptyState();
    stateRef.current = fresh;
    setState(fresh);
    clearState();
    setStorageError(null);
    setSaving(false);
    setLastSavedAt(null);
  }, []);

  /** Uploads one invitation (and its guest links) to the hosted database. */
  const pushToCloud = useCallback(
    async (invitationId: string, overrides?: Partial<Invitation>) => {
      if (!supabase) return 'Supabase sozlanmagan.';
      if (!account) return 'Avval hisobingizga kiring.';
      if (!isOnline()) return getErrorMessage(new AppError('offline'));
      const invitation = stateRef.current.invitations.find(
        (item) => item.id === invitationId,
      );
      if (!invitation) return 'Loyiha topilmadi.';
      const target = { ...invitation, ...overrides };
      setCloudBusy(true);
      try {
        const remoteId = await pushRemoteInvitation(target, account.id);
        await pushRemoteGuests(remoteId, target.guests);
        setState((current) => ({
          ...current,
          invitations: current.invitations.map((item) =>
            item.id === invitationId ? { ...item, remoteId } : item,
          ),
        }));
        setCloudNote('Bulutga saqlandi — havola boshqa qurilmada ham ochiladi.');
        return null;
      } catch (error) {
        const message = getErrorMessage(error, 'Bulutga saqlanmadi.');
        setCloudNote(message);
        return message;
      } finally {
        setCloudBusy(false);
      }
    },
    [account],
  );

  /** Pulls the account's invitations; local guests/RSVP/views are preserved. */
  const pullFromCloud = useCallback(async () => {
    if (!supabase) return 'Supabase sozlanmagan.';
    if (!account) return 'Avval hisobingizga kiring.';
    if (!isOnline()) return getErrorMessage(new AppError('offline'));
    setCloudBusy(true);
    try {
      const remote = await listRemoteInvitations();
      setState((current) => {
        const localBySlug = new Map(current.invitations.map((item) => [item.slug, item]));
        const merged = remote.map((item) => {
          const local = localBySlug.get(item.slug);
          return local
            ? {
                ...item,
                id: local.id,
                guests: local.guests,
                rsvps: local.rsvps,
                views: local.views,
              }
            : item;
        });
        const remoteSlugs = new Set(remote.map((item) => item.slug));
        return {
          ...current,
          invitations: [
            ...merged,
            ...current.invitations.filter((item) => !remoteSlugs.has(item.slug)),
          ],
        };
      });
      setCloudNote(`${remote.length} ta taklifnoma bulutdan olindi.`);
      return null;
    } catch (error) {
      const message = getErrorMessage(error, 'Bulutdan olinmadi.');
      setCloudNote(message);
      return message;
    } finally {
      setCloudBusy(false);
    }
  }, [account]);

  const clearCloudNote = useCallback(() => setCloudNote(null), []);

  /**
   * Reads the real analytics of one invitation from the server. The owner's RLS
   * policy returns only their rows; a guest cannot call this for someone else.
   */
  const syncRecords = useCallback(
    async (invitationId: string) => {
      if (!supabase) return 'Supabase sozlanmagan.';
      if (!account) return 'Server ma’lumotlari uchun hisobingizga kiring.';
      if (!isOnline()) {
        const offlineMessage = getErrorMessage(new AppError('offline'));
        noteRecordError(invitationId, offlineMessage);
        return offlineMessage;
      }
      const invitation = stateRef.current.invitations.find((item) => item.id === invitationId);
      if (!invitation) return 'Loyiha topilmadi.';
      if (!invitation.remoteId) return 'Bu loyiha hali bulutga yuborilmagan.';
      const remoteId = invitation.remoteId;
      setRecordSync((current) => ({
        ...current,
        [invitationId]: {
          busy: true,
          error: null,
          at: current[invitationId]?.at ?? null,
          viewsCapped: current[invitationId]?.viewsCapped ?? false,
        },
      }));
      try {
        const records = await fetchOwnRecords(remoteId);
        setState((current) => ({
          ...current,
          invitations: current.invitations.map((item) =>
            item.id === invitationId ? mergeOwnRecords(item, records) : item,
          ),
        }));
        setRecordSync((current) => ({
          ...current,
          [invitationId]: {
            busy: false,
            error: null,
            at: new Date().toISOString(),
            viewsCapped: records.viewsCapped,
          },
        }));
        return null;
      } catch (error) {
        const message = getErrorMessage(error, 'Server ma’lumotlari olinmadi.');
        noteRecordError(invitationId, message);
        return message;
      }
    },
    [account, noteRecordError],
  );

  // Theme preference is applied to the whole document; `system` follows the OS.
  useEffect(() => {
    const preference = state.settings.theme ?? 'system';
    const apply = () => {
      applyThemePreference(preference);
    };
    apply();
    if (preference !== 'system' || typeof window === 'undefined') return;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    media.addEventListener('change', apply);
    return () => media.removeEventListener('change', apply);
  }, [state.settings.theme]);

  // On first use, seed the guest-page language from the saved account preference.
  useEffect(() => {
    if (!readLanguage()) storeLanguage(stateRef.current.settings.language);
  }, []);

  // Debounced autosave: every mutation reaches storage ~450 ms after typing stops.
  useEffect(() => {
    if (resetInProgress.current) return;
    if (state === savedStateRef.current) return;
    if (timer.current !== null) window.clearTimeout(timer.current);
    setSaving(true);
    timer.current = window.setTimeout(() => {
      try {
        saveState(state);
        savedStateRef.current = state;
        setLastSavedAt(new Date().toISOString());
        setStorageError(null);
      } catch (error) {
        reportError(error, { area: 'storage', action: 'autosave' });
        setStorageError(
          error instanceof StorageError
            ? error
            : new StorageError('unavailable', getErrorMessage(error, 'Saqlashda xatolik.')),
        );
      } finally {
        setSaving(false);
      }
    }, 450);
    return () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    };
  }, [state]);

  useEffect(() => {
    const handler = (event: BeforeUnloadEvent) => {
      if (skipUnloadSave.current) {
        skipUnloadSave.current = false;
        return;
      }
      if (state === savedStateRef.current) return;
      try {
        saveState(state);
        savedStateRef.current = state;
      } catch {
        event.preventDefault();
      }
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [state]);

  /** Manual save: skips the debounce and reports the result at once. */
  const saveNow = useCallback(() => {
    if (timer.current !== null) window.clearTimeout(timer.current);
    try {
      saveState(stateRef.current);
      savedStateRef.current = stateRef.current;
      setLastSavedAt(new Date().toISOString());
      setStorageError(null);
    } catch (error) {
      reportError(error, { area: 'storage', action: 'manual-save' });
      setStorageError(
        error instanceof StorageError
          ? error
          : new StorageError('unavailable', getErrorMessage(error, 'Saqlashda xatolik.')),
      );
    } finally {
      setSaving(false);
    }
  }, []);

  const updateInvitation = useCallback(
    (id: string, updater: (invitation: Invitation) => Invitation) => {
      setState((current) => ({
        ...current,
        invitations: current.invitations.map((invitation) =>
          invitation.id === id
            ? { ...updater(invitation), updatedAt: new Date().toISOString() }
            : invitation,
        ),
      }));
    },
    [],
  );

  const createInvitation = useCallback((template: Template) => {
    const invitation = buildInvitation(template, true);
    setState((current) => ({ ...current, invitations: [invitation, ...current.invitations] }));
    return invitation;
  }, []);

  const deleteInvitation = useCallback(
    (id: string) => {
      const invitation = stateRef.current.invitations.find((item) => item.id === id);
      setState((current) => ({
        ...current,
        invitations: current.invitations.filter((item) => item.id !== id),
        favorites: current.favorites.filter((favorite) => favorite !== id),
      }));
      // A hosted project must not come back on the next cloud pull.
      if (supabase && account && invitation?.remoteId) {
        void removeRemoteInvitation(invitation.remoteId).catch((error) => {
          setCloudNote(`Loyiha bulutdan o‘chirilmadi: ${getErrorMessage(error)}`);
        });
      }
    },
    [account],
  );

  const duplicateInvitation = useCallback((id: string) => {
    const current = stateRef.current;
    const source = current.invitations.find((invitation) => invitation.id === id);
    if (!source) return null;
    const now = new Date().toISOString();
    const copy: Invitation = {
      ...source,
      // The copy is a new project: it has no cloud row yet, and every guest
      // link gets a fresh token so it cannot overwrite or resolve to a guest
      // of the original invitation.
      remoteId: undefined,
      id: uid('inv_'),
      slug: uniqueSlug(`${source.content.firstName} ${source.content.secondName} nusxa`),
      title: `${source.title} (nusxa)`,
      status: 'draft',
      publishedAt: null,
      archivedAt: null,
      createdAt: now,
      updatedAt: now,
      rsvps: [],
      views: [],
      guests: source.guests.map((guest) => ({
        ...guest,
        id: uid('g_'),
        token: newGuestToken(),
        remoteId: undefined,
        checkedInAt: null,
      })),
    };
    setState((latest) => ({ ...latest, invitations: [copy, ...latest.invitations] }));
    return copy;
  }, []);

  const setStatus = useCallback((id: string, status: 'draft' | 'published') => {
    setState((current) => ({
      ...current,
      invitations: current.invitations.map((invitation) => {
        if (invitation.id !== id) return invitation;
        const updatedAt = new Date().toISOString();
        if (status !== 'published') {
          return { ...invitation, status, publishedAt: null, updatedAt };
        }
        // Publishing freezes the selected design (template, layout, palette,
        // sections, custom controls) in a snapshot that the public page reads.
        const version = nextPublishVersion(invitation, invitation.slug);
        const snapshot = createSnapshot(invitation, invitation.slug, version, updatedAt);
        return {
          ...invitation,
          status,
          publishedAt: updatedAt,
          publishedSnapshot: snapshot,
          revision: version,
          versions: appendVersion(invitation, {
            version,
            publishedAt: updatedAt,
            title: invitation.title,
            slug: invitation.slug,
          }),
          updatedAt,
        };
      }),
    }));
  }, []);

  const toggleFavorite = useCallback((id: string) => {
    setState((current) => ({
      ...current,
      favorites: current.favorites.includes(id)
        ? current.favorites.filter((favorite) => favorite !== id)
        : [...current.favorites, id],
    }));
  }, []);

  const addGuest = useCallback(
    (invitationId: string, input: { name: string; group: string; seats: number }) => {
      const guest = newGuest(input.name, input.group, input.seats);
      setState((current) => ({
        ...current,
        invitations: current.invitations.map((invitation) =>
          invitation.id === invitationId
            ? {
                ...invitation,
                guests: [...invitation.guests, guest],
                updatedAt: new Date().toISOString(),
              }
            : invitation,
        ),
      }));
      // A personal link only works on another phone when the guest row is on
      // the server. RLS allows this insert because the invitation is the user's.
      const invitation = stateRef.current.invitations.find((item) => item.id === invitationId);
      if (supabase && account && invitation?.remoteId) {
        void pushRemoteGuests(invitation.remoteId, [...invitation.guests, guest]).catch((error) => {
          noteRecordError(invitationId, getErrorMessage(error, 'Mehmon bulutga yuborilmadi.'));
        });
      }
      return guest;
    },
    [account, noteRecordError],
  );

  const removeGuest = useCallback(
    (invitationId: string, guestId: string) => {
      const invitation = stateRef.current.invitations.find((item) => item.id === invitationId);
      const removed = invitation?.guests.find((guest) => guest.id === guestId);
      setState((current) => ({
        ...current,
        invitations: current.invitations.map((item) =>
          item.id === invitationId
            ? {
                ...item,
                guests: item.guests.filter((guest) => guest.id !== guestId),
                rsvps: item.rsvps.filter((rsvp) => rsvp.guestId !== guestId),
              }
            : item,
        ),
      }));
      if (supabase && account && invitation?.remoteId && removed) {
        void removeRemoteGuest(invitation.remoteId, removed.token).catch((error) => {
          noteRecordError(invitationId, getErrorMessage(error, 'Mehmon serverdan o‘chirilmadi.'));
        });
      }
    },
    [account, noteRecordError],
  );

  /** Door check-in: marks a guest as arrived, or undoes it. */
  const setGuestCheckIn = useCallback(
    (invitationId: string, guestId: string, checkedIn: boolean) => {
      setState((current) => ({
        ...current,
        invitations: current.invitations.map((invitation) =>
          invitation.id === invitationId
            ? {
                ...invitation,
                guests: invitation.guests.map((guest) =>
                  guest.id === guestId
                    ? { ...guest, checkedInAt: checkedIn ? new Date().toISOString() : null }
                    : guest,
                ),
                updatedAt: new Date().toISOString(),
              }
            : invitation,
        ),
      }));
    },
    [],
  );

  const recordRsvp = useCallback(
    (invitationId: string, input: Omit<Rsvp, 'id' | 'createdAt' | 'invitationId'>) => {
      const rsvp: Rsvp = {
        ...input,
        id: `rsvp_${Math.random().toString(36).slice(2, 10)}`,
        invitationId,
        createdAt: new Date().toISOString(),
      };
      // One answer per guest. A personal link is matched by guest id; a guest
      // without a link is matched by name, so changing an answer replaces the
      // old one instead of counting twice in the host's list.
      const key = rsvp.guestId ?? rsvp.name.trim().toLowerCase();
      setState((current) => ({
        ...current,
        invitations: current.invitations.map((invitation) =>
          invitation.id === invitationId
            ? {
                ...invitation,
                rsvps: [
                  rsvp,
                  ...invitation.rsvps.filter((existing) => {
                    const existingKey =
                      existing.guestId ?? existing.name.trim().toLowerCase();
                    return existingKey !== key;
                  }),
                ],
              }
            : invitation,
        ),
      }));
    },
    [],
  );

  const recordView = useCallback((invitationId: string, view: Omit<ViewRecord, 'id' | 'at'>) => {
    setState((current) => ({
      ...current,
      invitations: current.invitations.map((invitation) =>
        invitation.id === invitationId
          ? {
              ...invitation,
              views: [
                {
                  id: `v_${Math.random().toString(36).slice(2, 10)}`,
                  at: new Date().toISOString(),
                  device: view.device,
                  guestId: view.guestId,
                  visitorId: view.visitorId,
                },
                ...invitation.views,
              ].slice(0, 500),
            }
          : invitation,
      ),
    }));
  }, []);

  const updateProfile = useCallback((patch: Partial<WorkspaceProfile>) => {
    setState((current) => ({ ...current, profile: { ...current.profile, ...patch } }));
  }, []);

  const updateSettings = useCallback((patch: Partial<PlatformSettings>) => {
    setState((current) => ({ ...current, settings: { ...current.settings, ...patch } }));
  }, []);

  const toggleArchivedTemplate = useCallback((templateId: string) => {
    setState((current) => ({
      ...current,
      archivedTemplates: current.archivedTemplates.includes(templateId)
        ? current.archivedTemplates.filter((id) => id !== templateId)
        : [...current.archivedTemplates, templateId],
    }));
  }, []);

  const addCustomTemplate = useCallback((template: Template) => {
    setState((current) => ({
      ...current,
      customTemplates: [...(current.customTemplates ?? []), template],
    }));
  }, []);

  const addCategory = useCallback((category: Category) => {
    setState((current) => ({
      ...current,
      customCategories: [...current.customCategories, category],
    }));
  }, []);

  const dismissStorageError = useCallback(() => setStorageError(null), []);

  const updateCategory = useCallback(
    (id: string, patch: { name?: string; description?: string }) => {
      setState((current) => ({
        ...current,
        customCategories: current.customCategories.map((category) =>
          category.id === id ? { ...category, ...patch } : category,
        ),
        categoryOverrides: {
          ...current.categoryOverrides,
          [id]: { ...current.categoryOverrides[id], ...patch },
        },
      }));
    },
    [],
  );

  const findInvitation = useCallback(
    (idOrSlug: string) =>
      state.invitations.find(
        (invitation) => invitation.id === idOrSlug || invitation.slug === idOrSlug,
      ),
    [state.invitations],
  );

  const templates = useMemo(
    () => [
      ...TEMPLATES.filter((template) => !state.archivedTemplates.includes(template.id)),
      ...(state.customTemplates ?? []),
    ],
    [state.archivedTemplates, state.customTemplates],
  );

  const categories = useMemo(
    () =>
      [...CATEGORIES, ...state.customCategories]
        .map((category) => ({ ...category, ...state.categoryOverrides[category.id] }))
        .sort((a, b) => a.order - b.order),
    [state.customCategories, state.categoryOverrides],
  );

  const value = useMemo<StudioContextValue>(
    () => ({
      state,
      storageError,
      saving,
      lastSavedAt,
      saveNow,
      invitations: state.invitations,
      favorites: state.favorites,
      categories,
      templates,
      archivedTemplates: state.archivedTemplates,
      settings: state.settings,
      profile: state.profile,
      createInvitation,
      updateInvitation,
      deleteInvitation,
      duplicateInvitation,
      setStatus,
      toggleFavorite,
      addGuest,
      removeGuest,
      setGuestCheckIn,
      recordRsvp,
      recordView,
      recordSync,
      syncRecords,
      updateProfile,
      updateSettings,
      toggleArchivedTemplate,
      addCustomTemplate,
      addCategory,
      updateCategory,
      dismissStorageError,
      findInvitation,
      account,
      cloudReady: isSupabaseConfigured,
      cloudBusy,
      cloudNote,
      signIn,
      signUp,
      signOut,
      signOutEverywhere,
      resetWorkspace,
      pushToCloud,
      pullFromCloud,
      clearCloudNote,
    }),
    [
      state,
      storageError,
      saving,
      lastSavedAt,
      saveNow,
      categories,
      templates,
      createInvitation,
      updateInvitation,
      deleteInvitation,
      duplicateInvitation,
      setStatus,
      toggleFavorite,
      addGuest,
      removeGuest,
      setGuestCheckIn,
      recordRsvp,
      recordView,
      recordSync,
      syncRecords,
      updateProfile,
      updateSettings,
      toggleArchivedTemplate,
      addCustomTemplate,
      addCategory,
      updateCategory,
      dismissStorageError,
      findInvitation,
      account,
      cloudBusy,
      cloudNote,
      signIn,
      signUp,
      signOut,
      signOutEverywhere,
      resetWorkspace,
      pushToCloud,
      pullFromCloud,
      clearCloudNote,
    ],
  );

  return <StudioContext.Provider value={value}>{children}</StudioContext.Provider>;
}

export function useStudio(): StudioContextValue {
  const context = useContext(StudioContext);
  if (!context) throw new Error('useStudio must be used inside <StudioProvider>.');
  return context;
}
