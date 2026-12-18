/**
 * Media library storage.
 *
 * Blobs (source image, thumbnail, cropped variants) live in IndexedDB, never in
 * localStorage as base64. Invitations only store a short reference
 * `media:<id>` (same device) or the public Supabase Storage URL (cloud), so the
 * local workspace stays small. Cloud uploads use the signed-in account; when
 * they fail the asset stays available locally and the user is told.
 */

import { uid } from './id';
import { processImageFile, renderCropBlob, type CropSettings, type ProcessOptions } from './image';
import { uploadMediaWithProgress } from './remote';

export type { CropSettings } from './image';

export class MediaError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'MediaError';
  }
}

export interface MediaAssetMeta {
  id: string;
  name: string;
  kind: 'asset' | 'variant';
  parentId: string | null;
  createdAt: string;
  width: number;
  height: number;
  size: number;
  mime: string;
  originalSize?: number;
  thumbWidth?: number;
  thumbHeight?: number;
  cloudUrl?: string | null;
  crop?: CropSettings | null;
  usage?: string | null;
}

export interface MediaAssetView {
  id: string;
  name: string;
  createdAt: string;
  width: number;
  height: number;
  size: number;
  mime: string;
  originalSize: number;
  cloudUrl: string | null;
}

const DB_NAME = 'taklifnoma-media';
const DB_VERSION = 1;
const META_STORE = 'meta';
const BLOB_STORE = 'blobs';
const REF_PREFIX = 'media:';
const REF_PATTERN = /^media:([A-Za-z0-9_-]{4,64})$/;

let dbPromise: Promise<IDBDatabase> | null = null;
const urlCache = new Map<string, string>();

function openDb(): Promise<IDBDatabase> {
  if (typeof indexedDB === 'undefined') {
    return Promise.reject(new MediaError('Bu brauzerda media kutubxonasi (IndexedDB) mavjud emas.'));
  }
  if (dbPromise) return dbPromise;
  const opening = new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(META_STORE)) db.createObjectStore(META_STORE, { keyPath: 'id' });
      if (!db.objectStoreNames.contains(BLOB_STORE)) db.createObjectStore(BLOB_STORE, { keyPath: 'key' });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(new MediaError('Media kutubxonasini ochib bo‘lmadi. Brauzer xotirasi yopiq bo‘lishi mumkin.'));
  }).catch((error) => {
    if (dbPromise === opening) dbPromise = null;
    throw error;
  });
  dbPromise = opening;
  return opening;
}

function txDone(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(new MediaError('Media kutubxonasiga yozib bo‘lmadi.'));
    tx.onabort = () => reject(new MediaError('Media kutubxonasiga yozib bo‘lmadi.'));
  });
}

function reqResult<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(new MediaError('Media kutubxonasini o‘qib bo‘lmadi.'));
  });
}

async function getMeta(id: string): Promise<MediaAssetMeta | null> {
  const db = await openDb();
  const tx = db.transaction(META_STORE, 'readonly');
  return (await reqResult(tx.objectStore(META_STORE).get(id))) ?? null;
}

async function getBlob(id: string, variant: 'main' | 'thumb'): Promise<Blob | null> {
  const db = await openDb();
  const tx = db.transaction(BLOB_STORE, 'readonly');
  const record = (await reqResult(tx.objectStore(BLOB_STORE).get(`${id}:${variant}`))) as
    | { key: string; blob: Blob }
    | undefined;
  return record?.blob ?? null;
}

async function putRecord(
  meta: MediaAssetMeta,
  blobs: { main: Blob; thumb?: Blob | null },
): Promise<void> {
  const db = await openDb();
  const tx = db.transaction([META_STORE, BLOB_STORE], 'readwrite');
  tx.objectStore(META_STORE).put(meta);
  tx.objectStore(BLOB_STORE).put({ key: `${meta.id}:main`, blob: blobs.main });
  if (blobs.thumb) tx.objectStore(BLOB_STORE).put({ key: `${meta.id}:thumb`, blob: blobs.thumb });
  await txDone(tx);
}

export function isMediaRef(ref: string | undefined | null): boolean {
  return typeof ref === 'string' && REF_PATTERN.test(ref.trim());
}

export function mediaRef(id: string): string {
  return `${REF_PREFIX}${id}`;
}

export function parseMediaRef(ref: string | undefined | null): string | null {
  if (!ref) return null;
  const match = REF_PATTERN.exec(ref.trim());
  return match ? match[1] : null;
}

function revoke(id: string): void {
  for (const key of [`${id}:main`, `${id}:thumb`]) {
    const url = urlCache.get(key);
    if (url) {
      URL.revokeObjectURL(url);
      urlCache.delete(key);
    }
  }
}

async function objectUrlFor(id: string, variant: 'main' | 'thumb'): Promise<string> {
  const key = `${id}:${variant}`;
  const cached = urlCache.get(key);
  if (cached) return cached;
  let blob = await getBlob(id, variant);
  if (!blob && variant === 'thumb') blob = await getBlob(id, 'main');
  if (!blob) return '';
  const url = URL.createObjectURL(blob);
  urlCache.set(key, url);
  return url;
}

/** Resolves a stored local media id to a blob URL. */
export async function loadMediaUrl(id: string, variant: 'main' | 'thumb' = 'main'): Promise<string> {
  return objectUrlFor(id, variant);
}

/** Synchronous resolver for direct URLs and already-cached local media. */
/** Built-in template images live under /images/ and are safe same-origin assets. */
function isBuiltInAssetImage(value: string): boolean {
  // `/images/` holds shared photos and `/posters/` holds the seven film covers.
  return /^\/(?:images|posters)\/[A-Za-z0-9._~\-/]+$/.test(value) && !value.includes('..');
}

export function resolveMediaSrcSync(ref: string | undefined | null): string {
  if (!ref) return '';
  const value = ref.trim();
  if (!value) return '';
  const id = parseMediaRef(value);
  if (id) return urlCache.get(`${id}:main`) ?? '';
  if (/^(data:image\/(jpeg|png|webp|gif);|blob:|https?:\/\/)/i.test(value)) return value;
  if (isBuiltInAssetImage(value)) return value;
  return '';
}

/** Async resolver used by hooks and share helpers. Returns '' when unusable. */
export async function loadMediaSrc(ref: string | undefined | null): Promise<string> {
  if (!ref) return '';
  const value = ref.trim();
  if (!value) return '';
  const id = parseMediaRef(value);
  if (id) {
    const meta = await getMeta(id);
    if (!meta) return '';
    const url = await objectUrlFor(id, 'main');
    if (url) return url;
    return typeof meta.cloudUrl === 'string' ? meta.cloudUrl : '';
  }
  if (/^(data:image\/(jpeg|png|webp|gif);|blob:|https?:\/\/)/i.test(value)) return value;
  if (isBuiltInAssetImage(value)) return value;
  return '';
}

/** True when an invitation stores any local-only `media:` reference. */
export function countLocalMediaRefs(values: Array<string | undefined | null>): number {
  return values.filter((value) => isMediaRef(value)).length;
}

export async function loadMediaThumbUrl(id: string): Promise<string> {
  return objectUrlFor(id, 'thumb');
}

export function blobFromDataUrl(dataUrl: string): Blob {
  const match = /^data:([^;,]+)?(;base64)?,(.*)$/s.exec(dataUrl);
  if (!match) throw new MediaError('Rasm ma’lumoti noto‘g‘ri.');
  const mime = match[1] || 'image/jpeg';
  const isBase64 = Boolean(match[2]);
  const raw = match[3] ?? '';
  if (!isBase64) return new Blob([decodeURIComponent(raw)], { type: mime });
  const binary = atob(raw);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}

export interface SaveAssetOptions extends ProcessOptions {
  originalSize?: number;
  cloudUrl?: string | null;
}

/** Processes an uploaded file and stores the source + thumbnail in IndexedDB. */
export async function saveAssetFromFile(
  file: File,
  name: string,
  options: SaveAssetOptions = {},
): Promise<{ meta: MediaAssetMeta; processed: Awaited<ReturnType<typeof processImageFile>> }> {
  const processed = await processImageFile(file, options);
  const meta: MediaAssetMeta = {
    id: uid('m_'),
    name: name.slice(0, 120) || 'Surat',
    kind: 'asset',
    parentId: null,
    createdAt: new Date().toISOString(),
    width: processed.width,
    height: processed.height,
    size: processed.size,
    mime: processed.mime,
    originalSize: options.originalSize ?? processed.originalSize,
    thumbWidth: processed.thumbWidth,
    thumbHeight: processed.thumbHeight,
    cloudUrl: options.cloudUrl ?? null,
    crop: null,
  };
  await putRecord(meta, { main: processed.source, thumb: processed.thumb });
  return { meta, processed };
}

/** Stores a cropped variant that points at its parent asset (hidden from the library grid). */
export async function saveVariantRecord(
  parentId: string,
  blob: Blob,
  width: number,
  height: number,
  mime: string,
  crop: CropSettings,
  usage: string,
  cloudUrl: string | null = null,
): Promise<MediaAssetMeta> {
  const meta: MediaAssetMeta = {
    id: uid('v_'),
    name: usage,
    kind: 'variant',
    parentId,
    createdAt: new Date().toISOString(),
    width,
    height,
    size: blob.size,
    mime,
    cloudUrl,
    crop,
    usage,
  };
  await putRecord(meta, { main: blob });
  return meta;
}

/** Creates a new cropped image from a stored source asset. */
export async function createVariantFromAsset(
  assetId: string,
  crop: CropSettings,
  usage: string,
  maxEdge = 1400,
): Promise<{ meta: MediaAssetMeta; blob: Blob }> {
  const parent = await getMeta(assetId);
  const source = await getBlob(assetId, 'main');
  if (!parent || !source) throw new MediaError('Manba surat kutubxonada topilmadi.');
  const rendered = await renderCropBlob(source, crop, maxEdge, 0.85);
  const meta = await saveVariantRecord(
    assetId,
    rendered.blob,
    rendered.width,
    rendered.height,
    rendered.mime,
    crop,
    usage,
  );
  return { meta, blob: rendered.blob };
}

/** Finds the original library asset behind a stored reference or cloud URL. */
export async function findAssetForRef(
  ref: string,
): Promise<{ asset: MediaAssetMeta; crop: CropSettings | null } | null> {
  const id = parseMediaRef(ref);
  if (id) {
    const record = await getMeta(id);
    if (!record) return null;
    if (record.kind === 'asset') return { asset: record, crop: record.crop ?? null };
    if (record.parentId) {
      const parent = await getMeta(record.parentId);
      if (parent) return { asset: parent, crop: record.crop ?? null };
    }
    return null;
  }
  if (/^https?:\/\//i.test(ref)) {
    const all = await getAllMeta();
    const match = all.find((item) => item.cloudUrl === ref);
    if (!match) return null;
    if (match.kind === 'asset') return { asset: match, crop: null };
    if (match.parentId) {
      const parent = all.find((item) => item.id === match.parentId);
      if (parent) return { asset: parent, crop: match.crop ?? null };
    }
  }
  return null;
}

async function getAllMeta(): Promise<MediaAssetMeta[]> {
  const db = await openDb();
  const tx = db.transaction(META_STORE, 'readonly');
  return (await reqResult(tx.objectStore(META_STORE).getAll())) as MediaAssetMeta[];
}

export async function listAssets(): Promise<MediaAssetView[]> {
  const all = await getAllMeta();
  return all
    .filter((item) => item.kind === 'asset')
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
    .map((item) => ({
      id: item.id,
      name: item.name,
      createdAt: item.createdAt,
      width: item.width,
      height: item.height,
      size: item.size,
      mime: item.mime,
      originalSize: item.originalSize ?? item.size,
      cloudUrl: item.cloudUrl ?? null,
    }));
}

/** Upserts a cloud asset's URL, creating a metadata record when it came from another device. */
export async function setAssetCloudUrl(assetId: string, cloudUrl: string | null): Promise<void> {
  const meta = await getMeta(assetId);
  if (!meta) return;
  meta.cloudUrl = cloudUrl;
  const main = await getBlob(assetId, 'main');
  if (!main) return;
  const thumb = await getBlob(assetId, 'thumb');
  await putRecord(meta, { main, thumb });
}

async function isAssetUsedBy(assetId: string, refs: string[]): Promise<boolean> {
  if (refs.some((ref) => parseMediaRef(ref) === assetId)) return true;
  const variantIds = new Set<string>();
  for (const ref of refs) {
    const id = parseMediaRef(ref);
    if (id) variantIds.add(id);
  }
  if (variantIds.size === 0) return false;
  const all = await getAllMeta();
  return all.some(
    (item) => item.kind === 'variant' && item.parentId === assetId && variantIds.has(item.id),
  );
}

/** Removes an asset, its thumbnail, blobs and derived variants. Returns cloud URLs that were attached. */
export async function deleteAsset(
  assetId: string,
  usedRefs: string[] = [],
): Promise<{ cloudUrls: string[]; variants: string[] }> {
  if (await isAssetUsedBy(assetId, usedRefs)) {
    throw new MediaError('Bu surat taklifnomada ishlatilmoqda. Avval uni almashtiring yoki olib tashlang.');
  }
  const all = await getAllMeta();
  const parent = all.find((item) => item.id === assetId);
  if (!parent) throw new MediaError('Surat kutubxonada topilmadi.');
  const variants = all.filter((item) => item.kind === 'variant' && item.parentId === assetId);
  const cloudUrls = [parent.cloudUrl, ...variants.map((item) => item.cloudUrl)].filter(
    (url): url is string => Boolean(url),
  );
  const ids = [assetId, ...variants.map((item) => item.id)];
  const db = await openDb();
  const tx = db.transaction([META_STORE, BLOB_STORE], 'readwrite');
  for (const id of ids) {
    tx.objectStore(META_STORE).delete(id);
    tx.objectStore(BLOB_STORE).delete(`${id}:main`);
    tx.objectStore(BLOB_STORE).delete(`${id}:thumb`);
    revoke(id);
  }
  await txDone(tx);
  return { cloudUrls, variants: variants.map((item) => item.id) };
}

/** Removes a derived variant when its placement is replaced or removed. */
export async function deleteVariantIfOwned(ref: string, usedRefs: string[] = []): Promise<void> {
  const id = parseMediaRef(ref);
  if (!id) return;
  const meta = await getMeta(id);
  if (!meta || meta.kind !== 'variant') return;
  if (usedRefs.includes(ref)) return;
  const db = await openDb();
  const tx = db.transaction([META_STORE, BLOB_STORE], 'readwrite');
  tx.objectStore(META_STORE).delete(id);
  tx.objectStore(BLOB_STORE).delete(`${id}:main`);
  tx.objectStore(BLOB_STORE).delete(`${id}:thumb`);
  revoke(id);
  await txDone(tx);
}

export async function getAssetMeta(id: string): Promise<MediaAssetMeta | null> {
  return getMeta(id);
}

export async function getAssetSourceBlob(assetId: string): Promise<Blob | null> {
  return getBlob(assetId, 'main');
}

/** Removes every stored library asset and revokes cached blob URLs. */
export async function clearMediaLibrary(): Promise<void> {
  for (const url of urlCache.values()) URL.revokeObjectURL(url);
  urlCache.clear();
  if (typeof indexedDB === 'undefined') return;
  try {
    const db = await openDb();
    const tx = db.transaction([META_STORE, BLOB_STORE], 'readwrite');
    tx.objectStore(META_STORE).clear();
    tx.objectStore(BLOB_STORE).clear();
    await txDone(tx);
  } catch {
    // A browser without IndexedDB has no library to clear.
  }
}

export async function assetInUse(assetId: string, usedRefs: string[]): Promise<boolean> {
  return isAssetUsedBy(assetId, usedRefs);
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Moves a legacy base64 image out of the invitation and into the media store.
 * Returns either the cloud public URL (when signed in and upload works) or a
 * short local `media:<id>` reference.
 */
export async function migrateLegacyDataUrl(
  dataUrl: string,
  name: string,
  options: {
    accountId?: string | null;
    invitationId?: string;
    onCloudError?: (message: string) => void;
  } = {},
): Promise<string> {
  const blob = blobFromDataUrl(dataUrl);
  const file = new File([blob], `${name || 'surat'}.${blob.type === 'image/png' ? 'png' : blob.type === 'image/webp' ? 'webp' : 'jpg'}`, {
    type: blob.type || 'image/jpeg',
  });
  const { meta, processed } = await saveAssetFromFile(file, name || 'Eski surat');
  if (options.accountId) {
    try {
      const extension = processed.mime === 'image/webp' ? 'webp' : 'jpg';
      const url = await uploadMediaWithProgress(
        options.accountId,
        `${options.invitationId ?? 'inv'}-legacy-${meta.id}.${extension}`,
        processed.source,
      );
      await setAssetCloudUrl(meta.id, url);
      return url;
    } catch (error) {
      options.onCloudError?.(error instanceof Error ? error.message : 'Bulutga yuklanmadi.');
    }
  }
  return mediaRef(meta.id);
}
