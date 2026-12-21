/**
 * Asset Ownership, Media Rights, Privacy & Secure Upload Ecosystem for Digital Invitation Studio.
 *
 * Provides:
 * - Media ownership audit.
 * - Media rights and license management.
 * - Upload consent experience.
 * - Private and public media access.
 * - Secure file validation.
 * - Media replacement and deletion.
 * - Personal data and image privacy.
 * - Media library UX.
 * - Storage reliability.
 * - Database and access policies.
 * - Audit log and traceability.
 * - Failure states and user feedback.
 * - Performance and media optimization.
 */

// ---------- Media Ownership ----------

export type AssetOwner = 'platform' | 'template-creator' | 'invitation-owner' | 'guest' | 'external';

export type LicenseType = 'original' | 'personal-photo' | 'licensed-stock' | 'platform-created' | 'third-party-embedded' | 'unknown';

export type AssetVisibility = 'private' | 'public' | 'restricted';

export interface MediaAssetRecord {
  id: string;
  ownerId: string;
  ownerType: AssetOwner;
  originalFilename: string;
  storagePath: string;
  mediaType: 'image' | 'video' | 'audio' | 'document';
  mimeType: string;
  fileSize: number;
  width: number;
  height: number;
  duration: number;
  licenseType: LicenseType;
  usagePermission: 'full' | 'view-only' | 'restricted';
  attribution: string;
  sourceInfo: string;
  consentStatus: 'granted' | 'pending' | 'revoked' | 'not-required';
  visibility: AssetVisibility;
  uploadedAt: string;
  updatedAt: string;
  referencedBy: string[]; // invitation IDs, template IDs
  isShared: boolean;
}

export function createMediaAssetRecord(
  ownerId: string,
  ownerType: AssetOwner,
  filename: string,
  mediaType: 'image' | 'video' | 'audio' | 'document',
  fileSize: number,
): MediaAssetRecord {
  return {
    id: `asset-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    ownerId,
    ownerType,
    originalFilename: filename,
    storagePath: '',
    mediaType,
    mimeType: '',
    fileSize,
    width: 0,
    height: 0,
    duration: 0,
    licenseType: 'unknown',
    usagePermission: 'full',
    attribution: '',
    sourceInfo: '',
    consentStatus: 'not-required',
    visibility: 'private',
    uploadedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    referencedBy: [],
    isShared: false,
  };
}

// ---------- License Management ----------

export function validateLicenseType(license: LicenseType, evidence: string): { valid: boolean; error?: string } {
  if (license === 'licensed-stock' && !evidence) {
    return { valid: false, error: 'Licensed stock requires evidence' };
  }
  if (license === 'third-party-embedded' && !evidence) {
    return { valid: false, error: 'Third-party embedded requires source info' };
  }
  return { valid: true };
}

export function getLicenseDisplayName(license: LicenseType): string {
  const names: Record<LicenseType, string> = {
    original: 'Original user content',
    'personal-photo': 'Personal photograph',
    'licensed-stock': 'Licensed stock asset',
    'platform-created': 'Platform-created asset',
    'third-party-embedded': 'Third-party embedded media',
    unknown: 'Unknown license',
  };
  return names[license];
}

// ---------- Upload Consent ----------

export interface UploadConsent {
  assetId: string;
  userId: string;
  consentText: string;
  consentedAt: string;
  ipAddress: string;
  userAgent: string;
}

export const UPLOAD_CONSENT_TEXTS = {
  uz: 'Yuklanayotgan media faylni ishlatish huquqiga ega ekanligingizni tasdiqlaysiz. Ommaviy taklifnomalar yuklangan media fayllarni havolasi bor har kimga ko\'rsatishi mumkin.',
  en: 'You confirm that you have the right to use the uploaded media. Public invitations may expose uploaded media to anyone with the link.',
  ru: 'Вы подтверждаете, что имеете право использовать загруженный медиафайл. Публичные приглашения могут показывать загруженный медиафайл всем, у кого есть ссылка.',
};

export function createUploadConsent(
  assetId: string,
  userId: string,
  language: string,
): UploadConsent {
  return {
    assetId,
    userId,
    consentText: UPLOAD_CONSENT_TEXTS[language as keyof typeof UPLOAD_CONSENT_TEXTS] || UPLOAD_CONSENT_TEXTS.en,
    consentedAt: new Date().toISOString(),
    ipAddress: '',
    userAgent: '',
  };
}

// ---------- Private/Public Media Access ----------

export interface MediaAccessRule {
  assetId: string;
  requesterId: string;
  requesterRole: 'owner' | 'viewer' | 'admin' | 'guest';
  invitationPublic: boolean;
  granted: boolean;
  reason: string;
}

export function checkMediaAccess(
  asset: MediaAssetRecord,
  requesterId: string,
  invitationPublic: boolean,
): MediaAccessRule {
  // Owner always has access
  if (asset.ownerId === requesterId) {
    return { assetId: asset.id, requesterId, requesterRole: 'owner', invitationPublic, granted: true, reason: 'Owner access' };
  }

  // Platform assets are public
  if (asset.ownerType === 'platform') {
    return { assetId: asset.id, requesterId, requesterRole: 'viewer', invitationPublic, granted: true, reason: 'Platform asset' };
  }

  // Public invitation media
  if (asset.visibility === 'public' && invitationPublic) {
    return { assetId: asset.id, requesterId, requesterRole: 'guest', invitationPublic, granted: true, reason: 'Public invitation' };
  }

  // Private media - deny
  return { assetId: asset.id, requesterId, requesterRole: 'viewer', invitationPublic, granted: false, reason: 'Private asset' };
}

// ---------- Secure File Validation ----------

export interface FileValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
  sanitizedFilename: string;
}

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const ALLOWED_VIDEO_TYPES = ['video/mp4', 'video/webm'];
const ALLOWED_AUDIO_TYPES = ['audio/mpeg', 'audio/wav', 'audio/ogg'];

const MAX_FILE_SIZES = {
  image: 10 * 1024 * 1024, // 10MB
  video: 50 * 1024 * 1024, // 50MB
  audio: 20 * 1024 * 1024, // 20MB
};

export function validateFileUpload(
  file: { name: string; type: string; size: number },
  mediaType: 'image' | 'video' | 'audio',
): FileValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  // Sanitize filename
  const sanitizedFilename = sanitizeFilename(file.name);

  // Check filename safety
  if (file.name.includes('..') || file.name.includes('/') || file.name.includes('\\')) {
    errors.push('Invalid filename: path traversal detected');
  }

  // Check file size
  const maxSize = MAX_FILE_SIZES[mediaType];
  if (file.size > maxSize) {
    errors.push(`File size exceeds maximum: ${maxSize / (1024 * 1024)}MB`);
  }

  // Check MIME type
  const allowedTypes = mediaType === 'image' ? ALLOWED_IMAGE_TYPES : mediaType === 'video' ? ALLOWED_VIDEO_TYPES : ALLOWED_AUDIO_TYPES;
  if (!allowedTypes.includes(file.type)) {
    errors.push(`File type ${file.type} not allowed`);
  }

  // Check extension matches MIME type
  const ext = file.name.split('.').pop()?.toLowerCase();
  const mimeExtMap: Record<string, string[]> = {
    'image/jpeg': ['jpg', 'jpeg'],
    'image/png': ['png'],
    'image/webp': ['webp'],
    'image/gif': ['gif'],
    'video/mp4': ['mp4'],
    'video/webm': ['webm'],
    'audio/mpeg': ['mp3'],
    'audio/wav': ['wav'],
    'audio/ogg': ['ogg'],
  };
  if (ext && mimeExtMap[file.type] && !mimeExtMap[file.type].includes(ext)) {
    warnings.push('File extension does not match MIME type');
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    sanitizedFilename,
  };
}

export function sanitizeFilename(filename: string): string {
  return filename
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .replace(/\.{2,}/g, '.')
    .slice(0, 255);
}

// ---------- Media Replacement ----------

export interface MediaReplacementResult {
  success: boolean;
  oldAssetId: string;
  newAssetId: string;
  affectedInvitations: string[];
  errors: string[];
}

export function planMediaReplacement(
  oldAssetId: string,
  newAssetId: string,
  referencedBy: string[],
): MediaReplacementResult {
  return {
    success: true,
    oldAssetId,
    newAssetId,
    affectedInvitations: referencedBy,
    errors: [],
  };
}

export function canDeleteAsset(
  asset: MediaAssetRecord,
  force: boolean = false,
): { canDelete: boolean; reason: string; blockedBy: string[] } {
  if (asset.isShared && !force) {
    return { canDelete: false, reason: 'Asset is shared by multiple invitations', blockedBy: asset.referencedBy };
  }
  if (asset.referencedBy.length > 0 && !force) {
    return { canDelete: false, reason: 'Asset is referenced by invitations', blockedBy: asset.referencedBy };
  }
  if (asset.ownerType === 'platform') {
    return { canDelete: false, reason: 'Platform assets cannot be deleted', blockedBy: [] };
  }
  return { canDelete: true, reason: 'Safe to delete', blockedBy: [] };
}

// ---------- Personal Data Privacy ----------

export interface PrivacySettings {
  stripExif: boolean;
  hideOriginalFilename: boolean;
  hideStoragePath: boolean;
  preventPredictableUrls: boolean;
  disableMetadataExposure: boolean;
}

export const DEFAULT_PRIVACY_SETTINGS: PrivacySettings = {
  stripExif: true,
  hideOriginalFilename: true,
  hideStoragePath: true,
  preventPredictableUrls: true,
  disableMetadataExposure: true,
};

export function sanitizeAssetForPublic(asset: MediaAssetRecord): Partial<MediaAssetRecord> {
  return {
    id: asset.id,
    mediaType: asset.mediaType,
    width: asset.width,
    height: asset.height,
    visibility: asset.visibility,
    // Omit: originalFilename, storagePath, ownerId, fileSize, etc.
  };
}

// ---------- Media Library UX ----------

export interface MediaLibraryItem {
  asset: MediaAssetRecord;
  usageCount: number;
  isUnused: boolean;
  canDelete: boolean;
  deleteBlockedBy: string[];
}

export function buildMediaLibraryItem(asset: MediaAssetRecord): MediaLibraryItem {
  const deleteCheck = canDeleteAsset(asset);
  return {
    asset,
    usageCount: asset.referencedBy.length,
    isUnused: asset.referencedBy.length === 0,
    canDelete: deleteCheck.canDelete,
    deleteBlockedBy: deleteCheck.blockedBy,
  };
}

// ---------- Storage Reliability ----------

export type StorageErrorType = 'upload_failed' | 'partial_upload' | 'missing_file' | 'broken_url' | 'expired_url' | 'permission_error' | 'duplicate' | 'orphaned_db' | 'orphaned_storage';

export interface StorageError {
  type: StorageErrorType;
  assetId: string;
  message: string;
  recoverable: boolean;
  retryable: boolean;
}

export function createStorageError(
  type: StorageErrorType,
  assetId: string,
  message: string,
): StorageError {
  const recoverableMap: Record<StorageErrorType, boolean> = {
    upload_failed: true,
    partial_upload: true,
    missing_file: false,
    broken_url: false,
    expired_url: true,
    permission_error: false,
    duplicate: true,
    orphaned_db: true,
    orphaned_storage: true,
  };

  const retryableMap: Record<StorageErrorType, boolean> = {
    upload_failed: true,
    partial_upload: true,
    missing_file: false,
    broken_url: false,
    expired_url: true,
    permission_error: false,
    duplicate: false,
    orphaned_db: false,
    orphaned_storage: false,
  };

  return {
    type,
    assetId,
    message,
    recoverable: recoverableMap[type],
    retryable: retryableMap[type],
  };
}

// ---------- Audit Log ----------

export type MediaAuditAction =
  | 'upload_completed'
  | 'upload_failed'
  | 'asset_replaced'
  | 'asset_deleted'
  | 'visibility_changed'
  | 'ownership_changed'
  | 'access_denied';

export interface MediaAuditEntry {
  id: string;
  actorId: string;
  assetId: string;
  action: MediaAuditAction;
  metadata: Record<string, unknown>;
  timestamp: string;
  ipAddress: string;
}

export function createMediaAuditEntry(
  actorId: string,
  assetId: string,
  action: MediaAuditAction,
  metadata: Record<string, unknown>,
): MediaAuditEntry {
  return {
    id: `audit-${Date.now()}`,
    actorId,
    assetId,
    action,
    metadata,
    timestamp: new Date().toISOString(),
    ipAddress: '',
  };
}

// ---------- Failure States ----------

export type MediaFailureState =
  | 'uploading'
  | 'completed'
  | 'failed'
  | 'unsupported_format'
  | 'file_too_large'
  | 'permission_denied'
  | 'asset_unavailable'
  | 'asset_in_use'
  | 'deletion_blocked'
  | 'storage_unavailable';

export interface MediaFailureMessage {
  state: MediaFailureState;
  message: string;
  action: string;
  retryable: boolean;
}

export const MEDIA_FAILURE_MESSAGES: Record<string, Record<MediaFailureState, MediaFailureMessage>> = {
  uz: {
    uploading: { state: 'uploading', message: 'Yuklanmoqda...', action: 'Kuting', retryable: false },
    completed: { state: 'completed', message: 'Yuklandi', action: 'OK', retryable: false },
    failed: { state: 'failed', message: 'Yuklash muvaffaqiyatsiz', action: 'Qayta urinish', retryable: true },
    unsupported_format: { state: 'unsupported_format', message: 'Format qo\'llab-quvvatlanmaydi', action: 'Boshqa fayl tanlang', retryable: false },
    file_too_large: { state: 'file_too_large', message: 'Fayl hajmi juda katta', action: 'Kichikroq fayl tanlang', retryable: false },
    permission_denied: { state: 'permission_denied', message: 'Ruxsat yo\'q', action: 'Administrator bilan bog\'laning', retryable: false },
    asset_unavailable: { state: 'asset_unavailable', message: 'Fayl mavjud emas', action: 'Qayta yuklang', retryable: true },
    asset_in_use: { state: 'asset_in_use', message: 'Fayl ishlatilmoqda', action: 'Avval foydalanishni to\'xtating', retryable: false },
    deletion_blocked: { state: 'deletion_blocked', message: 'O\'chirish bloklangan', action: 'Bog\'liqliklarni tekshiring', retryable: false },
    storage_unavailable: { state: 'storage_unavailable', message: 'Saqlash xizmati mavjud emas', action: 'Keyinroq urinib ko\'ring', retryable: true },
  },
  en: {
    uploading: { state: 'uploading', message: 'Uploading...', action: 'Please wait', retryable: false },
    completed: { state: 'completed', message: 'Uploaded', action: 'OK', retryable: false },
    failed: { state: 'failed', message: 'Upload failed', action: 'Retry', retryable: true },
    unsupported_format: { state: 'unsupported_format', message: 'Unsupported format', action: 'Choose another file', retryable: false },
    file_too_large: { state: 'file_too_large', message: 'File too large', action: 'Choose a smaller file', retryable: false },
    permission_denied: { state: 'permission_denied', message: 'Permission denied', action: 'Contact administrator', retryable: false },
    asset_unavailable: { state: 'asset_unavailable', message: 'Asset unavailable', action: 'Re-upload', retryable: true },
    asset_in_use: { state: 'asset_in_use', message: 'Asset in use', action: 'Stop using first', retryable: false },
    deletion_blocked: { state: 'deletion_blocked', message: 'Deletion blocked', action: 'Check dependencies', retryable: false },
    storage_unavailable: { state: 'storage_unavailable', message: 'Storage unavailable', action: 'Try again later', retryable: true },
  },
  ru: {
    uploading: { state: 'uploading', message: 'Загрузка...', action: 'Подождите', retryable: false },
    completed: { state: 'completed', message: 'Загружено', action: 'OK', retryable: false },
    failed: { state: 'failed', message: 'Ошибка загрузки', action: 'Повторить', retryable: true },
    unsupported_format: { state: 'unsupported_format', message: 'Неподдерживаемый формат', action: 'Выберите другой файл', retryable: false },
    file_too_large: { state: 'file_too_large', message: 'Файл слишком большой', action: 'Выберите меньший файл', retryable: false },
    permission_denied: { state: 'permission_denied', message: 'Доступ запрещён', action: 'Обратитесь к администратору', retryable: false },
    asset_unavailable: { state: 'asset_unavailable', message: 'Файл недоступен', action: 'Загрузите снова', retryable: true },
    asset_in_use: { state: 'asset_in_use', message: 'Файл используется', action: 'Сначала прекратите использование', retryable: false },
    deletion_blocked: { state: 'deletion_blocked', message: 'Удаление заблокировано', action: 'Проверьте зависимости', retryable: false },
    storage_unavailable: { state: 'storage_unavailable', message: 'Хранилище недоступно', action: 'Попробуйте позже', retryable: true },
  },
};

export function getMediaFailureMessage(
  state: MediaFailureState,
  language: string,
): MediaFailureMessage {
  const lang = MEDIA_FAILURE_MESSAGES[language] || MEDIA_FAILURE_MESSAGES.en;
  return lang[state];
}

// ---------- Performance & Optimization ----------

export interface MediaOptimizationConfig {
  generateThumbnails: boolean;
  thumbnailSize: number;
  optimizeImages: boolean;
  imageQuality: number;
  lazyLoad: boolean;
  cacheControl: string;
}

export const DEFAULT_MEDIA_OPTIMIZATION: MediaOptimizationConfig = {
  generateThumbnails: true,
  thumbnailSize: 200,
  optimizeImages: true,
  imageQuality: 85,
  lazyLoad: true,
  cacheControl: 'public, max-age=31536000',
};

// ---------- Database Policies ----------

export interface DatabasePolicy {
  table: string;
  rlsEnabled: boolean;
  policies: { name: string; rule: string }[];
}

export const RECOMMENDED_DB_POLICIES: DatabasePolicy[] = [
  {
    table: 'media_assets',
    rlsEnabled: true,
    policies: [
      { name: 'owner_read', rule: 'auth.uid() = owner_id' },
      { name: 'owner_write', rule: 'auth.uid() = owner_id' },
      { name: 'public_read', rule: 'visibility = \'public\'' },
    ],
  },
  {
    table: 'asset_references',
    rlsEnabled: true,
    policies: [
      { name: 'owner_read', rule: 'auth.uid() = (SELECT owner_id FROM media_assets WHERE id = asset_id)' },
    ],
  },
];

// ---------- Documentation ----------

export function getAssetOwnershipDocumentation(): string {
  return `
# Asset Ownership, Media Rights, Privacy & Secure Upload Ecosystem

## Media Ownership

### Owner Types

- platform: Platform-owned assets.
- template-creator: Template creator assets.
- invitation-owner: Invitation owner assets.
- guest: Guest-uploaded assets.
- external: External provider assets.

## License Types

- original: Original user content.
- personal-photo: Personal photograph.
- licensed-stock: Licensed stock asset (requires evidence).
- platform-created: Platform-created asset.
- third-party-embedded: Third-party embedded media (requires source).
- unknown: Unknown license.

## Upload Consent

- Users confirm right to use uploaded media.
- Public invitations may expose media.
- Consent text in uz, en, ru.

## Media Access

- Owner: full access.
- Platform: public access.
- Public invitation: guest access.
- Private: denied.

## File Validation

- Allowed image types: JPEG, PNG, WebP, GIF.
- Allowed video types: MP4, WebM.
- Allowed audio types: MP3, WAV, OGG.
- Max sizes: image 10MB, video 50MB, audio 20MB.
- Filename sanitization.
- Path traversal prevention.

## Media Replacement

- Preserve existing until replacement succeeds.
- Update correct asset reference.
- Handle failures gracefully.
- Clean up obsolete files when safe.

## Media Deletion

- Check references before deletion.
- Prevent accidental deletion of shared assets.
- Confirmation for irreversible actions.
- Keep DB/storage consistent.

## Privacy

- Strip EXIF metadata.
- Hide original filenames.
- Hide storage paths.
- Prevent predictable URLs.
- Sanitize public asset data.

## Media Library

- Browse, search, usage count, unused detection.
- Replace, delete eligible assets.
- Private/public identification.
- Basic file information.

## Storage Reliability

- Upload failures, partial uploads, missing files.
- Broken URLs, expired URLs, permission errors.
- Duplicate uploads, orphaned references.
- Reliable error handling and recovery.

## Database Policies

- RLS enabled on media_assets and asset_references.
- Owner read/write, public read for public assets.

## Audit Log

- Upload completed/failed, asset replaced/deleted.
- Visibility changed, ownership changed, access denied.
- No secrets or private URLs in logs.

## Failure States

- 10 states with messages in uz, en, ru.
- Understandable error messages.
- Retryable/non-retryable distinction.

## Performance

- Thumbnail generation.
- Image optimization.
- Lazy loading.
- Cache control.
`;
}
