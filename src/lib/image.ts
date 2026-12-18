/**
 * Client-side image pipeline for the media library.
 *
 * Every accepted file is decoded by the browser, validated by its real bytes
 * (not only the file name or MIME header) and re-rendered through a canvas.
 * Re-rendering drops EXIF/GPS blocks and other embedded metadata. Two sizes
 * are produced: a capped source image and a small thumbnail.
 */

export type ImageErrorCode = 'empty' | 'type' | 'size' | 'dimensions' | 'decode' | 'canvas';

export class ImageError extends Error {
  readonly code: ImageErrorCode;
  constructor(code: ImageErrorCode, message: string) {
    super(message);
    this.name = 'ImageError';
    this.code = code;
  }
}

export const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const IMAGE_ACCEPT_ATTR = 'image/jpeg,image/png,image/webp';
export const MAX_SOURCE_BYTES = 12 * 1024 * 1024;
export const MIN_EDGE = 64;
export const MAX_EDGE = 12_000;
export const MAX_PIXELS = 50_000_000;

export type SupportedMime = (typeof ACCEPTED_IMAGE_TYPES)[number];

export interface CropSettings {
  /** Width / height of the visible frame. */
  aspect: number;
  /** 1 = fit the frame, larger values zoom in. */
  zoom: number;
  /** -1..1 pan inside the available frame. */
  offsetX: number;
  offsetY: number;
}

export interface CropRect {
  sx: number;
  sy: number;
  sw: number;
  sh: number;
}

export interface ProcessedImage {
  source: Blob;
  width: number;
  height: number;
  thumb: Blob;
  thumbWidth: number;
  thumbHeight: number;
  mime: SupportedMime;
  size: number;
  originalSize: number;
}

export interface ProcessOptions {
  maxEdge?: number;
  thumbEdge?: number;
  quality?: number;
  thumbQuality?: number;
  onProgress?: (fraction: number, label: string) => void;
}

export interface CroppedImage {
  blob: Blob;
  width: number;
  height: number;
  mime: SupportedMime;
}

/** Reads the format from the first bytes so a renamed file cannot pass as an image. */
export async function sniffImageMime(blob: Blob): Promise<SupportedMime | null> {
  const head = new Uint8Array(await blob.slice(0, 16).arrayBuffer());
  if (head.length >= 3 && head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff) {
    return 'image/jpeg';
  }
  const png = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (head.length >= 8 && png.every((byte, index) => head[index] === byte)) return 'image/png';
  if (
    head.length >= 12 &&
    head[0] === 0x52 &&
    head[1] === 0x49 &&
    head[2] === 0x46 &&
    head[3] === 0x46 &&
    head[8] === 0x57 &&
    head[9] === 0x45 &&
    head[10] === 0x42 &&
    head[11] === 0x50
  ) {
    return 'image/webp';
  }
  return null;
}

interface DecodedImage {
  source: CanvasImageSource;
  width: number;
  height: number;
  release: () => void;
}

function decodeWithImageElement(blob: Blob): Promise<DecodedImage> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const image = new Image();
    image.decoding = 'async';
    image.onload = () => {
      resolve({
        source: image,
        width: image.naturalWidth,
        height: image.naturalHeight,
        release: () => URL.revokeObjectURL(url),
      });
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new ImageError('decode', 'Rasm fayli shikastlangan yoki o‘qib bo‘lmadi.'));
    };
    image.src = url;
  });
}

async function decodeImage(blob: Blob): Promise<DecodedImage> {
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(blob, { imageOrientation: 'from-image' });
      return {
        source: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        release: () => bitmap.close(),
      };
    } catch {
      // Fall through to the <img> decoder (some browsers reject options).
    }
  }
  return decodeWithImageElement(blob);
}

function checkDimensions(width: number, height: number): void {
  if (!width || !height) {
    throw new ImageError('dimensions', 'Rasm o‘lchamini aniqlab bo‘lmadi.');
  }
  if (width < MIN_EDGE || height < MIN_EDGE) {
    throw new ImageError('dimensions', `Rasm juda kichik. Kamida ${MIN_EDGE}×${MIN_EDGE} px bo‘lsin.`);
  }
  if (width > MAX_EDGE || height > MAX_EDGE) {
    throw new ImageError(
      'dimensions',
      `Rasm o‘lchami juda katta. Eng katta tomoni ${MAX_EDGE} px dan oshmasin.`,
    );
  }
  if (width * height > MAX_PIXELS) {
    throw new ImageError('dimensions', 'Rasm juda katta (50 megapikseldan oshmasin).');
  }
}

let cachedOutputMime: SupportedMime | null = null;

function canEncode(mime: SupportedMime): boolean {
  const canvas = document.createElement('canvas');
  canvas.width = 1;
  canvas.height = 1;
  try {
    return canvas.toDataURL(mime).startsWith(`data:${mime}`);
  } catch {
    return false;
  }
}

export function preferredOutputMime(): SupportedMime {
  if (cachedOutputMime) return cachedOutputMime;
  cachedOutputMime = canEncode('image/webp') ? 'image/webp' : 'image/jpeg';
  return cachedOutputMime;
}

function canvasToBlob(canvas: HTMLCanvasElement, mime: SupportedMime, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    try {
      canvas.toBlob(
        (blob) => {
          if (blob) resolve(blob);
          else reject(new ImageError('canvas', 'Rasmni saqlash imkonsiz (canvas).'));
        },
        mime,
        quality,
      );
    } catch {
      reject(new ImageError('canvas', 'Rasmni qayta ishlash imkonsiz (canvas).'));
    }
  });
}

function scaledSize(width: number, height: number, maxEdge: number): { width: number; height: number } {
  const scale = Math.min(1, maxEdge / Math.max(width, height));
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

function renderScaled(image: DecodedImage, maxEdge: number): HTMLCanvasElement {
  const target = scaledSize(image.width, image.height, maxEdge);
  const canvas = document.createElement('canvas');
  canvas.width = target.width;
  canvas.height = target.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new ImageError('canvas', 'Rasmni qayta ishlash imkonsiz (canvas).');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(image.source, 0, 0, target.width, target.height);
  return canvas;
}

/**
 * Validates an uploaded image, strips metadata by re-encoding it, and returns
 * an optimised source blob plus a thumbnail. Never writes a data URL.
 */
export async function processImageFile(file: File, options: ProcessOptions = {}): Promise<ProcessedImage> {
  const {
    maxEdge = 2000,
    thumbEdge = 320,
    quality = 0.86,
    thumbQuality = 0.74,
    onProgress,
  } = options;
  const progress = (fraction: number, label: string) => onProgress?.(fraction, label);

  progress(0.04, 'Tekshirilmoqda…');
  if (!file || file.size === 0) {
    throw new ImageError('empty', 'Fayl bo‘sh.');
  }
  const sniffed = await sniffImageMime(file);
  if (!sniffed) {
    if (file.type && !(ACCEPTED_IMAGE_TYPES as readonly string[]).includes(file.type)) {
      throw new ImageError('type', 'Faqat JPG, PNG yoki WebP formatidagi rasm yuklash mumkin.');
    }
    throw new ImageError('type', 'Fayl haqiqiy JPG, PNG yoki WebP rasm emas.');
  }
  if (file.size > MAX_SOURCE_BYTES) {
    throw new ImageError(
      'size',
      `Rasm hajmi ${Math.round(MAX_SOURCE_BYTES / (1024 * 1024))} MB dan oshmasligi kerak.`,
    );
  }

  progress(0.16, 'O‘qilmoqda…');
  const decoded = await decodeImage(file);
  try {
    checkDimensions(decoded.width, decoded.height);
    progress(0.34, 'Optimallashtirilmoqda…');
    const mime = preferredOutputMime();
    const sourceCanvas = renderScaled(decoded, maxEdge);
    const source = await canvasToBlob(sourceCanvas, mime, quality);
    progress(0.66, 'Miniatura yaratilmoqda…');
    const thumbCanvas = renderScaled(decoded, thumbEdge);
    const thumb = await canvasToBlob(thumbCanvas, mime, thumbQuality);
    progress(0.9, 'Tayyorlanmoqda…');
    return {
      source,
      width: sourceCanvas.width,
      height: sourceCanvas.height,
      thumb,
      thumbWidth: thumbCanvas.width,
      thumbHeight: thumbCanvas.height,
      mime,
      size: source.size,
      originalSize: file.size,
    };
  } finally {
    decoded.release();
  }
}

/** Computes the source rectangle for a cover-fit crop with zoom and pan. */
export function computeCropRect(
  imageWidth: number,
  imageHeight: number,
  crop: CropSettings,
): CropRect {
  const aspect = crop.aspect > 0 ? crop.aspect : 1;
  const zoom = Math.min(4, Math.max(1, crop.zoom || 1));
  let baseW: number;
  let baseH: number;
  if (imageWidth / imageHeight > aspect) {
    baseH = imageHeight;
    baseW = imageHeight * aspect;
  } else {
    baseW = imageWidth;
    baseH = imageWidth / aspect;
  }
  const sw = baseW / zoom;
  const sh = baseH / zoom;
  const baseX = (imageWidth - baseW) / 2;
  const baseY = (imageHeight - baseH) / 2;
  const skipX = (baseW - sw) / 2;
  const skipY = (baseH - sh) / 2;
  const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
  const offsetX = clamp(crop.offsetX || 0, -1, 1);
  const offsetY = clamp(crop.offsetY || 0, -1, 1);
  const sx = clamp(baseX + skipX + offsetX * skipX, 0, Math.max(0, imageWidth - sw));
  const sy = clamp(baseY + skipY + offsetY * skipY, 0, Math.max(0, imageHeight - sh));
  return { sx, sy, sw, sh };
}

/** Renders a cropped, metadata-free variant from a stored source image. */
export async function renderCropBlob(
  sourceBlob: Blob,
  crop: CropSettings,
  maxEdge = 1400,
  quality = 0.85,
): Promise<CroppedImage> {
  const decoded = await decodeImage(sourceBlob);
  try {
    const rect = computeCropRect(decoded.width, decoded.height, crop);
    const scale = Math.min(1, maxEdge / Math.max(rect.sw, rect.sh));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(rect.sw * scale));
    canvas.height = Math.max(1, Math.round(rect.sh * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new ImageError('canvas', 'Rasmni kesib bo‘lmadi (canvas).');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(decoded.source, rect.sx, rect.sy, rect.sw, rect.sh, 0, 0, canvas.width, canvas.height);
    const mime = preferredOutputMime();
    const blob = await canvasToBlob(canvas, mime, quality);
    return { blob, width: canvas.width, height: canvas.height, mime };
  } finally {
    decoded.release();
  }
}

/** Decodes a blob for previewing it in a dialog canvas. */
export async function drawCropPreview(
  canvas: HTMLCanvasElement,
  sourceBlob: Blob,
  crop: CropSettings,
): Promise<() => void> {
  const decoded = await decodeImage(sourceBlob);
  const rect = computeCropRect(decoded.width, decoded.height, crop);
  const cssWidth = 560;
  const cssHeight = Math.round(cssWidth / crop.aspect);
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(cssWidth * dpr);
  canvas.height = Math.round(cssHeight * dpr);
  canvas.style.aspectRatio = `${crop.aspect}`;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(decoded.source, rect.sx, rect.sy, rect.sw, rect.sh, 0, 0, canvas.width, canvas.height);
  }
  return () => decoded.release();
}
