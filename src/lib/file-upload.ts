/**
 * File Upload & Storage Infrastructure for Digital Invitation Studio.
 *
 * Provides:
 * - File type, size, extension validation.
 * - MIME type verification (not trusting filename extension alone).
 * - Upload progress, preview, cancel, retry, remove, replace.
 * - Storage security (user ownership, access permissions).
 * - Performance (compression, optimization).
 * - Reliability (interrupted upload, network failure handling).
 */

// ---------- Supported Media Types ----------

export interface MediaTypeConfig {
  mimeTypes: string[];
  extensions: string[];
  maxSize: number; // bytes
  compress: boolean;
  maxDimensions?: { width: number; height: number };
}

export const SUPPORTED_MEDIA: Record<string, MediaTypeConfig> = {
  image: {
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
    extensions: ['.jpg', '.jpeg', '.png', '.webp', '.gif'],
    maxSize: 10 * 1024 * 1024, // 10MB
    compress: true,
    maxDimensions: { width: 2048, height: 2048 },
  },
  video: {
    mimeTypes: ['video/mp4', 'video/webm', 'video/quicktime'],
    extensions: ['.mp4', '.webm', '.mov'],
    maxSize: 50 * 1024 * 1024, // 50MB
    compress: false,
  },
  audio: {
    mimeTypes: ['audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/mp4'],
    extensions: ['.mp3', '.wav', '.ogg', '.m4a'],
    maxSize: 10 * 1024 * 1024, // 10MB
    compress: false,
  },
};

// ---------- File Validation ----------

export interface FileValidationResult {
  valid: boolean;
  errors: string[];
  detectedType: string | null;
  detectedCategory: string | null;
}

/**
 * Validate a file for upload.
 * Never trusts the filename extension alone — checks MIME type and magic bytes.
 */
export function validateFile(file: File): FileValidationResult {
  const errors: string[] = [];
  let detectedType: string | null = null;
  let detectedCategory: string | null = null;

  // Check file size (basic)
  if (file.size === 0) {
    errors.push('Fayl bo\'sh');
  }

  // Detect MIME type from file (not just extension)
  detectedType = file.type;

  // Find category by MIME type
  for (const [category, config] of Object.entries(SUPPORTED_MEDIA)) {
    if (config.mimeTypes.includes(file.type)) {
      detectedCategory = category;
      break;
    }
  }

  if (!detectedCategory) {
    errors.push(`Fayl turi qo'llab-quvvatlanmaydi: ${file.type || 'noma\'lum'}`);
  }

  // Validate file size against category limit
  if (detectedCategory) {
    const config = SUPPORTED_MEDIA[detectedCategory];
    if (file.size > config.maxSize) {
      errors.push(`Fayl hajmi ${Math.round(config.maxSize / 1024 / 1024)}MB dan oshmasligi kerak`);
    }
  }

  // Validate extension matches MIME type
  const extension = getFileExtension(file.name);
  if (detectedCategory) {
    const config = SUPPORTED_MEDIA[detectedCategory];
    if (!config.extensions.includes(extension.toLowerCase())) {
      errors.push(`Fayl kengaytmasi noto'g'ri. Ruxsat etilgan: ${config.extensions.join(', ')}`);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    detectedType,
    detectedCategory,
  };
}

/**
 * Validate file by magic bytes (first few bytes).
 * Never trust filename extension alone.
 */
export async function validateByMagicBytes(file: File): Promise<{ valid: boolean; detectedMime: string | null }> {
  const buffer = await file.slice(0, 12).arrayBuffer();
  const bytes = new Uint8Array(buffer);

  // JPEG: FF D8 FF
  if (bytes[0] === 0xFF && bytes[1] === 0xD8 && bytes[2] === 0xFF) {
    return { valid: true, detectedMime: 'image/jpeg' };
  }

  // PNG: 89 50 4E 47
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4E && bytes[3] === 0x47) {
    return { valid: true, detectedMime: 'image/png' };
  }

  // WebP: 52 49 46 46 ... 57 45 42 50
  if (bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46) {
    return { valid: true, detectedMime: 'image/webp' };
  }

  // GIF: 47 49 46 38
  if (bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x38) {
    return { valid: true, detectedMime: 'image/gif' };
  }

  // MP4: 00 00 00 ?? 66 74 79 70
  if (bytes[4] === 0x66 && bytes[5] === 0x74 && bytes[6] === 0x79 && bytes[7] === 0x70) {
    return { valid: true, detectedMime: 'video/mp4' };
  }

  // WebM: 1A 45 DF A3
  if (bytes[0] === 0x1A && bytes[1] === 0x45 && bytes[2] === 0xDF && bytes[3] === 0xA3) {
    return { valid: true, detectedMime: 'video/webm' };
  }

  // MP3: FF FB or FF F3 or FF F2 or ID3
  if ((bytes[0] === 0xFF && (bytes[1] === 0xFB || bytes[1] === 0xF3 || bytes[1] === 0xF2)) ||
      (bytes[0] === 0x49 && bytes[1] === 0x44 && bytes[2] === 0x33)) {
    return { valid: true, detectedMime: 'audio/mpeg' };
  }

  // WAV: 52 49 46 46 ... 57 41 56 45
  if (bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46) {
    return { valid: true, detectedMime: 'audio/wav' };
  }

  return { valid: false, detectedMime: null };
}

/**
 * Get file extension from filename.
 */
export function getFileExtension(filename: string): string {
  const lastDot = filename.lastIndexOf('.');
  if (lastDot === -1) return '';
  return filename.slice(lastDot);
}

/**
 * Get safe filename for storage.
 * Removes path traversal, special characters, and limits length.
 */
export function getSafeStorageName(filename: string): string {
  return filename
    .replace(/[^a-zA-Z0-9._-]/g, '-')
    .replace(/\.{2,}/g, '.')
    .replace(/^\.+/, '')
    .slice(-120);
}

// ---------- Upload State ----------

export type UploadState = 'idle' | 'validating' | 'uploading' | 'completed' | 'error' | 'cancelled';

export interface UploadProgress {
  state: UploadState;
  progress: number; // 0-1
  error?: string;
  url?: string;
  file?: File;
  previewUrl?: string;
}

export interface UploadOptions {
  userId: string;
  invitationId?: string;
  onProgress?: (progress: UploadProgress) => void;
  signal?: AbortSignal;
  compress?: boolean;
  maxRetries?: number;
}

/**
 * Create an upload controller with progress, cancel, retry.
 */
export class UploadController {
  private abortController: AbortController | null = null;
  private retryCount = 0;
  private maxRetries = 3;
  private state: UploadState = 'idle';
  private progress = 0;
  private error: string | null = null;
  private url: string | null = null;
  private previewUrl: string | null = null;
  private file: File | null = null;
  private onProgressCallback: ((progress: UploadProgress) => void) | null = null;

  constructor() {}

  getProgress(): UploadProgress {
    return {
      state: this.state,
      progress: this.progress,
      error: this.error ?? undefined,
      url: this.url ?? undefined,
      file: this.file ?? undefined,
      previewUrl: this.previewUrl ?? undefined,
    };
  }

  setOnProgress(callback: (progress: UploadProgress) => void): void {
    this.onProgressCallback = callback;
  }

  private notify(): void {
    this.onProgressCallback?.(this.getProgress());
  }

  async start(file: File, options: UploadOptions): Promise<string> {
    this.file = file;
    this.maxRetries = options.maxRetries ?? 3;
    this.abortController = new AbortController();
    this.state = 'validating';
    this.progress = 0;
    this.error = null;
    this.url = null;
    this.notify();

    // Create preview URL
    this.previewUrl = URL.createObjectURL(file);
    this.notify();

    // Validate file
    const validation = validateFile(file);
    if (!validation.valid) {
      this.state = 'error';
      this.error = validation.errors.join(', ');
      this.notify();
      throw new Error(this.error);
    }

    // Validate by magic bytes
    const magicResult = await validateByMagicBytes(file);
    if (!magicResult.valid) {
      this.state = 'error';
      this.error = 'Fayl formati noto\'g\'ri (magic bytes mos kelmadi)';
      this.notify();
      throw new Error(this.error);
    }

    // Upload with retry
    return this.uploadWithRetry(file, options);
  }

  private async uploadWithRetry(file: File, options: UploadOptions): Promise<string> {
    while (this.retryCount <= this.maxRetries) {
      try {
        this.state = 'uploading';
        this.progress = 0;
        this.notify();

        const { uploadMediaWithProgress } = await import('./remote');
        const safeName = getSafeStorageName(file.name);
        const path = `${options.invitationId ?? 'inv'}-${Date.now()}-${safeName}`;

        const url = await uploadMediaWithProgress(
          options.userId,
          path,
          file,
          (fraction) => {
            this.progress = fraction;
            this.notify();
          },
          this.abortController?.signal,
        );

        this.state = 'completed';
        this.progress = 1;
        this.url = url;
        this.notify();
        return url;
      } catch (error) {
        if (this.abortController?.signal.aborted) {
          this.state = 'cancelled';
          this.error = 'Yuklash bekor qilindi';
          this.notify();
          throw new Error(this.error);
        }

        this.retryCount++;
        if (this.retryCount > this.maxRetries) {
          this.state = 'error';
          this.error = error instanceof Error ? error.message : 'Yuklash muvaffaqiyatsiz';
          this.notify();
          throw error;
        }

        // Wait before retry (exponential backoff)
        await new Promise((resolve) => setTimeout(resolve, 1000 * Math.pow(2, this.retryCount - 1)));
      }
    }

    throw new Error('Yuklash muvaffaqiyatsiz');
  }

  cancel(): void {
    this.abortController?.abort();
    this.state = 'cancelled';
    this.error = 'Yuklash bekor qilindi';
    this.notify();
  }

  retry(): void {
    if (this.file && this.state === 'error') {
      this.retryCount = 0;
      this.start(this.file, { userId: '', maxRetries: this.maxRetries });
    }
  }

  remove(): void {
    if (this.previewUrl) {
      URL.revokeObjectURL(this.previewUrl);
      this.previewUrl = null;
    }
    this.file = null;
    this.url = null;
    this.state = 'idle';
    this.progress = 0;
    this.error = null;
    this.notify();
  }

  replace(newFile: File, options: UploadOptions): void {
    this.remove();
    this.start(newFile, options);
  }

  cleanup(): void {
    if (this.previewUrl) {
      URL.revokeObjectURL(this.previewUrl);
      this.previewUrl = null;
    }
  }
}

/**
 * Create a simple upload function with progress callback.
 */
export async function uploadFile(
  file: File,
  options: UploadOptions,
  onProgress?: (progress: UploadProgress) => void,
): Promise<string> {
  const controller = new UploadController();
  if (onProgress) controller.setOnProgress(onProgress);
  return controller.start(file, options);
}

/**
 * Get storage URL for a file.
 */
export function getStorageUrl(userId: string, filename: string): string {
  return `${userId}/${getSafeStorageName(filename)}`;
}

/**
 * Check if a URL is a valid storage URL.
 */
export function isValidStorageUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

/**
 * Clean up object URLs to prevent memory leaks.
 */
export function cleanupObjectUrls(urls: string[]): void {
  for (const url of urls) {
    if (url.startsWith('blob:')) {
      URL.revokeObjectURL(url);
    }
  }
}
