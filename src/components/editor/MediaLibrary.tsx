import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Icon } from '../Icon';
import { Modal } from '../Modal';
import { SafeImage } from '../media/SafeImage';
import { useMediaThumb } from '../../hooks/useMediaSrc';
import {
  IMAGE_ACCEPT_ATTR,
  drawCropPreview,
  type CropSettings,
} from '../../lib/image';
import {
  assetInUse,
  createVariantFromAsset,
  deleteAsset,
  deleteVariantIfOwned,
  findAssetForRef,
  formatBytes,
  getAssetMeta,
  getAssetSourceBlob,
  listAssets,
  mediaRef,
  parseMediaRef,
  saveAssetFromFile,
  setAssetCloudUrl,
  type MediaAssetMeta,
  type MediaAssetView,
} from '../../lib/media';
import { deleteMediaByUrl, uploadMediaWithProgress } from '../../lib/remote';
import { getErrorMessage, normalizeError, reportError, withRetry } from '../../lib/errors';
import type { PhotoKey } from '../../lib/types';
import { fill, useLanguage, type TextKey } from '../../lib/i18n';

type SlotKey = PhotoKey;
type TargetKind = 'cover' | 'portrait' | 'secondary' | 'gallery';
type ApplyTarget =
  | { kind: 'cover' | 'portrait' | 'secondary' }
  | { kind: 'gallery'; index: number | null };

interface UploadJob {
  id: string;
  name: string;
  progress: number;
  label: string;
  status: 'working' | 'done' | 'error';
  message?: string;
}

interface CropRequest {
  asset: MediaAssetMeta;
  target: ApplyTarget;
  initialCrop: CropSettings | null;
}

interface MediaLibraryProps {
  accountId: string | null;
  invitationId: string;
  photos: Record<SlotKey, string>;
  gallery: string[];
  onPhotosChange: (photos: Record<SlotKey, string>) => void;
  onGalleryChange: (gallery: string[]) => void;
  onNotify: (message: string) => void;
}

type Translate = (key: TextKey) => string;

const SLOTS: ReadonlyArray<{
  key: SlotKey;
  labelKey: 'mediaSlotCover' | 'mediaSlotPortrait' | 'mediaSlotSecondary';
  aspect: number;
}> = [
  { key: 'cover', labelKey: 'mediaSlotCover', aspect: 3 / 4 },
  { key: 'portrait', labelKey: 'mediaSlotPortrait', aspect: 4 / 5 },
  { key: 'secondary', labelKey: 'mediaSlotSecondary', aspect: 4 / 3 },
];
const GALLERY_LIMIT = 8;
const GALLERY_ASPECT = 4 / 5;

function aspectFor(target: ApplyTarget): number {
  if (target.kind === 'gallery') return GALLERY_ASPECT;
  return SLOTS.find((slot) => slot.key === target.kind)?.aspect ?? 3 / 4;
}

function usageFor(target: ApplyTarget): string {
  return target.kind === 'gallery' ? 'gallery' : target.kind;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function targetLabel(target: ApplyTarget, tr: Translate): string {
  if (target.kind === 'gallery') {
    return target.index === null ? tr('mediaAddToGallery') : tr('mediaReplaceInGallery');
  }
  const slot = SLOTS.find((item) => item.key === target.kind);
  return slot ? tr(slot.labelKey) : tr('mediaPhotoFallback');
}

function refBadge(ref: string | null | undefined): 'cloud' | 'local' | 'legacy' | null {
  if (!ref) return null;
  if (parseMediaRef(ref)) return 'local';
  if (/^https?:\/\//i.test(ref)) return 'cloud';
  if (ref.startsWith('data:')) return 'legacy';
  return null;
}

function AssetCard({
  asset,
  busy,
  onPick,
  onDelete,
}: {
  asset: MediaAssetView;
  busy: boolean;
  onPick: () => void;
  onDelete: () => void;
}) {
  const { tr } = useLanguage();
  const thumb = useMediaThumb(asset.id);
  return (
    <li className="media-card">
      <button
        type="button"
        className="media-card__pick"
        onClick={onPick}
        disabled={busy}
        aria-label={fill(tr('mediaPickAria'), { name: asset.name })}
      >
        <span className="media-card__thumb">
          <SafeImage src={thumb || asset.cloudUrl || ''} alt={asset.name} />
        </span>
        <span className="media-card__name" title={asset.name}>
          {asset.name}
        </span>
        <span className="media-card__meta">
          {asset.width}×{asset.height} · {formatBytes(asset.size)}
          <span className={`media-badge${asset.cloudUrl ? ' is-cloud' : ''}`}>
            {asset.cloudUrl ? tr('mediaCloud') : tr('mediaLocal')}
          </span>
        </span>
      </button>
      <button
        type="button"
        className="icon-btn media-card__delete"
        onClick={onDelete}
        disabled={busy}
        title={tr('mediaRemoveTitle')}
        aria-label={fill(tr('mediaRemoveAria'), { name: asset.name })}
      >
        <Icon name="trash" size={13} />
      </button>
    </li>
  );
}

function CropDialog({
  request,
  accountId,
  invitationId,
  galleryCount,
  onClose,
  onApply,
  onNotify,
}: {
  request: CropRequest;
  accountId: string | null;
  invitationId: string;
  galleryCount: number;
  onClose: () => void;
  onApply: (target: ApplyTarget, ref: string) => void;
  onNotify: (message: string) => void;
}) {
  const { tr } = useLanguage();
  const { asset } = request;
  const [target, setTarget] = useState<ApplyTarget>(request.target);
  const [crop, setCrop] = useState<CropSettings>(() => ({
    aspect: aspectFor(request.target),
    zoom: clamp(request.initialCrop?.zoom ?? 1, 1, 4),
    offsetX: clamp(request.initialCrop?.offsetX ?? 0, -1, 1),
    offsetY: clamp(request.initialCrop?.offsetY ?? 0, -1, 1),
  }));
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dragRef = useRef<{ x: number; y: number; offsetX: number; offsetY: number } | null>(null);
  const aspect = aspectFor(target);

  useEffect(() => {
    setCrop((current) => ({ ...current, aspect: aspectFor(target) }));
  }, [target]);

  useEffect(() => {
    let alive = true;
    let release: (() => void) | null = null;
    const canvas = canvasRef.current;
    if (!canvas) return;
    void getAssetSourceBlob(asset.id)
      .then((blob) => {
        if (!alive || !blob || !canvasRef.current) return undefined;
        return drawCropPreview(canvasRef.current, blob, { ...crop, aspect });
      })
      .then((cleanup) => {
        if (!alive) cleanup?.();
        else release = cleanup ?? null;
      })
      .catch((caught) => {
        reportError(caught, { area: 'media', action: 'crop-preview' });
        if (alive) setError(getErrorMessage(caught, tr('mediaCropPreviewFail')));
      });
    return () => {
      alive = false;
      release?.();
    };
  }, [asset.id, crop.zoom, crop.offsetX, crop.offsetY, aspect, tr]);

  const galleryFull = target.kind === 'gallery' && target.index === null && galleryCount >= GALLERY_LIMIT;

  const selectTarget = (kind: TargetKind) => {
    if (busy) return;
    setTarget((current) => {
      if (kind === 'gallery') {
        const keepIndex = current.kind === 'gallery' ? current.index : request.target.kind === 'gallery' ? request.target.index : null;
        return { kind: 'gallery', index: keepIndex };
      }
      return { kind };
    });
  };

  const apply = async () => {
    if (busy || galleryFull) return;
    setBusy(true);
    setError(null);
    setProgress(6);
    try {
      const finalCrop: CropSettings = { ...crop, aspect: aspectFor(target), zoom: clamp(crop.zoom, 1, 4) };
      const maxEdge = target.kind === 'gallery' ? 1200 : 1400;
      setProgress(18);
      const { meta: variant, blob } = await createVariantFromAsset(
        asset.id,
        finalCrop,
        usageFor(target),
        maxEdge,
      );
      let ref = mediaRef(variant.id);
      if (accountId) {
        try {
          setProgress(35);
          const extension = variant.mime === 'image/webp' ? 'webp' : 'jpg';
          const url = await withRetry(
            () =>
              uploadMediaWithProgress(
                accountId,
                `${invitationId}-${asset.id}-${variant.id}.${extension}`,
                blob,
                (fraction) => setProgress(35 + Math.round(fraction * 60)),
              ),
            { attempts: 2, baseDelayMs: 900, context: { area: 'media', action: 'crop-cloud-upload' } },
          );
          await setAssetCloudUrl(variant.id, url);
          ref = url;
        } catch (cloudError) {
          reportError(cloudError, { area: 'media', action: 'crop-cloud-upload' });
          onNotify(
            fill(tr('mediaCloudUploadFail'), {
              error: getErrorMessage(cloudError, tr('mediaFailed')),
            }),
          );
        }
      }
      setProgress(100);
      onApply(target, ref);
    } catch (caught) {
      reportError(caught, { area: 'media', action: 'crop-apply' });
      setError(getErrorMessage(caught, tr('mediaCouldNotPrepare')));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open
      onClose={busy ? () => undefined : onClose}
      title={tr('mediaCropTitle')}
      eyebrow={tr('mediaLibraryTitle')}
      size="md"
      footer={
        <div className="media-crop__footer">
          <button
            type="button"
            className="btn btn--secondary btn--sm"
            onClick={onClose}
            disabled={busy}
          >
            {tr('commonCancel')}
          </button>
          <button
            type="button"
            className="btn btn--sm"
            onClick={() => void apply()}
            disabled={busy || galleryFull}
          >
            {busy
              ? fill(tr('mediaPreparingPct'), { pct: progress })
              : target.kind === 'gallery' && target.index === null
                ? tr('mediaAddToGallery')
                : tr('mediaApply')}
          </button>
        </div>
      }
    >
      <div className="media-crop">
        <div className="media-crop__targets" role="group" aria-label={tr('mediaCropTargetsAria')}>
          {SLOTS.map((slot) => (
            <button
              key={slot.key}
              type="button"
              className={`chip${target.kind === slot.key ? ' is-active' : ''}`}
              aria-pressed={target.kind === slot.key}
              onClick={() => selectTarget(slot.key)}
              disabled={busy}
            >
              {tr(slot.labelKey)}
            </button>
          ))}
          <button
            type="button"
            className={`chip${target.kind === 'gallery' ? ' is-active' : ''}`}
            aria-pressed={target.kind === 'gallery'}
            onClick={() => selectTarget('gallery')}
            disabled={busy || (galleryCount >= GALLERY_LIMIT && request.target.kind !== 'gallery')}
          >
            {target.kind === 'gallery' && target.index !== null
              ? fill(tr('mediaGalleryChipN'), { n: target.index + 1 })
              : tr('mediaGalleryChip')}
          </button>
        </div>

        <div className="media-crop__stage">
          <canvas
            ref={canvasRef}
            className="media-crop__canvas"
            tabIndex={0}
            aria-label={tr('mediaCropCanvasAria')}
            onKeyDown={(event) => {
              if (busy) return;
              const step = 0.04;
              if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
                event.preventDefault();
                const dir = event.key === 'ArrowLeft' ? 1 : -1;
                setCrop((current) => ({
                  ...current,
                  offsetX: clamp(current.offsetX + dir * step, -1, 1),
                }));
              } else if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
                event.preventDefault();
                const dir = event.key === 'ArrowUp' ? 1 : -1;
                setCrop((current) => ({
                  ...current,
                  offsetY: clamp(current.offsetY + dir * step, -1, 1),
                }));
              } else if (event.key === '+' || event.key === '=') {
                event.preventDefault();
                setCrop((current) => ({ ...current, zoom: clamp(current.zoom + 0.05, 1, 3) }));
              } else if (event.key === '-' || event.key === '_') {
                event.preventDefault();
                setCrop((current) => ({ ...current, zoom: clamp(current.zoom - 0.05, 1, 3) }));
              } else if (event.key === 'Home') {
                event.preventDefault();
                setCrop((current) => ({ ...current, zoom: 1, offsetX: 0, offsetY: 0 }));
              }
            }}
            onPointerDown={(event) => {
              if (busy) return;
              event.currentTarget.setPointerCapture(event.pointerId);
              dragRef.current = {
                x: event.clientX,
                y: event.clientY,
                offsetX: crop.offsetX,
                offsetY: crop.offsetY,
              };
            }}
            onPointerMove={(event) => {
              const drag = dragRef.current;
              if (!drag || busy) return;
              const rect = event.currentTarget.getBoundingClientRect();
              const dx = (event.clientX - drag.x) / Math.max(1, rect.width / 2);
              const dy = (event.clientY - drag.y) / Math.max(1, rect.height / 2);
              setCrop((current) => ({
                ...current,
                offsetX: clamp(drag.offsetX - dx, -1, 1),
                offsetY: clamp(drag.offsetY - dy, -1, 1),
              }));
            }}
            onPointerUp={() => {
              dragRef.current = null;
            }}
            onPointerCancel={() => {
              dragRef.current = null;
            }}
          />
          <p className="media-crop__hint">{tr('mediaCropHint')}</p>
        </div>

        <div className="media-crop__controls">
          <label className="media-crop__control">
            <span>{tr('mediaZoom')} · {crop.zoom.toFixed(2)}×</span>
            <input
              type="range"
              min={1}
              max={3}
              step={0.05}
              value={crop.zoom}
              onChange={(event) => {
                const zoom = Number(event.target.value);
                setCrop((current) => ({ ...current, zoom }));
              }}
              disabled={busy}
            />
          </label>
          <label className="media-crop__control">
            <span>{tr('mediaHorizontal')} · {Math.round(crop.offsetX * 100)}%</span>
            <input
              type="range"
              min={-1}
              max={1}
              step={0.02}
              value={crop.offsetX}
              onChange={(event) => {
                const offsetX = Number(event.target.value);
                setCrop((current) => ({ ...current, offsetX }));
              }}
              disabled={busy}
            />
          </label>
          <label className="media-crop__control">
            <span>{tr('mediaVertical')} · {Math.round(crop.offsetY * 100)}%</span>
            <input
              type="range"
              min={-1}
              max={1}
              step={0.02}
              value={crop.offsetY}
              onChange={(event) => {
                const offsetY = Number(event.target.value);
                setCrop((current) => ({ ...current, offsetY }));
              }}
              disabled={busy}
            />
          </label>
          <div className="media-crop__row">
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={() =>
                setCrop((current) => ({ ...current, zoom: 1, offsetX: 0, offsetY: 0 }))
              }
              disabled={busy}
            >
              {tr('mediaResetCenter')}
            </button>
            <span className="media-crop__meta">
              {asset.name} · {asset.width}×{asset.height} · {formatBytes(asset.size)}
            </span>
          </div>
        </div>

        <p className="field__hint">
          {fill(tr('mediaCropRatioNote'), {
            target: targetLabel(target, tr),
            ratio:
              aspect === GALLERY_ASPECT
                ? '4:5'
                : aspect === 4 / 3
                  ? '4:3'
                  : aspect === 4 / 5
                    ? '4:5'
                    : '3:4',
          })}
        </p>

        {busy || progress > 0 ? (
          <div className="media-progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}>
            <span className="media-progress__bar" style={{ width: `${progress}%` }} />
          </div>
        ) : null}
        {error ? (
          <p className="field__error" role="alert">
            {error}
          </p>
        ) : null}
        {galleryFull ? (
          <p className="field__error" role="alert">
            {fill(tr('mediaGalleryFullWithClear'), { max: GALLERY_LIMIT })}
          </p>
        ) : null}
      </div>
    </Modal>
  );
}

export function MediaLibrary({
  accountId,
  invitationId,
  photos,
  gallery,
  onPhotosChange,
  onGalleryChange,
  onNotify,
}: MediaLibraryProps) {
  const { tr } = useLanguage();
  const [assets, setAssets] = useState<MediaAssetView[]>([]);
  const [loading, setLoading] = useState(true);
  const [libraryError, setLibraryError] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [jobs, setJobs] = useState<UploadJob[]>([]);
  const [busy, setBusy] = useState(false);
  const [pendingTarget, setPendingTarget] = useState<ApplyTarget | null>(null);
  const [cropRequest, setCropRequest] = useState<CropRequest | null>(null);
  const [deleteRequest, setDeleteRequest] = useState<MediaAssetView | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleteUsed, setDeleteUsed] = useState(false);
  const jobCounter = useRef(0);
  const libraryRef = useRef<HTMLDivElement>(null);
  const jobsRef = useRef<HTMLDivElement>(null);
  const galleryRef = useRef(gallery);
  useEffect(() => {
    galleryRef.current = gallery;
  }, [gallery]);
  const commitGallery = useCallback(
    (next: string[]) => {
      galleryRef.current = next;
      onGalleryChange(next);
    },
    [onGalleryChange],
  );

  const allRefs = useMemo(() => [...Object.values(photos), ...gallery].filter(Boolean), [photos, gallery]);

  const refresh = useCallback(async () => {
    try {
      const next = await listAssets();
      setAssets(next);
      setLibraryError(null);
    } catch (error) {
      reportError(error, { area: 'media', action: 'list-library' });
      setLibraryError(getErrorMessage(error, tr('mediaLibraryLoadFail')));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const patchJob = (id: string, patch: Partial<UploadJob>) => {
    setJobs((current) => current.map((job) => (job.id === id ? { ...job, ...patch } : job)));
  };

  const uploadToCloud = async (objectName: string, blob: Blob, onFraction: (f: number) => void) => {
    if (!accountId) return null;
    const extension = blob.type === 'image/webp' ? 'webp' : 'jpg';
    // Upload is an upsert with a stable name, so one automatic retry is safe.
    return withRetry(
      () =>
        uploadMediaWithProgress(
          accountId,
          `${invitationId}-${objectName}.${extension}`,
          blob,
          onFraction,
        ),
      {
        attempts: 2,
        baseDelayMs: 900,
        context: { area: 'media', action: 'cloud-upload' },
      },
    );
  };

  /** Creates a gallery variant from a stored asset with default 4:5 centring. */
  const addAssetToGallery = async (
    asset: MediaAssetMeta,
    index: number | null,
    jobId?: string,
  ) => {
    const { meta: variant, blob } = await createVariantFromAsset(
      asset.id,
      { aspect: GALLERY_ASPECT, zoom: 1, offsetX: 0, offsetY: 0 },
      'gallery',
      1200,
    );
    let ref = mediaRef(variant.id);
    if (accountId) {
      try {
        patchJob(jobId ?? '', { progress: 82, label: tr('mediaUploadingCloud') });
        const url = await uploadToCloud(`${asset.id}-${variant.id}`, blob, (fraction) =>
          patchJob(jobId ?? '', {
            progress: 82 + Math.round(fraction * 14),
            label: `${tr('mediaUploadingCloud')} ${Math.round(fraction * 100)}%`,
          }),
        );
        if (url) {
          await setAssetCloudUrl(variant.id, url);
          ref = url;
        }
      } catch (cloudError) {
        const reason = getErrorMessage(cloudError, tr('mediaFailed'));
        reportError(cloudError, { area: 'media', action: 'gallery-cloud-upload' });
        setUploadError(fill(tr('mediaCloudUploadFail'), { error: reason }));
      }
    }
    const next = [...galleryRef.current];
    if (index !== null && index >= 0 && index < next.length) {
      const previous = next[index];
      next[index] = ref;
      commitGallery(next);
      void deleteVariantIfOwned(previous, next).catch(() => undefined);
    } else if (next.length < GALLERY_LIMIT) {
      next.push(ref);
      commitGallery(next);
    }
  };

  const runJob = async (
    file: File,
    id: string,
    mode: 'library' | { kind: 'slot'; slot: SlotKey } | { kind: 'gallery'; index: number | null },
  ) => {
    patchJob(id, { progress: 3, label: tr('mediaChecking'), status: 'working' });
    try {
      const { meta, processed } = await saveAssetFromFile(file, file.name, {
        originalSize: file.size,
        onProgress: (fraction, label) =>
          patchJob(id, { progress: Math.max(3, Math.round(fraction * 55)), label }),
      });
      patchJob(id, { progress: 58, label: tr('mediaSavingLibrary') });
      let cloudNote = '';
      let cloudFailed = false;
      if (accountId) {
        try {
          patchJob(id, { progress: 64, label: tr('mediaUploadingCloud') });
          const url = await uploadToCloud(`${meta.id}`, processed.source, (fraction) =>
            patchJob(id, {
              progress: 64 + Math.round(fraction * 20),
              label: `${tr('mediaUploadingCloud')} ${Math.round(fraction * 100)}%`,
            }),
          );
          if (url) {
            await setAssetCloudUrl(meta.id, url);
            cloudNote = tr('mediaCloudSaved');
          }
        } catch (cloudError) {
          cloudFailed = true;
          const reason = getErrorMessage(cloudError, tr('mediaFailed'));
          reportError(cloudError, { area: 'media', action: 'cloud-upload' });
          cloudNote = fill(tr('mediaLocalSavedReason'), { reason });
          setUploadError(fill(tr('mediaCloudUploadFailLibrary'), { error: reason }));
        }
      } else {
        cloudNote = tr('mediaLocalSaved');
      }

      await refresh();

      if (mode === 'library') {
        patchJob(id, { progress: 100, label: cloudNote, status: 'done', message: cloudFailed ? cloudNote : undefined });
        return;
      }

      if (mode.kind === 'slot') {
        patchJob(id, { progress: 100, label: cloudNote, status: 'done', message: cloudFailed ? cloudNote : undefined });
        if (mode.slot === 'cover' || mode.slot === 'portrait' || mode.slot === 'secondary') {
          setCropRequest({
            asset: meta,
            target: { kind: mode.slot },
            initialCrop: {
              aspect: aspectFor({ kind: mode.slot }),
              zoom: 1,
              offsetX: 0,
              offsetY: 0,
            },
          });
        }
        return;
      }

      // Direct gallery upload: apply a centred 4:5 crop right away.
      if (mode.index === null && galleryRef.current.length >= GALLERY_LIMIT) {
        patchJob(id, {
          progress: 100,
          label: tr('mediaSavedCloudFull'),
          status: 'done',
        });
        setUploadError(fill(tr('mediaGalleryFull'), { max: GALLERY_LIMIT }));
        return;
      }
      patchJob(id, { progress: 78, label: tr('mediaCropPreparing') });
      await addAssetToGallery(meta, mode.index, id);
      patchJob(id, { progress: 100, label: cloudNote || tr('mediaReady'), status: 'done', message: cloudFailed ? cloudNote : undefined });
    } catch (error) {
      // Invalid files are normal user mistakes; only log unexpected failures.
      if (normalizeError(error).kind !== 'validation') {
        reportError(error, { area: 'media', action: 'upload-file' });
      }
      const message = getErrorMessage(error, tr('mediaUploadFail'));
      patchJob(id, {
        progress: 100,
        label: tr('mediaFailed'),
        status: 'error',
        message,
      });
      setUploadError(message);
    }
  };

  const handleFiles = async (
    fileList: FileList | File[] | null,
    mode: 'library' | { kind: 'slot'; slot: SlotKey } | { kind: 'gallery'; index: number | null } = 'library',
  ) => {
    const files = Array.from(fileList ?? []);
    if (files.length === 0) return;
    const limit = mode === 'library' ? 20 : 12;
    const selected = files.slice(0, limit);
    if (files.length > limit) {
      setUploadError(fill(tr('mediaTooManyFiles'), { limit }));
    } else {
      setUploadError(null);
    }
    setBusy(true);
    const created: Array<{ id: string; file: File }> = selected.map((file) => {
      jobCounter.current += 1;
      const id = `job-${jobCounter.current}`;
      return { id, file };
    });
    setJobs((current) => [
      ...current,
      ...created.map(({ id, file }) => ({
        id,
        name: file.name || tr('mediaPhotoFallback'),
        progress: 0,
        label: tr('mediaQueue'),
        status: 'working' as const,
      })),
    ]);
    for (const { id, file } of created) {
      await runJob(file, id, mode);
    }
    setBusy(false);
  };

  const openCropForAsset = async (assetId: string, target: ApplyTarget, initialCrop: CropSettings | null) => {
    const meta = await getAssetMeta(assetId);
    if (!meta) {
      setUploadError(tr('mediaSourceMissing'));
      return;
    }
    setCropRequest({ asset: meta, target, initialCrop });
  };

  const pickAsset = (asset: MediaAssetView) => {
    const target: ApplyTarget = pendingTarget ?? { kind: 'cover' };
    void openCropForAsset(asset.id, target, null);
    setPendingTarget(null);
  };

  const cropExisting = async (ref: string, target: ApplyTarget) => {
    try {
      const found = await findAssetForRef(ref);
      if (!found) {
        onNotify('Bu surat kutubxonada topilmadi. Uni qayta yuklab kadrlash mumkin.');
        return;
      }
      setCropRequest({
        asset: found.asset,
        target,
        initialCrop: found.crop ?? { ...{ aspect: aspectFor(target), zoom: 1, offsetX: 0, offsetY: 0 } },
      });
    } catch {
      setUploadError(tr('mediaCropOpenFail'));
    }
  };

  const applyCrop = (target: ApplyTarget, ref: string) => {
    const previousPhotos = { ...photos };
    const previousGallery = [...galleryRef.current];
    if (target.kind === 'gallery') {
      const next = [...galleryRef.current];
      let oldRef: string | null = null;
      if (target.index !== null && target.index >= 0 && target.index < next.length) {
        oldRef = next[target.index];
        next[target.index] = ref;
      } else if (next.length < GALLERY_LIMIT) {
        next.push(ref);
      } else {
        setUploadError(fill(tr('mediaGalleryFullShort'), { max: GALLERY_LIMIT }));
        return;
      }
      commitGallery(next);
      if (oldRef) void deleteVariantIfOwned(oldRef, [...Object.values(previousPhotos), ...next]).catch(() => undefined);
    } else {
      const oldRef = previousPhotos[target.kind];
      const next = { ...previousPhotos, [target.kind]: ref };
      onPhotosChange(next);
      if (oldRef) void deleteVariantIfOwned(oldRef, [...Object.values(next), ...previousGallery]).catch(() => undefined);
    }
    setCropRequest(null);
    setUploadError(null);
    onNotify(refBadge(ref) === 'cloud' ? 'Surat joylandi va bulutga yuklandi.' : 'Surat joylandi (mahalliy kutubxona).');
  };

  const removeSlot = (slot: SlotKey) => {
    const oldRef = photos[slot];
    const next = { ...photos, [slot]: '' };
    onPhotosChange(next);
    if (oldRef) void deleteVariantIfOwned(oldRef, [...Object.values(next), ...gallery]).catch(() => undefined);
  };

  const moveGallery = (index: number, direction: -1 | 1) => {
    const next = [...galleryRef.current];
    const to = index + direction;
    if (to < 0 || to >= next.length) return;
    const [item] = next.splice(index, 1);
    next.splice(to, 0, item);
    commitGallery(next);
  };

  const removeGalleryAt = (index: number) => {
    const current = [...galleryRef.current];
    const removed = current[index];
    const next = current.filter((_, i) => i !== index);
    commitGallery(next);
    if (removed) void deleteVariantIfOwned(removed, [...Object.values(photos), ...next]).catch(() => undefined);
  };

  const requestDelete = async (asset: MediaAssetView) => {
    setDeleteError(null);
    setDeleteRequest(asset);
    setDeleteUsed(false);
    try {
      const used = await assetInUse(asset.id, [...Object.values(photos), ...gallery]);
      setDeleteUsed(used);
    } catch {
      setDeleteUsed(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteRequest) return;
    setDeleteBusy(true);
    setDeleteError(null);
    try {
      const { cloudUrls } = await deleteAsset(deleteRequest.id, [...Object.values(photos), ...gallery]);
      let cloudWarning = '';
      if (accountId && cloudUrls.length > 0) {
        for (const url of cloudUrls) {
          try {
            await deleteMediaByUrl(url);
          } catch (cloudError) {
            reportError(cloudError, { area: 'media', action: 'delete-cloud-file' });
            cloudWarning = getErrorMessage(cloudError, tr('mediaDeleteCloudWarn'));
          }
        }
      }
      setDeleteRequest(null);
      await refresh();
      onNotify(
        cloudWarning
          ? fill(tr('mediaDeletedLocalOnly'), { warning: cloudWarning })
          : tr('mediaDeleted'),
      );
    } catch (error) {
      reportError(error, { area: 'media', action: 'delete-asset' });
      setDeleteError(getErrorMessage(error, tr('mediaDeleteFail')));
    } finally {
      setDeleteBusy(false);
    }
  };

  const chooseFromLibrary = (target: ApplyTarget) => {
    setPendingTarget(target);
    libraryRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const localCount = allRefs.filter((ref) => refBadge(ref) === 'local').length;

  return (
    <div className="media-lib">
      <div ref={libraryRef} className="media-lib__panel">
        <div className="media-lib__head">
          <div>
            <span className="field__label">{tr('mediaLibraryTitle')}</span>
            <p className="field__hint">
              {accountId ? tr('mediaCloudHintOn') : tr('mediaCloudHintOff')}
            </p>
          </div>
          <span className="media-lib__count">
            {fill(tr('mediaCount'), { count: assets.length })}
          </span>
        </div>

        <div
          className={`ws-drop${busy ? ' is-busy' : ''}`}
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            void handleFiles(event.dataTransfer.files, 'library');
          }}
        >
          <Icon name="upload" size={18} />
          <div>
            <strong>{tr('mediaDropTitle')}</strong>
            <span>{tr('mediaDropNote')}</span>
          </div>
          <label className="btn btn--secondary btn--sm">
            {tr('mediaChooseFile')}
            <input
              type="file"
              accept={IMAGE_ACCEPT_ATTR}
              multiple
              className="visually-hidden"
              disabled={busy}
              onChange={(event) => {
                void handleFiles(event.target.files, 'library');
                event.target.value = '';
              }}
            />
          </label>
        </div>

        {jobs.length > 0 ? (
          <div ref={jobsRef} className="media-jobs" aria-live="polite">
            {jobs.map((job) => (
              <div key={job.id} className={`media-job${job.status === 'error' ? ' is-error' : ''}`}>
                <div className="media-job__top">
                  <span className="media-job__name" title={job.name}>
                    {job.name}
                  </span>
                  <span className="media-job__pct">
                    {job.status === 'working'
                      ? `${job.progress}%`
                      : job.status === 'done'
                        ? tr('mediaReady')
                        : tr('mediaFailed')}
                  </span>
                </div>
                <div
                  className="media-progress"
                  role="progressbar"
                  aria-label={fill(tr('mediaUploadingAria'), { name: job.name })}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={job.progress}
                >
                  <span
                    className={`media-progress__bar${job.status === 'error' ? ' is-error' : ''}`}
                    style={{ width: `${job.progress}%` }}
                  />
                </div>
                <span className="media-job__label">
                  {job.label}
                  {job.message && job.message !== job.label ? ` · ${job.message}` : ''}
                </span>
              </div>
            ))}
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={() => setJobs((current) => current.filter((job) => job.status === 'working'))}
              disabled={busy}
            >
              {tr('mediaClearDone')}
            </button>
          </div>
        ) : null}

        {uploadError ? (
          <p className="field__error" role="alert">
            {uploadError}
          </p>
        ) : null}
        {libraryError ? (
          <p className="field__error" role="alert">
            {libraryError}
          </p>
        ) : null}
        {localCount > 0 ? (
          <p className="field__hint">
            {fill(tr('mediaLocalCount'), { count: localCount })}
          </p>
        ) : null}

        {pendingTarget ? (
          <div className="inline-notice media-lib__pending">
            <Icon name="image" size={14} />
            <span>
              {fill(tr('mediaPickForTarget'), { target: targetLabel(pendingTarget, tr) })}
            </span>
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={() => setPendingTarget(null)}
            >
              {tr('commonCancel')}
            </button>
          </div>
        ) : null}

        {loading ? (
          <p className="field__hint">{tr('mediaLibraryLoading')}</p>
        ) : assets.length === 0 ? (
          <div className="media-empty">
            <Icon name="image" size={22} />
            <strong>{tr('mediaEmptyTitle')}</strong>
            <span>{tr('mediaEmptyText')}</span>
          </div>
        ) : (
          <ul className="media-grid">
            {assets.map((asset) => (
              <AssetCard
                key={asset.id}
                asset={asset}
                busy={busy}
                onPick={() => pickAsset(asset)}
                onDelete={() => void requestDelete(asset)}
              />
            ))}
          </ul>
        )}
      </div>

      <PanelSlot
        title={tr('mediaPanelTitle')}
        hint={tr('mediaPanelHint')}
      >
        {SLOTS.map((slot) => {
          const ref = photos[slot.key];
          const badge = refBadge(ref);
          const templateLabel =
            slot.key === 'cover'
              ? tr('mediaTemplateCover')
              : slot.key === 'portrait'
                ? tr('mediaTemplatePortrait')
                : tr('mediaTemplateDetail');
          const slotLabel = tr(slot.labelKey);
          return (
            <div key={slot.key} className="media-slot">
              <div className="media-slot__preview">
                {ref ? (
                  <SafeImage
                    src={ref}
                    alt={fill(tr('mediaSlotPreview'), { label: slotLabel })}
                    fallbackSrc="/images/og-default.jpg"
                  />
                ) : (
                  <span className="media-slot__empty">
                    <Icon name="image" size={18} />
                    {templateLabel}
                  </span>
                )}
              </div>
              <div className="media-slot__body">
                <span className="field__label">
                  {slotLabel}
                  {badge ? (
                    <span className={`media-badge${badge === 'cloud' ? ' is-cloud' : ''}`}>
                      {badge === 'cloud'
                        ? tr('mediaCloud')
                        : badge === 'legacy'
                          ? tr('mediaLegacy')
                          : tr('mediaLocal')}
                    </span>
                  ) : null}
                </span>
                <div className="media-slot__actions">
                  <button
                    type="button"
                    className="btn btn--secondary btn--sm"
                    onClick={() => chooseFromLibrary({ kind: slot.key })}
                    disabled={busy}
                  >
                    {tr('mediaSelectFromLibrary')}
                  </button>
                  <label className="btn btn--secondary btn--sm">
                    <Icon name="upload" size={13} />
                    {ref ? tr('mediaReplace') : tr('mediaUpload')}
                    <input
                      type="file"
                      accept={IMAGE_ACCEPT_ATTR}
                      className="visually-hidden"
                      disabled={busy}
                      onChange={(event) => {
                        const file = event.target.files?.[0];
                        if (file) void handleFiles([file], { kind: 'slot', slot: slot.key });
                        event.target.value = '';
                      }}
                    />
                  </label>
                  {ref ? (
                    <>
                      <button
                        type="button"
                        className="btn btn--ghost btn--sm"
                        onClick={() => void cropExisting(ref, { kind: slot.key })}
                        disabled={busy}
                        title={tr('mediaRecropTitle')}
                      >
                        {tr('mediaCrop')}
                      </button>
                      <button
                        type="button"
                        className="btn btn--ghost btn--sm"
                        onClick={() => removeSlot(slot.key)}
                        disabled={busy}
                      >
                        {tr('mediaRemove')}
                      </button>
                    </>
                  ) : null}
                </div>
              </div>
            </div>
          );
        })}
      </PanelSlot>

      <div className="field media-gallery">
        <span className="field__label">
          {fill(tr('mediaGalleryLabel'), { count: gallery.length, max: GALLERY_LIMIT })}
        </span>
        <span className="field__hint">{tr('mediaGalleryHint')}</span>
        {gallery.length > 0 ? (
          <ol className="gallery-grid">
            {gallery.map((ref, index, all) => {
              const badge = refBadge(ref);
              return (
                <li className="gallery-card" key={`${index}-${ref.slice(-18)}`}>
                  <SafeImage
                    src={ref}
                    alt={fill(tr('mediaGalleryAlt'), { n: index + 1 })}
                    fallbackSrc="/images/og-default.jpg"
                  />
                  {badge ? (
                    <span className={`media-badge gallery-card__badge${badge === 'cloud' ? ' is-cloud' : ''}`}>
                      {badge === 'cloud'
                        ? tr('mediaCloud')
                        : badge === 'legacy'
                          ? tr('mediaLegacy')
                          : tr('mediaLocal')}
                    </span>
                  ) : null}
                  <div className="gallery-card__tools">
                    <button
                      type="button"
                      className="icon-btn"
                      aria-label={fill(tr('mediaMoveLeftAria'), { n: index + 1 })}
                      disabled={index === 0}
                      onClick={() => moveGallery(index, -1)}
                    >
                      <Icon name="arrow-left" size={13} />
                    </button>
                    <button
                      type="button"
                      className="icon-btn"
                      aria-label={fill(tr('mediaMoveRightAria'), { n: index + 1 })}
                      disabled={index === all.length - 1}
                      onClick={() => moveGallery(index, 1)}
                    >
                      <Icon name="arrow-right" size={13} />
                    </button>
                    <button
                      type="button"
                      className="icon-btn"
                      title={tr('mediaCrop')}
                      aria-label={fill(tr('mediaCropPhotoAria'), { n: index + 1 })}
                      onClick={() => void cropExisting(ref, { kind: 'gallery', index })}
                    >
                      <Icon name="edit" size={13} />
                    </button>
                    <label className="icon-btn gallery-card__replace" title={tr('mediaReplaceFileTitle')}>
                      <Icon name="upload" size={13} />
                      <span className="visually-hidden">
                        {fill(tr('mediaReplaceFileAria'), { n: index + 1 })}
                      </span>
                      <input
                        type="file"
                        accept={IMAGE_ACCEPT_ATTR}
                        className="visually-hidden"
                        disabled={busy}
                        onChange={(event) => {
                          const file = event.target.files?.[0];
                          if (file) void handleFiles([file], { kind: 'gallery', index });
                          event.target.value = '';
                        }}
                      />
                    </label>
                    <button
                      type="button"
                      className="icon-btn"
                      aria-label={fill(tr('mediaRemovePhotoAria'), { n: index + 1 })}
                      onClick={() => removeGalleryAt(index)}
                    >
                      <Icon name="close" size={13} />
                    </button>
                  </div>
                </li>
              );
            })}
          </ol>
        ) : (
          <p className="field__hint">{tr('mediaGalleryEmpty')}</p>
        )}

        <div className="media-gallery__actions">
          <label className={`btn btn--secondary btn--sm gallery-add${busy || gallery.length >= GALLERY_LIMIT ? ' is-disabled' : ''}`}>
            <Icon name="plus" size={13} />
            {busy ? tr('mediaUploading') : tr('mediaAddPhoto')}
            <input
              type="file"
              accept={IMAGE_ACCEPT_ATTR}
              multiple
              className="visually-hidden"
              disabled={busy || gallery.length >= GALLERY_LIMIT}
              onChange={(event) => {
                void handleFiles(event.target.files, { kind: 'gallery', index: null });
                event.target.value = '';
              }}
            />
          </label>
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={() => chooseFromLibrary({ kind: 'gallery', index: null })}
            disabled={busy || gallery.length >= GALLERY_LIMIT}
          >
            {tr('mediaAddFromLibrary')}
          </button>
        </div>
      </div>

      {cropRequest ? (
        <CropDialog
          request={cropRequest}
          accountId={accountId}
          invitationId={invitationId}
          galleryCount={gallery.length}
          onClose={() => setCropRequest(null)}
          onApply={applyCrop}
          onNotify={onNotify}
        />
      ) : null}

      <Modal
        open={Boolean(deleteRequest)}
        onClose={() => {
          if (!deleteBusy) setDeleteRequest(null);
        }}
        title={tr('mediaDeleteTitle')}
        eyebrow={tr('mediaLibraryTitle')}
        size="sm"
        footer={
          <div className="media-crop__footer">
            <button
              type="button"
              className="btn btn--secondary btn--sm"
              onClick={() => setDeleteRequest(null)}
              disabled={deleteBusy}
            >
              {tr('commonCancel')}
            </button>
            {!deleteUsed ? (
              <button
                type="button"
                className="btn btn--sm"
                onClick={() => void confirmDelete()}
                disabled={deleteBusy}
              >
                {deleteBusy ? tr('commonDeleting') : tr('commonDelete')}
              </button>
            ) : null}
          </div>
        }
      >
            {deleteRequest ? (
          <div className="media-delete">
            <p>
              <strong>{deleteRequest.name}</strong> ({deleteRequest.width}×{deleteRequest.height} ·{' '}
              {formatBytes(deleteRequest.size)}){' '}
              {fill(tr('mediaDeleteConfirm'), { count: 1 })}
            </p>
            {deleteUsed ? (
              <p className="field__error" role="alert">
                {tr('mediaDeleteUsed')}
              </p>
            ) : (
              <p className="field__hint">
                {tr('mediaDeleteDone')}
                {tr('mediaDeleteAllCloud')}
              </p>
            )}
            {deleteError ? (
              <p className="field__error" role="alert">
                {deleteError}
              </p>
            ) : null}
          </div>
        ) : null}
      </Modal>
    </div>
  );
}

function PanelSlot({
  title,
  hint,
  children,
}: {
  title: string;
  hint: string;
  children: ReactNode;
}) {
  return (
    <details className="ws-group media-lib__slots" open>
      <summary className="ws-group__head">
        <span className="ws-group__icon">
          <Icon name="image" size={14} />
        </span>
        <span className="ws-group__titles">
          <span className="ws-group__title">{title}</span>
          <span className="ws-group__hint">{hint}</span>
        </span>
        <Icon name="chevron-down" size={15} className="ws-group__chevron" />
      </summary>
      <div className="ws-group__body">{children}</div>
    </details>
  );
}
