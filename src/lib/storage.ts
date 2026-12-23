import type { Guest, Invitation, PersistedState, SupportData } from './types';

const STORAGE_KEY = 'taklifnoma-studio.v1';

export class StorageError extends Error {
  readonly kind: 'quota' | 'corrupt' | 'unavailable';
  constructor(kind: StorageError['kind'], message: string) {
    super(message);
    this.name = 'StorageError';
    this.kind = kind;
  }
}

export function emptyState(): PersistedState {
  return {
    version: 1,
    invitations: [],
    favorites: [],
    profile: { name: '', email: '', phone: '', avatar: '' },
    settings: {
      studioName: 'Taklifnoma Studio',
      contactEmail: '',
      adminAccess: false,
      musicDefaultOn: true,
      motion: 'system',
      quality: 'auto',
      theme: 'system',
      language: 'uz',
      notifications: {
        browser: false,
        emailRsvp: true,
        emailViews: false,
        emailProduct: false,
      },
    },
    archivedTemplates: [],
    customCategories: [],
    categoryOverrides: {},
    customTemplates: [],
    support: { },
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

/** Keeps readable invitations and drops records that would crash the UI. */
function sanitizeInvitation(value: unknown): Invitation | null {
  if (!isRecord(value)) return null;
  const { id, title, templateId, slug, status, content, design, guests, rsvps, views } = value;
  if (typeof id !== 'string' || !id.trim()) return null;
  if (typeof title !== 'string' || typeof templateId !== 'string' || !templateId.trim()) return null;
  if (!isRecord(content) || !isRecord(design)) return null;
  if (typeof content.eventTitle !== 'string' || typeof content.firstName !== 'string') return null;
  if (!isRecord(design.photos) || typeof design.layout !== 'string') return null;

  const cleanGuests: Guest[] = Array.isArray(guests)
    ? guests
        .filter(
          (guest): guest is Guest =>
            isRecord(guest) &&
            typeof guest.id === 'string' &&
            typeof guest.name === 'string' &&
            typeof guest.token === 'string',
        )
        .map((guest) => ({
          ...guest,
          group: typeof guest.group === 'string' ? guest.group : '',
          seats:
            typeof guest.seats === 'number' && Number.isFinite(guest.seats) && guest.seats > 0
              ? Math.floor(guest.seats)
              : 1,
        }))
    : [];
  const cleanRsvps = Array.isArray(rsvps)
    ? (rsvps.filter(
        (rsvp) =>
          isRecord(rsvp) &&
          typeof rsvp.id === 'string' &&
          typeof rsvp.name === 'string' &&
          typeof rsvp.answer === 'string',
      ) as Invitation['rsvps'])
    : [];
  const cleanViews = Array.isArray(views)
    ? (views.filter((view) => isRecord(view) && typeof view.id === 'string') as Invitation['views'])
    : [];

  return {
    ...(value as unknown as Invitation),
    slug: typeof slug === 'string' ? slug : id,
    status: status === 'published' ? 'published' : 'draft',
    guests: cleanGuests,
    rsvps: cleanRsvps,
    views: cleanViews,
    versions: Array.isArray(value.versions)
      ? (value.versions as Invitation['versions'])
      : [],
  };
}

/**
 * Reads the workspace from local storage. Any unexpected shape falls back to a
 * clean state instead of crashing the app, and a corrupt payload is reported so
 * the UI can warn the user before overwriting it.
 */
export function loadState(): { state: PersistedState; error: StorageError | null } {
  if (typeof window === 'undefined') return { state: emptyState(), error: null };
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return {
      state: emptyState(),
      error: new StorageError('unavailable', 'Brauzer xotirasiga kirish yopilgan.'),
    };
  }
  if (!raw) return { state: emptyState(), error: null };

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed) || !Array.isArray(parsed.invitations)) throw new Error('shape');
    const base = emptyState();
    const rawSettings = isRecord(parsed.settings) ? parsed.settings : {};
    const rawInvitations = parsed.invitations as unknown[];
    const invitations = rawInvitations
      .map(sanitizeInvitation)
      .filter((invitation): invitation is Invitation => invitation !== null);
    const skipped = rawInvitations.length - invitations.length;
    return {
      state: {
        version: base.version,
        invitations,
        favorites: Array.isArray(parsed.favorites) ? (parsed.favorites as string[]) : [],
        profile: { ...base.profile, ...(isRecord(parsed.profile) ? parsed.profile : {}) },
        settings: {
          ...base.settings,
          ...rawSettings,
          notifications: {
            ...base.settings.notifications,
            ...(isRecord(rawSettings.notifications) ? rawSettings.notifications : {}),
          },
        },
        archivedTemplates: Array.isArray(parsed.archivedTemplates)
          ? (parsed.archivedTemplates as string[])
          : [],
        customCategories: Array.isArray(parsed.customCategories)
          ? (parsed.customCategories as PersistedState['customCategories'])
          : [],
        categoryOverrides: isRecord(parsed.categoryOverrides)
          ? (parsed.categoryOverrides as PersistedState['categoryOverrides'])
          : {},
        customTemplates: Array.isArray(parsed.customTemplates)
          ? (parsed.customTemplates as PersistedState['customTemplates'])
          : [],
        support: isRecord(parsed.support) ? (parsed.support as SupportData) : {},
      },
      error:
        skipped > 0
          ? new StorageError(
              'corrupt',
              `${skipped} ta saqlangan loyiha o‘qilmadi va ro‘yxatdan chiqarildi. Qolgan loyihalar saqlanib qoldi.`,
            )
          : null,
    };
  } catch {
    return {
      state: emptyState(),
      error: new StorageError(
        'corrupt',
        "Saqlangan ma'lumot o'qilmadi. Yangi ish maydoni ochildi — eski nusxa brauzer xotirasida qolgan.",
      ),
    };
  }
}

export function saveState(state: PersistedState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    const isQuota =
      error instanceof DOMException &&
      (error.name === 'QuotaExceededError' || error.name === 'NS_ERROR_DOM_QUOTA_REACHED');
    throw new StorageError(
      'quota',
      isQuota
        ? "Brauzer xotirasi to'ldi. Kamroq rasm yuklang yoki eski loyihalarni o'chiring."
        : "Ma'lumotni saqlab bo'lmadi.",
    );
  }
}

/** Rough usage estimate shown in settings, so users understand the limit. */
export function storageUsage(): { bytes: number; readable: string } {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY) ?? '';
    const bytes = new Blob([raw]).size;
    const readable =
      bytes > 1024 * 1024
        ? `${(bytes / (1024 * 1024)).toFixed(1)} MB`
        : `${Math.max(1, Math.round(bytes / 1024))} KB`;
    return { bytes, readable };
  } catch {
    return { bytes: 0, readable: '0 KB' };
  }
}

export function clearState(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* nothing else we can do */
  }
}
