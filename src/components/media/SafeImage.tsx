import { useEffect, useState, type CSSProperties } from 'react';
import { AppError, reportError } from '../../lib/errors';
import { useMediaSrc } from '../../hooks/useMediaSrc';

const PLACEHOLDER =
  'data:image/svg+xml;charset=utf-8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="#f3efe8"/><rect x="12" y="12" width="376" height="276" fill="none" stroke="#c9bfae" stroke-dasharray="6 6"/><g fill="none" stroke="#9b8e7c" stroke-width="4"><rect x="150" y="95" width="100" height="78" rx="4"/><circle cx="178" cy="122" r="10"/><path d="M152 162l32-30 24 22 18-16 24 24"/></g><text x="200" y="215" text-anchor="middle" font-family="Georgia,serif" font-size="16" fill="#8b7d69">Rasm mavjud emas</text></svg>',
  );

interface SafeImageProps {
  src?: string | null;
  /** Template or library fallback shown when the main image fails to load. */
  fallbackSrc?: string;
  alt?: string;
  className?: string;
  loading?: 'lazy' | 'eager';
  decoding?: 'async' | 'sync' | 'auto';
  draggable?: boolean;
  style?: CSSProperties;
}

/**
 * Image with a broken-image fallback and safe resolution of media references.
 * A failed main source falls back to `fallbackSrc`, then to a local placeholder.
 */
export function SafeImage({
  src,
  fallbackSrc,
  alt = '',
  className,
  loading = 'lazy',
  decoding = 'async',
  draggable = false,
  style,
}: SafeImageProps) {
  const resolved = useMediaSrc(src);
  const [stage, setStage] = useState<0 | 1 | 2>(0);

  useEffect(() => {
    setStage(0);
  }, [resolved, fallbackSrc]);

  const fallback = fallbackSrc && fallbackSrc !== resolved ? fallbackSrc : '';
  const finalSrc =
    resolved && stage === 0 ? resolved : fallback && stage <= 1 ? fallback : PLACEHOLDER;

  return (
    <img
      src={finalSrc}
      alt={alt}
      className={className}
      loading={loading}
      decoding={decoding}
      draggable={draggable}
      style={style}
      onError={() => {
        setStage((current) => {
          if (current === 0 && fallback) return 1;
          if (current === 0 || current === 1) {
            // Both the main image and the fallback failed: keep the placeholder
            // and leave one sanitized developer report without the URL.
            reportError(
              new AppError('media', undefined, {
                userMessage: 'Rasm yuklanmadi.',
                technical: 'Image element failed to load (main and fallback)',
                retryable: false,
              }),
              { area: 'media', action: 'image-load' },
            );
          }
          return 2;
        });
      }}
    />
  );
}

export { PLACEHOLDER as IMAGE_PLACEHOLDER };
