import { lazy, Suspense } from 'react';
import type { Template } from '../../lib/types';
import './TemplatePreviewFallback.css';

const TemplatePreview = lazy(() =>
  import('./TemplatePreview').then((module) => ({ default: module.TemplatePreview })),
);

interface LazyTemplatePreviewProps {
  template: Template;
  className?: string;
  showOpening?: boolean;
}

/**
 * Loads the real invitation canvas only after the first screen has painted.
 *
 * The catalogue and template page already sit behind route-level code splits;
 * this wrapper also keeps the large family of invitation renderers out of the
 * home page's first download. The fallback uses the same paper ratio and
 * palette, so the layout does not jump when the real preview arrives.
 */
export function LazyTemplatePreview({ template, className = '', showOpening = true }: LazyTemplatePreviewProps) {
  const palette = template.palette;
  const style = {
    ['--tprev-paper' as string]: palette.paper,
    ['--tprev-ink' as string]: palette.ink,
    ['--tprev-line' as string]: palette.line,
    ['--tprev-accent' as string]: palette.accent,
  };
  return (
    <Suspense
      fallback={
        <div
          className={`tprev tprev--page${palette.dark ? ' is-dark' : ''} ${className}`}
          style={style}
          aria-hidden="true"
        >
          <span className="tprev__skeleton" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
        </div>
      }
    >
      <TemplatePreview template={template} className={className} showOpening={showOpening} />
    </Suspense>
  );
}
