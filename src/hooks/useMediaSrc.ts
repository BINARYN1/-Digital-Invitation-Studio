import { useEffect, useState } from 'react';
import { reportError } from '../lib/errors';
import {
  loadMediaSrc,
  loadMediaThumbUrl,
  parseMediaRef,
  resolveMediaSrcSync,
} from '../lib/media';

/**
 * Resolves a stored media reference (`media:<id>`) or a normal image URL to a
 * renderable source. Direct URLs render immediately; local library blobs are
 * loaded from IndexedDB once and cached as object URLs.
 */
export function useMediaSrc(ref: string | undefined | null): string {
  const [src, setSrc] = useState(() => resolveMediaSrcSync(ref));
  useEffect(() => {
    let alive = true;
    const immediate = resolveMediaSrcSync(ref);
    setSrc(immediate);
    const id = parseMediaRef(ref);
    if (!ref || (immediate && (!id || immediate))) return;
    void loadMediaSrc(ref)
      .then((url) => {
        if (alive) setSrc(url);
      })
      .catch((error: unknown) => {
        reportError(error, { area: 'media', action: 'resolve-media-src' });
        if (alive) setSrc('');
      });
    return () => {
      alive = false;
    };
  }, [ref]);
  return src;
}

/** Loads the small stored thumbnail for a library asset. */
export function useMediaThumb(assetId: string | null): string {
  const [src, setSrc] = useState('');
  useEffect(() => {
    let alive = true;
    if (!assetId) {
      setSrc('');
      return;
    }
    void loadMediaThumbUrl(assetId)
      .then((url) => {
        if (alive) setSrc(url);
      })
      .catch((error: unknown) => {
        reportError(error, { area: 'media', action: 'resolve-media-thumb' });
        if (alive) setSrc('');
      });
    return () => {
      alive = false;
    };
  }, [assetId]);
  return src;
}
