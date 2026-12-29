import { memo, useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import type { Template } from '../../lib/types';
import { previewInvitation } from '../../lib/invitation';
import { familyOfTemplate } from '../../lib/templates/families';
import { recipeForTemplateId } from '../../lib/templates/identity';
import { getCategory, FONTS } from '../../lib/templates/catalog';
import { openingMeta, previewVisual } from '../../lib/templates/preview';
import { styleLine } from '../../lib/templates/descriptor';
import { nameSize } from '../../lib/typography';
import { formatDateDots } from '../../lib/format';
import { InvitationCanvas } from './InvitationCanvas';
import { RecipeOrnament } from './RecipeLayer';
import { Icon } from '../Icon';
import { ErrorBoundary } from '../ErrorBoundary';
import { AppError, reportError } from '../../lib/errors';
import '../../styles/template-preview.css';

/** The printed page is 820 × 1180; the card shows it at its own width. */
const PAGE_WIDTH = 820;

const LEFT_ALIGNED = new Set([
  'editorial-split',
  'index-list',
  'grid-poster',
  'duotone-band',
  'program-timeline',
]);

interface TemplatePreviewProps {
  template: Template;
  className?: string;
  /** Hide the opening badge when the surrounding card already lists it. */
  showOpening?: boolean;
  /** Play a muted looping preview video when visible in the viewport. */
  playVideo?: boolean;
}

function PreviewFallback({ template }: { template: Template }) {
  const category = getCategory(template.category);
  return (
    <div className="tprev__fallback">
      <Icon name="image" size={22} />
      <strong style={{ fontFamily: FONTS[template.font]?.family }}>
        {template.name}
      </strong>
      <span>
        {category.name} · {styleLine(template)}
      </span>
    </div>
  );
}

/**
 * The catalogue preview is the invitation itself, not a drawing of it.
 *
 * A film family shows its own film poster and cover type — the same cover the
 * guest sees first. Every other template renders the real `InvitationCanvas`
 * with the template's own palette, typography, layout and photos. Both read
 * the opening method from the same resolver as the published page.
 *
 * The canvas mounts only when the card comes near the viewport, shows a
 * palette-aware loading state while it prepares, and falls back to a labelled
 * design card if an image or the canvas fails.
 */
export const TemplatePreview = memo(function TemplatePreview({
  template,
  className = '',
  showOpening = true,
  playVideo = false,
}: TemplatePreviewProps) {
  const invitation = useMemo(() => previewInvitation(template), [template]);
  const family = familyOfTemplate(template.id);
  const recipe = useMemo(() => recipeForTemplateId(template.id, template.layout), [template.id, template.layout]);
  const opening = useMemo(() => openingMeta(invitation), [invitation]);
  const visual = useMemo(() => previewVisual(invitation), [invitation]);
  // A template either has an explicit film mapping or it does not. The
  // gallery uses the same resolver as the guest opening, so a non-film
  // template never gets a random universal film.
  const filmMode = visual.hasVideo && Boolean(recipe);
  const category = getCategory(template.category);
  const host = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [scale, setScale] = useState(0);
  const [visible, setVisible] = useState(false);
  const [ready, setReady] = useState(false);
  const [posterStage, setPosterStage] = useState<'loading' | 'ready' | 'fallback' | 'error'>('loading');
  const [filmInView, setFilmInView] = useState(false);
  const [filmReady, setFilmReady] = useState(false);
  const [filmFailed, setFilmFailed] = useState(false);
  const [allowMotion] = useState(() => {
    if (typeof window === 'undefined') return false;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const saveData = Boolean(
      (navigator as unknown as { connection?: { saveData?: boolean } }).connection?.saveData,
    );
    return !reduced && !saveData;
  });

  useEffect(() => {
    setReady(false);
    setPosterStage('loading');
    setFilmReady(false);
    setFilmFailed(false);
  }, [template.id, visual.poster, visual.mobileSrc]);

  // Observe film cards so looping videos only mount and play while visible.
  useEffect(() => {
    if (!filmMode || !playVideo || !allowMotion) return;
    const element = host.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        setFilmInView(Boolean(entry?.isIntersecting));
      },
      { threshold: 0.12, rootMargin: '120px 0px' },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [filmMode, playVideo, allowMotion]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !filmMode || !playVideo || !allowMotion || filmFailed) return;
    const sync = () => {
      if (filmInView && document.visibilityState !== 'hidden') {
        video.muted = true;
        void video.play().catch(() => {
          // Autoplay can be refused; the poster stays visible underneath.
        });
      } else {
        video.pause();
      }
    };
    sync();
    document.addEventListener('visibilitychange', sync);
    return () => document.removeEventListener('visibilitychange', sync);
  }, [filmInView, filmMode, playVideo, allowMotion, filmFailed, visual.mobileSrc]);

  useEffect(() => {
    if (filmMode) return;
    const element = host.current;
    if (!element) return;
    const measure = () => setScale(element.clientWidth / PAGE_WIDTH);
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(element);
    // A background tab never receives intersection callbacks, so it would show
    // empty frames until the visitor looks. Render at once in that case.
    if (document.visibilityState === 'hidden') setVisible(true);
    const narrow = window.innerWidth < 640;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: narrow ? '320px 0px' : '700px 0px' },
    );
    observer.observe(element);
    return () => {
      resize.disconnect();
      observer.disconnect();
    };
  }, [filmMode]);

  useEffect(() => {
    if (filmMode || !visible || scale <= 0 || ready) return;
    // One frame lets the browser paint the skeleton before the full canvas.
    const id = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(id);
  }, [filmMode, visible, scale, ready]);

  const palette = template.palette;
  const style: CSSProperties = {
    ['--tprev-paper' as string]: palette.paper,
    ['--tprev-ink' as string]: palette.ink,
    ['--tprev-muted' as string]: palette.muted,
    ['--tprev-line' as string]: palette.line,
    ['--tprev-accent' as string]: palette.accent,
    ['--tprev-display' as string]: FONTS[template.font].family,
  };

  const openingBadge = (
    <span className="tprev__opening" title={opening.note}>
      <Icon name={opening.icon} size={10} />
      {opening.label}
    </span>
  );

  if (filmMode && recipe) {
    const align = LEFT_ALIGNED.has(template.layout) ? 'left' : 'center';
    const posterSrc = posterStage === 'fallback' ? visual.fallbackPoster : visual.poster;
    const posterLoading = posterStage === 'loading' || posterStage === 'fallback';
    const shouldMountVideo =
      playVideo && allowMotion && !filmFailed && filmInView && Boolean(visual.mobileSrc);
    return (
      <div
        ref={host}
        className={`tprev tprev--film tprev--${align} tprev--film-v-${recipe.variant} tprev--film-tp-${recipe.typography} tprev--film-ph-${recipe.photoPlacement} tprev--film-orn-${recipe.ornament}${palette.dark ? ' is-dark' : ''} ${className}`}
        style={style}
        aria-hidden="true"
        data-layout={template.layout}
        data-opening={opening.kind}
        data-family={family || undefined}
        data-video={visual.videoId ?? undefined}
        data-composition={visual.composition}
        data-experience={opening.experienceId}
        data-template={template.id}
        data-component={recipe.component}
        data-variant={recipe.variant}
        data-type={recipe.typography}
        data-photo={recipe.photoPlacement}
        data-ornament={recipe.ornament}
      >
        {posterStage === 'error' ? (
          <PreviewFallback template={template} />
        ) : (
          <img
            className="tprev__poster"
            src={posterSrc}
            alt=""
            loading="lazy"
            decoding="async"
            draggable={false}
            onLoad={() => setPosterStage('ready')}
            onError={() => {
              reportError(
                new AppError('media', undefined, {
                  userMessage: 'Poster yuklanmadi.',
                  technical: 'Template poster failed to load',
                  retryable: false,
                }),
                { area: 'media', action: 'template-poster' },
              );
              setPosterStage((stage) =>
                stage === 'loading' && visual.fallbackPoster !== visual.poster
                  ? 'fallback'
                  : 'error',
              );
            }}
          />
        )}
        {shouldMountVideo ? (
          <video
            ref={videoRef}
            className={`tprev__poster tprev__video${filmReady ? ' is-ready' : ''}`}
            src={visual.mobileSrc}
            poster={posterSrc}
            muted
            loop
            playsInline
            preload="metadata"
            onLoadedData={() => setFilmReady(true)}
            onError={() => setFilmFailed(true)}
          />
        ) : null}
        {posterLoading ? (
          <span className="tprev__skeleton tprev__skeleton--film" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
        ) : null}
        {posterStage !== 'error' ? (
          <>
            <span className="tprev__veil" />
            <RecipeOrnament recipe={recipe} visible />
            <div className="tprev__cover">
              <span className="tprev__kicker">{category.name}</span>
              <span
                className="tprev__names"
                data-name-size={nameSize(invitation.content.firstName, invitation.content.secondName)}
              >
                {invitation.content.firstName}
                {invitation.content.secondName ? <em>va</em> : null}
                {invitation.content.secondName}
              </span>
              <span className="tprev__date">{formatDateDots(invitation.content.dateISO)}</span>
            </div>
          </>
        ) : null}
        <span className="tprev__film-tag">
          <Icon name="play" size={11} />
          Video
        </span>
        {showOpening ? openingBadge : null}
      </div>
    );
  }

  const showPage = visible && scale > 0;
  return (
    <div
      ref={host}
      className={`tprev tprev--page${palette.dark ? ' is-dark' : ''} ${className}`}
      style={style}
      aria-hidden="true"
      data-layout={template.layout}
      data-opening={opening.kind}
    >
      {!ready ? (
        <span className="tprev__skeleton" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      ) : null}
      {showPage ? (
        <div
          key={`${template.id}:${template.layout}`}
          className={`tprev__page${ready ? ' is-ready' : ''}`}
          style={{ transform: `scale(${scale})` }}
        >
          <ErrorBoundary
            key={template.id}
            variant="compact"
            context={`template-preview:${template.id}`}
            fallback={<PreviewFallback template={template} />}
          >
            <InvitationCanvas key={`${template.id}:${template.layout}`} invitation={invitation} />
          </ErrorBoundary>
        </div>
      ) : null}
      {ready && showOpening ? openingBadge : null}
    </div>
  );
});
