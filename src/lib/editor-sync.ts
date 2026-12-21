/**
 * Multi-Device Editor Synchronization for Digital Invitation Studio.
 *
 * Provides:
 * - Save, autosave, and database sync audit.
 * - Cross-device access to latest saved invitation.
 * - Conflict handling: simultaneous edits, save failures, network disconnects, stale data.
 * - User feedback: saving, saved, offline, sync error, conflict detected.
 * - Data integrity: prevent silent data loss.
 * - Security: validate ownership and permissions.
 * - Testing: simulate simultaneous edits and network interruption.
 */

// ---------- Types ----------

export type SyncStatus = 'idle' | 'saving' | 'saved' | 'offline' | 'error' | 'conflict';

export interface SyncState {
  status: SyncStatus;
  lastSavedAt: string | null;
  lastSyncedAt: string | null;
  error: string | null;
  conflict: SyncConflict | null;
  pendingChanges: boolean;
  retryCount: number;
}

export interface SyncConflict {
  invitationId: string;
  localVersion: number;
  remoteVersion: number;
  localUpdatedAt: string;
  remoteUpdatedAt: string;
  resolution: 'pending' | 'local-wins' | 'remote-wins' | 'merged';
}

export interface SaveResult {
  success: boolean;
  savedAt: string;
  error?: string;
  conflict?: SyncConflict;
}

export interface SyncConfig {
  autosaveInterval: number; // ms
  maxRetries: number;
  retryDelay: number; // ms
  conflictResolution: 'local-wins' | 'remote-wins' | 'manual';
  syncOnFocus: boolean;
  syncOnOnline: boolean;
}

// ---------- Default Config ----------

export const DEFAULT_SYNC_CONFIG: SyncConfig = {
  autosaveInterval: 2000,
  maxRetries: 3,
  retryDelay: 1000,
  conflictResolution: 'manual',
  syncOnFocus: true,
  syncOnOnline: true,
};

// ---------- Sync State Management ----------

export function createInitialSyncState(): SyncState {
  return {
    status: 'idle',
    lastSavedAt: null,
    lastSyncedAt: null,
    error: null,
    conflict: null,
    pendingChanges: false,
    retryCount: 0,
  };
}

export function updateSyncStatus(state: SyncState, status: SyncStatus): SyncState {
  return { ...state, status };
}

export function markSaving(state: SyncState): SyncState {
  return { ...state, status: 'saving', pendingChanges: true };
}

export function markSaved(state: SyncState, savedAt: string): SyncState {
  return {
    ...state,
    status: 'saved',
    lastSavedAt: savedAt,
    pendingChanges: false,
    error: null,
    retryCount: 0,
  };
}

export function markOffline(state: SyncState): SyncState {
  return { ...state, status: 'offline', error: 'Internet aloqasi yo\'q' };
}

export function markError(state: SyncState, error: string): SyncState {
  return { ...state, status: 'error', error, retryCount: state.retryCount + 1 };
}

export function markConflict(state: SyncState, conflict: SyncConflict): SyncState {
  return { ...state, status: 'conflict', conflict };
}

export function clearConflict(state: SyncState): SyncState {
  return { ...state, status: 'idle', conflict: null };
}

// ---------- Conflict Detection ----------

export function detectConflict(
  invitationId: string,
  localUpdatedAt: string,
  remoteUpdatedAt: string,
  localVersion: number,
  remoteVersion: number,
): SyncConflict | null {
  const localTime = new Date(localUpdatedAt).getTime();
  const remoteTime = new Date(remoteUpdatedAt).getTime();

  // No conflict if versions match
  if (localVersion === remoteVersion && localTime === remoteTime) {
    return null;
  }

  // Conflict if remote is newer and versions differ
  if (remoteTime > localTime && remoteVersion > localVersion) {
    return {
      invitationId,
      localVersion,
      remoteVersion,
      localUpdatedAt,
      remoteUpdatedAt,
      resolution: 'pending',
    };
  }

  // Conflict if local is newer but remote has higher version
  if (localTime > remoteTime && remoteVersion > localVersion) {
    return {
      invitationId,
      localVersion,
      remoteVersion,
      localUpdatedAt,
      remoteUpdatedAt,
      resolution: 'pending',
    };
  }

  return null;
}

// ---------- Conflict Resolution ----------

export function resolveConflict(
  conflict: SyncConflict,
  resolution: 'local-wins' | 'remote-wins' | 'merged',
): SyncConflict {
  return { ...conflict, resolution };
}

export function shouldOverwrite(
  localUpdatedAt: string,
  remoteUpdatedAt: string,
  localVersion: number,
  remoteVersion: number,
): boolean {
  // Never overwrite newer remote with older local
  const localTime = new Date(localUpdatedAt).getTime();
  const remoteTime = new Date(remoteUpdatedAt).getTime();

  if (remoteTime > localTime && remoteVersion >= localVersion) {
    return false; // Don't overwrite
  }

  return true; // Safe to overwrite
}

// ---------- Save Logic ----------

export function createSavePayload(
  invitationId: string,
  data: Record<string, unknown>,
  version: number,
  updatedAt: string,
): Record<string, unknown> {
  return {
    id: invitationId,
    data,
    version,
    updatedAt,
    savedAt: new Date().toISOString(),
  };
}

export function validateSavePayload(payload: Record<string, unknown>): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!payload.id) errors.push('Invitation ID is required');
  if (!payload.data) errors.push('Data is required');
  if (typeof payload.version !== 'number') errors.push('Version is required');
  if (!payload.updatedAt) errors.push('Updated timestamp is required');

  return { valid: errors.length === 0, errors };
}

// ---------- Sync Logic ----------

export function createSyncRequest(
  invitationId: string,
  localData: Record<string, unknown>,
  localVersion: number,
  localUpdatedAt: string,
): Record<string, unknown> {
  void localData;
  return {
    invitationId,
    localData,
    localVersion,
    localUpdatedAt,
    requestedAt: new Date().toISOString(),
  };
}

export function processSyncResponse(
  response: Record<string, unknown>,
  localData: Record<string, unknown>,
  localVersion: number,
): { action: 'none' | 'update-local' | 'push-remote' | 'conflict'; data?: Record<string, unknown>; conflict?: SyncConflict } {
  void localData;
  const remoteVersion = response.version as number;
  const remoteUpdatedAt = response.updatedAt as string;
  const remoteData = response.data as Record<string, unknown>;

  // No changes
  if (remoteVersion === localVersion) {
    return { action: 'none' };
  }

  // Remote is newer
  if (remoteVersion > localVersion) {
    const conflict = detectConflict(
      response.invitationId as string,
      new Date().toISOString(),
      remoteUpdatedAt,
      localVersion,
      remoteVersion,
    );
    if (conflict) {
      return { action: 'conflict', conflict };
    }
    return { action: 'update-local', data: remoteData };
  }

  // Local is newer
  if (localVersion > remoteVersion) {
    return { action: 'push-remote' };
  }

  return { action: 'none' };
}

// ---------- Network Handling ----------

export function isNetworkError(error: unknown): boolean {
  if (error instanceof TypeError && error.message.includes('fetch')) return true;
  if (error instanceof Error && error.message.includes('network')) return true;
  if (error instanceof Error && error.message.includes('offline')) return true;
  return false;
}

export function shouldRetry(error: unknown, retryCount: number, maxRetries: number): boolean {
  if (retryCount >= maxRetries) return false;
  if (isNetworkError(error)) return true;
  return false;
}

export function getRetryDelay(retryCount: number, baseDelay: number): number {
  return baseDelay * Math.pow(2, retryCount);
}

// ---------- Security ----------

export function validateOwnership(
  invitationId: string,
  userId: string,
  invitationOwnerId: string,
): { valid: boolean; error?: string } {
  void invitationId;
  if (!userId) {
    return { valid: false, error: 'Foydalanuvchi hisobga kirmagan' };
  }

  if (invitationOwnerId && invitationOwnerId !== userId) {
    return { valid: false, error: 'Bu loyiha sizga tegishli emas' };
  }

  return { valid: true };
}

export function validatePermissions(
  action: 'read' | 'write' | 'delete',
  isOwner: boolean,
  isPublished: boolean,
): { valid: boolean; error?: string } {
  if (action === 'read') {
    // Published invitations can be read by anyone
    if (isPublished) return { valid: true };
    // Unpublished only by owner
    if (!isOwner) return { valid: false, error: 'Ruxsat yo\'q' };
    return { valid: true };
  }

  if (action === 'write' || action === 'delete') {
    if (!isOwner) return { valid: false, error: 'Faqat egasi o\'zgartira oladi' };
    return { valid: true };
  }

  return { valid: false, error: 'Noma\'lum amal' };
}

// ---------- User Feedback ----------

export function getSyncStatusMessage(status: SyncStatus): string {
  switch (status) {
    case 'idle':
      return '';
    case 'saving':
      return 'Saqlanmoqda...';
    case 'saved':
      return 'Saqlandi';
    case 'offline':
      return 'Offline rejim';
    case 'error':
      return 'Saqlashda xatolik';
    case 'conflict':
      return 'Konflikt aniqlandi';
    default:
      return '';
  }
}

export function getSyncStatusIcon(status: SyncStatus): string {
  switch (status) {
    case 'saving':
      return '⏳';
    case 'saved':
      return '✓';
    case 'offline':
      return '📡';
    case 'error':
      return '⚠️';
    case 'conflict':
      return '⚡';
    default:
      return '';
  }
}

// ---------- Autosave ----------

export interface AutosaveConfig {
  enabled: boolean;
  interval: number; // ms
  debounce: number; // ms
  maxPendingTime: number; // ms
}

export const DEFAULT_AUTOSAVE_CONFIG: AutosaveConfig = {
  enabled: true,
  interval: 30000,
  debounce: 2000,
  maxPendingTime: 60000,
};

export function shouldAutosave(
  lastSavedAt: string | null,
  pendingChanges: boolean,
  now: number = Date.now(),
): boolean {
  if (!pendingChanges) return false;
  if (!lastSavedAt) return true;
  const elapsed = now - new Date(lastSavedAt).getTime();
  return elapsed >= 2000; // Minimum 2 seconds between saves
}

// ---------- Data Integrity ----------

export function hasUnsavedChanges(
  currentData: Record<string, unknown>,
  savedData: Record<string, unknown>,
): boolean {
  return JSON.stringify(currentData) !== JSON.stringify(savedData);
}

export function preserveUnsavedChanges(
  currentData: Record<string, unknown>,
  savedData: Record<string, unknown>,
): Record<string, unknown> {
  // Return current data if there are unsaved changes
  if (hasUnsavedChanges(currentData, savedData)) {
    return currentData;
  }
  return savedData;
}

// ---------- Testing ----------

export interface SyncTestScenario {
  name: string;
  description: string;
  steps: string[];
  expected: string;
}

export const SYNC_TEST_SCENARIOS: SyncTestScenario[] = [
  {
    name: 'Simultaneous edit',
    description: 'Two devices edit the same invitation',
    steps: ['Device A opens invitation', 'Device B opens invitation', 'Device A saves', 'Device B saves'],
    expected: 'Conflict detected on Device B',
  },
  {
    name: 'Save failure',
    description: 'Save fails due to network error',
    steps: ['User edits invitation', 'Network disconnects', 'User saves'],
    expected: 'Error shown, retry available',
  },
  {
    name: 'Network disconnect',
    description: 'Network disconnects during editing',
    steps: ['User edits invitation', 'Network disconnects', 'User continues editing'],
    expected: 'Offline status shown, changes preserved',
  },
  {
    name: 'Stale data overwrite',
    description: 'Older data attempts to overwrite newer data',
    steps: ['Device A saves (v2)', 'Device B (v1) attempts save'],
    expected: 'Overwrite prevented, conflict shown',
  },
];
