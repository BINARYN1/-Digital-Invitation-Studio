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
import { StorageError, loadState, saveState } from '../lib/storage';
import { createInvitation as buildInvitation, newGuest } from '../lib/invitation';
import { CATEGORIES, TEMPLATES } from '../lib/templates/catalog';
import { uid, uniqueSlug } from '../lib/id';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  listOwnInvitations as listRemoteInvitations,
  pushGuests as pushRemoteGuests,
  pushInvitation as pushRemoteInvitation,
} from '../lib/remote';

export interface CloudAccount {
  id: string;
  email: string;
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
  updateProfile: (patch: Partial<WorkspaceProfile>) => void;
  updateSettings: (patch: Partial<PlatformSettings>) => void;
  toggleArchivedTemplate: (templateId: string) => void;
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
  const [storageError, setStorageError] = useState<StorageError | null>(initial.error);
  const [saving, setSaving] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const timer = useRef<number | null>(null);
  const stateRef = useRef(state);
  stateRef.current = state;

  const [account, setAccount] = useState<CloudAccount | null>(null);
  const [cloudBusy, setCloudBusy] = useState(false);
  const [cloudNote, setCloudNote] = useState<string | null>(null);

  useEffect(() => {
    if (!supabase) return;
    let active = true;
    void supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      const user = data.session?.user;
      setAccount(user ? { id: user.id, email: user.email ?? '' } : null);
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
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return error ? error.message : null;
  }, []);

  const signUp = useCallback(async (email: string, password: string, fullName: string) => {
    if (!supabase) return 'Supabase sozlanmagan.';
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    });
    if (error) return error.message;
    if (!data.session) {
      setCloudNote('Tasdiqlash havolasi emailingizga yuborildi. Havolani bosgach kiring.');
    }
    return null;
  }, []);

  const signOut = useCallback(async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setAccount(null);
    setCloudNote(null);
  }, []);

  /** Uploads one invitation (and its guest links) to the hosted database. */
  const pushToCloud = useCallback(
    async (invitationId: string, overrides?: Partial<Invitation>) => {
      if (!supabase) return 'Supabase sozlanmagan.';
      if (!account) return 'Avval hisobingizga kiring.';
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
        const message = error instanceof Error ? error.message : 'Bulutga saqlanmadi.';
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
      const message = error instanceof Error ? error.message : 'Bulutdan olinmadi.';
      setCloudNote(message);
      return message;
    } finally {
      setCloudBusy(false);
    }
  }, [account]);

  const clearCloudNote = useCallback(() => setCloudNote(null), []);

  // Debounced autosave: every mutation reaches storage ~450 ms after typing stops.
  useEffect(() => {
    if (timer.current !== null) window.clearTimeout(timer.current);
    setSaving(true);
    timer.current = window.setTimeout(() => {
      try {
        saveState(state);
        setLastSavedAt(new Date().toISOString());
        setStorageError(null);
      } catch (error) {
        setStorageError(
          error instanceof StorageError ? error : new StorageError('unavailable', 'Saqlashda xatolik.'),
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
      try {
        saveState(state);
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
      setLastSavedAt(new Date().toISOString());
      setStorageError(null);
    } catch (error) {
      setStorageError(
        error instanceof StorageError ? error : new StorageError('unavailable', 'Saqlashda xatolik.'),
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

  const deleteInvitation = useCallback((id: string) => {
    setState((current) => ({
      ...current,
      invitations: current.invitations.filter((invitation) => invitation.id !== id),
      favorites: current.favorites.filter((favorite) => favorite !== id),
    }));
  }, []);

  const duplicateInvitation = useCallback((id: string) => {
    let copy: Invitation | null = null;
    setState((current) => {
      const source = current.invitations.find((invitation) => invitation.id === id);
      if (!source) return current;
      const now = new Date().toISOString();
      copy = {
        ...source,
        id: uid('inv_'),
        slug: uniqueSlug(`${source.content.firstName} ${source.content.secondName} nusxa`),
        title: `${source.title} (nusxa)`,
        status: 'draft',
        publishedAt: null,
        createdAt: now,
        updatedAt: now,
        rsvps: [],
        views: [],
        guests: source.guests.map((guest) => ({ ...guest, id: uid('g_') })),
      };
      return { ...current, invitations: [copy, ...current.invitations] };
    });
    return copy;
  }, []);

  const setStatus = useCallback((id: string, status: 'draft' | 'published') => {
    setState((current) => ({
      ...current,
      invitations: current.invitations.map((invitation) =>
        invitation.id === id
          ? {
              ...invitation,
              status,
              publishedAt: status === 'published' ? new Date().toISOString() : null,
              updatedAt: new Date().toISOString(),
            }
          : invitation,
      ),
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
      return guest;
    },
    [],
  );

  const removeGuest = useCallback((invitationId: string, guestId: string) => {
    setState((current) => ({
      ...current,
      invitations: current.invitations.map((invitation) =>
        invitation.id === invitationId
          ? {
              ...invitation,
              guests: invitation.guests.filter((guest) => guest.id !== guestId),
              rsvps: invitation.rsvps.filter((rsvp) => rsvp.guestId !== guestId),
            }
          : invitation,
      ),
    }));
  }, []);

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
    () => TEMPLATES.filter((template) => !state.archivedTemplates.includes(template.id)),
    [state.archivedTemplates],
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
      updateProfile,
      updateSettings,
      toggleArchivedTemplate,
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
      updateProfile,
      updateSettings,
      toggleArchivedTemplate,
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
