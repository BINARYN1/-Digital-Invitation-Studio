/**
 * Invitation Lifecycle, Smart Archive & Export System for Digital Invitation Studio.
 *
 * Provides:
 * - Invitation lifecycle engine.
 * - Smart invitation dashboard.
 * - Advanced invitation search.
 * - Duplicate invitation engine.
 * - Invitation version history.
 * - Autosave and recovery.
 * - Archive management.
 * - Event completion experience.
 * - Export center.
 * - Print-ready invitations.
 * - Share and public link management.
 * - Media and asset archiving.
 * - Invitation health check.
 * - Data safety and ownership.
 */

// ---------- Lifecycle Engine ----------

export type LifecycleState =
  | 'draft'
  | 'ready_to_publish'
  | 'published'
  | 'shared'
  | 'updated'
  | 'event_completed'
  | 'archived'
  | 'deleted';

export interface LifecycleTransition {
  from: LifecycleState;
  to: LifecycleState;
  allowed: boolean;
  reason?: string;
}

export const LIFECYCLE_TRANSITIONS: LifecycleTransition[] = [
  { from: 'draft', to: 'ready_to_publish', allowed: true },
  { from: 'draft', to: 'published', allowed: true },
  { from: 'draft', to: 'archived', allowed: true },
  { from: 'draft', to: 'deleted', allowed: true },
  { from: 'ready_to_publish', to: 'published', allowed: true },
  { from: 'ready_to_publish', to: 'draft', allowed: true },
  { from: 'published', to: 'shared', allowed: true },
  { from: 'published', to: 'updated', allowed: true },
  { from: 'published', to: 'event_completed', allowed: true },
  { from: 'published', to: 'archived', allowed: true },
  { from: 'shared', to: 'updated', allowed: true },
  { from: 'shared', to: 'event_completed', allowed: true },
  { from: 'updated', to: 'published', allowed: true },
  { from: 'updated', to: 'shared', allowed: true },
  { from: 'updated', to: 'event_completed', allowed: true },
  { from: 'event_completed', to: 'archived', allowed: true },
  { from: 'archived', to: 'draft', allowed: true },
  { from: 'archived', to: 'deleted', allowed: true },
];

export function canTransition(from: LifecycleState, to: LifecycleState): boolean {
  return LIFECYCLE_TRANSITIONS.some((t) => t.from === from && t.to === to && t.allowed);
}

export function getLifecycleLabel(state: LifecycleState): string {
  const labels: Record<LifecycleState, string> = {
    draft: 'Qoralama',
    ready_to_publish: 'Nashrga tayyor',
    published: 'Nashr qilingan',
    shared: 'Ulashilgan',
    updated: 'Yangilangan',
    event_completed: 'Tadbir tugagan',
    archived: 'Arxivlangan',
    deleted: 'O\'chirilgan',
  };
  return labels[state];
}

export function getLifecycleColor(state: LifecycleState): string {
  const colors: Record<LifecycleState, string> = {
    draft: '#9ca3af',
    ready_to_publish: '#f59e0b',
    published: '#10b981',
    shared: '#3b82f6',
    updated: '#8b5cf6',
    event_completed: '#6b7280',
    archived: '#6b7280',
    deleted: '#ef4444',
  };
  return colors[state];
}

// ---------- Dashboard ----------

export type DisplayMode = 'compact' | 'comfortable' | 'gallery';

export interface DashboardInvitation {
  id: string;
  title: string;
  eventType: string;
  eventDate: string;
  lastModified: string;
  createdAt: string;
  lifecycleState: LifecycleState;
  templateId: string;
  templateName: string;
  previewThumbnail: string;
  sharingStatus: 'not_shared' | 'shared' | 'link_copied';
  sharingUrl: string | null;
}

export function sortInvitations(
  invitations: DashboardInvitation[],
  sortBy: 'modified' | 'created' | 'event_date' | 'alphabetical',
): DashboardInvitation[] {
  const sorted = [...invitations];
  switch (sortBy) {
    case 'modified':
      sorted.sort((a, b) => new Date(b.lastModified).getTime() - new Date(a.lastModified).getTime());
      break;
    case 'created':
      sorted.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      break;
    case 'event_date':
      sorted.sort((a, b) => new Date(a.eventDate).getTime() - new Date(b.eventDate).getTime());
      break;
    case 'alphabetical':
      sorted.sort((a, b) => a.title.localeCompare(b.title));
      break;
  }
  return sorted;
}

export function filterInvitations(
  invitations: DashboardInvitation[],
  filters: {
    state?: LifecycleState;
    category?: string;
    dateRange?: { from: string; to: string };
    searchQuery?: string;
  },
): DashboardInvitation[] {
  let result = [...invitations];

  if (filters.state) {
    result = result.filter((inv) => inv.lifecycleState === filters.state);
  }

  if (filters.category) {
    result = result.filter((inv) => inv.eventType === filters.category);
  }

  if (filters.dateRange) {
    result = result.filter((inv) => {
      const date = new Date(inv.eventDate).getTime();
      return date >= new Date(filters.dateRange!.from).getTime() && date <= new Date(filters.dateRange!.to).getTime();
    });
  }

  if (filters.searchQuery) {
    const query = filters.searchQuery.toLowerCase();
    result = result.filter(
      (inv) =>
        inv.title.toLowerCase().includes(query) ||
        inv.templateName.toLowerCase().includes(query) ||
        inv.eventType.toLowerCase().includes(query),
    );
  }

  return result;
}

// ---------- Duplicate Engine ----------

export interface DuplicateOptions {
  copyTemplate: boolean;
  copyTypography: boolean;
  copyColors: boolean;
  copyLayout: boolean;
  copyOpening: boolean;
  copyImages: boolean;
  copyVideo: boolean;
  copyEventDetails: boolean;
  copySections: boolean;
  copyFeatures: boolean;
  copyGuests: boolean;
  copyRsvps: boolean;
  copyTokens: boolean;
  copyUrls: boolean;
}

export const DEFAULT_DUPLICATE_OPTIONS: DuplicateOptions = {
  copyTemplate: true,
  copyTypography: true,
  copyColors: true,
  copyLayout: true,
  copyOpening: true,
  copyImages: true,
  copyVideo: true,
  copyEventDetails: true,
  copySections: true,
  copyFeatures: true,
  copyGuests: false,
  copyRsvps: false,
  copyTokens: false,
  copyUrls: false,
};

export function validateDuplicate(
  sourceId: string,
  targetId: string,
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (!sourceId) errors.push('Source invitation ID is required');
  if (!targetId) errors.push('Target invitation ID is required');
  if (sourceId === targetId) errors.push('Source and target must be different');
  return { valid: errors.length === 0, errors };
}

// ---------- Version History ----------

export interface InvitationVersion {
  id: string;
  invitationId: string;
  versionNumber: number;
  timestamp: string;
  author: string;
  changeSummary: string;
  changes: VersionChange[];
  snapshot: Record<string, unknown>;
}

export interface VersionChange {
  field: string;
  oldValue: unknown;
  newValue: unknown;
  description: string;
}

export function createVersion(
  invitationId: string,
  versionNumber: number,
  author: string,
  changeSummary: string,
  changes: VersionChange[],
  snapshot: Record<string, unknown>,
): InvitationVersion {
  return {
    id: `version-${Date.now()}`,
    invitationId,
    versionNumber,
    timestamp: new Date().toISOString(),
    author,
    changeSummary,
    changes,
    snapshot,
  };
}

export function getVersionDiff(
  v1: InvitationVersion,
  v2: InvitationVersion,
): VersionChange[] {
  return v2.changes.filter((c) => {
    const oldChange = v1.changes.find((oc) => oc.field === c.field);
    return !oldChange || JSON.stringify(oldChange.newValue) !== JSON.stringify(c.newValue);
  });
}

// ---------- Autosave and Recovery ----------

export interface AutosaveState {
  status: 'idle' | 'saving' | 'saved' | 'error' | 'recovering';
  lastSavedAt: string | null;
  pendingChanges: boolean;
  error: string | null;
  recoveryAvailable: boolean;
  recoveryData: Record<string, unknown> | null;
}

export function createInitialAutosaveState(): AutosaveState {
  return {
    status: 'idle',
    lastSavedAt: null,
    pendingChanges: false,
    error: null,
    recoveryAvailable: false,
    recoveryData: null,
  };
}

export function markAutosaveSaving(state: AutosaveState): AutosaveState {
  return { ...state, status: 'saving', pendingChanges: true };
}

export function markAutosaveSaved(state: AutosaveState, savedAt: string): AutosaveState {
  return {
    ...state,
    status: 'saved',
    lastSavedAt: savedAt,
    pendingChanges: false,
    error: null,
  };
}

export function markAutosaveError(state: AutosaveState, error: string): AutosaveState {
  return { ...state, status: 'error', error };
}

export function markRecoveryAvailable(state: AutosaveState, data: Record<string, unknown>): AutosaveState {
  return { ...state, recoveryAvailable: true, recoveryData: data };
}

export function clearRecovery(state: AutosaveState): AutosaveState {
  return { ...state, recoveryAvailable: false, recoveryData: null };
}

// ---------- Archive Management ----------

export interface ArchiveEntry {
  id: string;
  invitationId: string;
  archivedAt: string;
  archivedBy: string;
  reason: string;
  restoredAt: string | null;
  restoredBy: string | null;
}

export function createArchiveEntry(
  invitationId: string,
  archivedBy: string,
  reason: string,
): ArchiveEntry {
  return {
    id: `archive-${Date.now()}`,
    invitationId,
    archivedAt: new Date().toISOString(),
    archivedBy,
    reason,
    restoredAt: null,
    restoredBy: null,
  };
}

export function restoreFromArchive(entry: ArchiveEntry, restoredBy: string): ArchiveEntry {
  return {
    ...entry,
    restoredAt: new Date().toISOString(),
    restoredBy,
  };
}

// ---------- Event Completion ----------

export interface EventCompletion {
  id: string;
  invitationId: string;
  completedAt: string;
  completedBy: string;
  privateNotes: string;
  eventSummary: string;
  archived: boolean;
}

export function createEventCompletion(
  invitationId: string,
  completedBy: string,
): EventCompletion {
  return {
    id: `completion-${Date.now()}`,
    invitationId,
    completedAt: new Date().toISOString(),
    completedBy,
    privateNotes: '',
    eventSummary: '',
    archived: false,
  };
}

// ---------- Export Center ----------

export type ExportFormat = 'pdf' | 'image' | 'print' | 'data' | 'guest_list' | 'archive_package';

export interface ExportRequest {
  id: string;
  invitationId: string;
  format: ExportFormat;
  requestedAt: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  downloadUrl: string | null;
  error: string | null;
}

export function createExportRequest(
  invitationId: string,
  format: ExportFormat,
): ExportRequest {
  return {
    id: `export-${Date.now()}`,
    invitationId,
    format,
    requestedAt: new Date().toISOString(),
    status: 'pending',
    downloadUrl: null,
    error: null,
  };
}

export function getExportFormatLabel(format: ExportFormat): string {
  const labels: Record<ExportFormat, string> = {
    pdf: 'PDF taklifnoma',
    image: 'Rasm',
    print: 'Chop etish',
    data: 'Ma\'lumotlar',
    guest_list: 'Mehmonlar ro\'yxati',
    archive_package: 'Arxiv paketi',
  };
  return labels[format];
}

// ---------- Print-Ready ----------

export interface PrintConfig {
  pageSize: 'a4' | 'a5' | 'letter' | 'custom';
  orientation: 'portrait' | 'landscape';
  margins: { top: number; right: number; bottom: number; left: number };
  backgroundPrinting: boolean;
  pageBreaks: boolean;
}

export const DEFAULT_PRINT_CONFIG: PrintConfig = {
  pageSize: 'a4',
  orientation: 'portrait',
  margins: { top: 20, right: 20, bottom: 20, left: 20 },
  backgroundPrinting: true,
  pageBreaks: true,
};

// ---------- Share and Public Link ----------

export interface PublicLink {
  id: string;
  invitationId: string;
  slug: string;
  isActive: boolean;
  createdAt: string;
  disabledAt: string | null;
  regeneratedAt: string | null;
  previousSlugs: string[];
}

export function createPublicLink(invitationId: string, slug: string): PublicLink {
  return {
    id: `link-${Date.now()}`,
    invitationId,
    slug,
    isActive: true,
    createdAt: new Date().toISOString(),
    disabledAt: null,
    regeneratedAt: null,
    previousSlugs: [],
  };
}

export function disablePublicLink(link: PublicLink): PublicLink {
  return {
    ...link,
    isActive: false,
    disabledAt: new Date().toISOString(),
  };
}

export function enablePublicLink(link: PublicLink): PublicLink {
  return {
    ...link,
    isActive: true,
    disabledAt: null,
  };
}

export function regeneratePublicLink(link: PublicLink, newSlug: string): PublicLink {
  return {
    ...link,
    slug: newSlug,
    regeneratedAt: new Date().toISOString(),
    previousSlugs: [...link.previousSlugs, link.slug],
  };
}

// ---------- Media and Asset Archiving ----------

export interface AssetReference {
  assetId: string;
  assetPath: string;
  assetType: 'image' | 'video' | 'audio' | 'poster';
  usedBy: string[]; // invitation IDs
  isShared: boolean;
  isUnused: boolean;
}

export function detectUnusedAssets(
  allAssets: AssetReference[],
  activeInvitationIds: string[],
): AssetReference[] {
  return allAssets.filter((asset) => {
    const usedByActive = asset.usedBy.some((id) => activeInvitationIds.includes(id));
    return !usedByActive;
  });
}

export function isAssetShared(asset: AssetReference): boolean {
  return asset.usedBy.length > 1;
}

// ---------- Invitation Health Check ----------

export type HealthIssueSeverity = 'info' | 'warning' | 'error' | 'critical';

export interface HealthIssue {
  invitationId: string;
  type: string;
  severity: HealthIssueSeverity;
  message: string;
  field?: string;
  repairable: boolean;
}

export function checkInvitationHealth(
  invitation: Record<string, unknown>,
): HealthIssue[] {
  const issues: HealthIssue[] = [];
  const id = String(invitation.id || '');

  if (!invitation.templateId) {
    issues.push({ invitationId: id, type: 'missing_template', severity: 'critical', message: 'Template reference is missing', repairable: false });
  }

  if (!invitation.title) {
    issues.push({ invitationId: id, type: 'missing_title', severity: 'warning', message: 'Title is missing', repairable: true });
  }

  if (!invitation.content || Object.keys(invitation.content as Record<string, unknown>).length === 0) {
    issues.push({ invitationId: id, type: 'missing_content', severity: 'warning', message: 'Content is empty', repairable: true });
  }

  return issues;
}

export function getHealthIssueLabel(issue: HealthIssue): string {
  const labels: Record<string, string> = {
    missing_template: 'Shablon topilmadi',
    missing_title: 'Sarlavha yo\'q',
    missing_content: 'Kontent bo\'sh',
    broken_media: 'Media buzilgan',
    invalid_link: 'Havola noto\'g\'ri',
    mobile_overflow: 'Mobil overflow',
  };
  return labels[issue.type] || issue.message;
}

// ---------- Data Safety ----------

export function validateInvitationOwnership(
  invitationId: string,
  userId: string,
  invitationOwnerId: string,
): { valid: boolean; error?: string } {
  void invitationId;
  if (!userId) return { valid: false, error: 'Not authenticated' };
  if (invitationOwnerId !== userId) return { valid: false, error: 'Not the owner' };
  return { valid: true };
}

export function validateDeletionPermission(
  invitationId: string,
  userId: string,
  invitationOwnerId: string,
  lifecycleState: LifecycleState,
): { valid: boolean; error?: string } {
  void invitationId;
  const ownership = validateInvitationOwnership(invitationId, userId, invitationOwnerId);
  if (!ownership.valid) return ownership;

  if (lifecycleState === 'published') {
    return { valid: false, error: 'Cannot delete published invitation. Archive first.' };
  }

  return { valid: true };
}

// ---------- Testing ----------

export interface LifecycleTestScenario {
  name: string;
  description: string;
  steps: string[];
  expected: string;
}

export const LIFECYCLE_TEST_SCENARIOS: LifecycleTestScenario[] = [
  {
    name: 'Create and save',
    description: 'User creates and saves invitation',
    steps: ['Create invitation', 'Edit content', 'Leave editor', 'Reopen'],
    expected: 'Changes preserved',
  },
  {
    name: 'Duplicate invitation',
    description: 'User duplicates invitation',
    steps: ['Select invitation', 'Duplicate', 'Verify new ID'],
    expected: 'Duplicate created with unique ID, original unchanged',
  },
  {
    name: 'Publish and update',
    description: 'User publishes and updates',
    steps: ['Publish', 'Update content', 'Verify public page'],
    expected: 'Public page shows updated content',
  },
  {
    name: 'Version history',
    description: 'User views version history',
    steps: ['Make changes', 'View history', 'Preview old version'],
    expected: 'Versions listed, old version previewable',
  },
  {
    name: 'Archive and restore',
    description: 'User archives and restores',
    steps: ['Archive', 'Verify removed from active', 'Restore', 'Verify restored'],
    expected: 'Archive and restore work correctly',
  },
  {
    name: 'Export invitation',
    description: 'User exports invitation',
    steps: ['Select format', 'Export', 'Download'],
    expected: 'Export file generated',
  },
  {
    name: 'Health check',
    description: 'System checks invitation health',
    steps: ['Run health check', 'View issues'],
    expected: 'Issues detected and reported',
  },
];

// ---------- Documentation ----------

export function getLifecycleDocumentation(): string {
  return `
# Invitation Lifecycle, Smart Archive & Export System

## Lifecycle States

- Draft: Being edited.
- Ready to Publish: Ready for publication.
- Published: Live and accessible.
- Shared: Has been shared.
- Updated: Modified after publication.
- Event Completed: Event has passed.
- Archived: Archived for storage.
- Deleted: Marked for deletion.

## Transitions

- Draft → Ready to Publish → Published → Shared → Updated → Event Completed → Archived → Deleted.
- Archived → Draft (restore).
- Archived → Deleted (permanent).

## Duplicate Engine

- Preserves design configuration.
- Generates new unique ID.
- Does not copy guests, RSVPs, tokens, or URLs.
- Opens in editor after duplication.

## Version History

- Records meaningful changes.
- Version ID, timestamp, author, summary.
- Preview older versions.
- Safe restoration.

## Autosave and Recovery

- Automatic saving with status.
- Last saved timestamp.
- Pending changes indicator.
- Recovery after navigation.
- Network interruption handling.
- Safe retry.

## Archive Management

- Archive completed/unused invitations.
- Browse, search, filter archive.
- Restore archived invitations.
- Permanent deletion when permitted.
- Preserve data and media references.

## Export Center

- PDF, image, print, data, guest list, archive package.
- Preserve visual identity.
- Print-ready with proper dimensions.

## Share and Public Link

- Copy, preview, open public link.
- Update, disable, enable, regenerate.
- Safe URL handling.

## Media and Asset Archiving

- Identify used assets.
- Preserve archived assets.
- Detect unused assets.
- Prevent accidental deletion.

## Invitation Health Check

- Missing template, title, content.
- Broken media, invalid links.
- Mobile overflow.
- Clear repair suggestions.

## Data Safety

- Strict ownership.
- Secure deletion.
- Safe archival.
- Server-side validation.
- Database constraints.
`;
}
