const MAX_SOURCE_BYTES = 12 * 1024 * 1024;
const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp'];

export class ImageError extends Error {}

/**
 * Reads an uploaded photograph, downscales it on the client and returns a JPEG
 * data URL. Invitations are persisted in a bounded local store, so keeping the
 * stored asset small is a functional requirement, not an optimisation.
 */
export async function prepareImage(file: File, maxEdge = 1600, quality = 0.82): Promise<string> {
  if (!ACCEPTED.includes(file.type)) {
    throw new ImageError("Faqat JPG, PNG yoki WEBP formatidagi rasm yuklash mumkin.");
  }
  if (file.size > MAX_SOURCE_BYTES) {
    throw new ImageError("Rasm hajmi 12 MB dan oshmasligi kerak.");
  }

  const dataUrl = await readAsDataUrl(file);
  const image = await loadImage(dataUrl);

  const scale = Math.min(1, maxEdge / Math.max(image.width, image.height));
  const width = Math.max(1, Math.round(image.width * scale));
  const height = Math.max(1, Math.round(image.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new ImageError("Rasmni qayta ishlash imkonsiz (canvas).");
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(image, 0, 0, width, height);

  return canvas.toDataURL('image/jpeg', quality);
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new ImageError("Faylni o'qib bo'lmadi."));
    reader.readAsDataURL(file);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new ImageError("Rasm fayli shikastlangan."));
    image.src = src;
  });
}

/**
 * Simple focal-point crop: renders the image into a fixed aspect box so previews
 * and 3D textures share one consistent framing rule.
 */
export function cropToAspect(src: string, aspect: number, maxEdge = 1400): Promise<string> {
  return loadImage(src).then((image) => {
    const targetW = image.width;
    const targetH = image.width / aspect;
    const sourceRatio = image.width / image.height;
    const targetRatio = aspect;

    let sx = 0;
    let sy = 0;
    let sw = image.width;
    let sh = image.height;

    if (sourceRatio > targetRatio) {
      sw = image.height * targetRatio;
      sx = (image.width - sw) / 2;
    } else {
      sh = image.width / targetRatio;
      sy = (image.height - sh) / 2;
    }

    const scale = Math.min(1, maxEdge / targetW);
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(targetW * scale);
    canvas.height = Math.round(targetH * scale);
    const ctx = canvas.getContext('2d');
    if (!ctx) return src;
    ctx.drawImage(image, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.85);
  });
}
