import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Invitation } from '../../lib/types';
import { formatLongDate } from '../../lib/format';
import { useReducedMotion } from '../../hooks/useEnvironment';
import { use3DQuality } from '../../hooks/use3DQuality';
import { readCapabilities } from '../../lib/quality';
import { resolveOpening } from '../../lib/openings';
import { CurtainReveal } from './CurtainReveal';
import { useStudio } from '../../state/StudioContext';
import { Icon } from '../Icon';
import { SceneBoundary, SceneLoading } from './SceneBoundary';
import { StaticCover } from './StaticCover';

// Three.js is only downloaded when a guest actually opens a 3D invitation.
const EnvelopeScene = lazy(() =>
  import('./EnvelopeScene').then((module) => ({ default: module.EnvelopeScene })),
);
const BookScene = lazy(() =>
  import('./BookScene').then((module) => ({ default: module.BookScene })),
);

interface OpenerProps {
  invitation: Invitation;
  onOpen: () => void;
  /** Called on the opening gesture, so the caller can start audio inside it. */
  onGesture?: () => void;
  /** Play the opening by itself, for a guest who already pressed the cover. */
  autoStart?: boolean;
  /**
   * The invitation's timeline progress (0..1). When present the opener stops
   * owning a clock: no start timer, no settle timer, one source of truth.
   */
  progress?: { current: number };
  paused?: boolean;
  onTogglePause?: () => void;
}

/**
 * One cached probe for the whole app. `readCapabilities` releases its test
 * context immediately, so the real scene is never the second live context on
 * a phone with a small budget.
 */
function hasWebGL(): boolean {
  return readCapabilities().webgl;
}

export function InvitationOpener({
  invitation,
  onOpen,
  onGesture,
  autoStart,
  progress,
  paused = false,
  onTogglePause,
}: OpenerProps) {
  const controlled = Boolean(progress);
  const reduced = useReducedMotion();
  const { settings } = useStudio();
  const systemReduced = reduced;
  const motionSetting = settings.motion;
  const [motionOff, setMotionOff] = useState(false);
  const motionReduced =
    motionOff ||
    motionSetting === 'reduced' ||
    (motionSetting !== 'full' && systemReduced);

  const webgl = useMemo(hasWebGL, []);
  const { profile, failed, fail, retry } = use3DQuality(
    !motionReduced && webgl,
    settings.quality ?? 'auto',
  );

  const [opening, setOpening] = useState(false);
  const [ready, setReady] = useState(false);
  const openingKind = useMemo(() => resolveOpening(invitation), [invitation]);
  const timer = useRef<number | null>(null);
  const finished = useRef(false);
  const pointerStart = useRef<{ x: number; y: number } | null>(null);
  // The chosen opening is the single source of truth: a palette that opens as
  // a book must render the book scene even if `threeD` is not set explicitly.
  const isBook = openingKind === 'book';

  const staticMode = motionReduced || !webgl || failed || profile.fallback !== 'none';
  // A controlled scene is already running; the guest is watching, not waiting.
  const opened = controlled || opening;

  const reason = !webgl
    ? 'Bu qurilma 3D ni qo‘llab-quvvatlamaydi — taklifnoma 2D ko‘rinishda ochildi.'
    : failed
      ? '3D sahna yuklanmadi — taklifnoma 2D ko‘rinishda ochildi.'
      : profile.fallback === 'save-data'
        ? 'Ma’lumot tejash rejimi yoqilgan — 3D yuklanmadi.'
        : motionReduced
          ? 'Harakat kamaytirilgan rejim — taklifnoma 2D ko‘rinishda ochildi.'
          : null;

  useEffect(
    () => () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    },
    [],
  );

  /** Warm the 3D chunk on hover/focus so the tap does not wait on the network. */
  const prefetch = () => {
    if (staticMode) return;
    if (isBook) void import('./BookScene');
    else void import('./EnvelopeScene');
  };

  /** Leaves for the invitation exactly once, when the scene says it is done. */
  const finish = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = null;
    onOpen();
  }, [onOpen]);

  const start = useCallback(() => {
    // Controlled by the invitation timeline: it decides when the gesture runs.
    if (controlled) return;
    onGesture?.();
    if (opening) return;
    setOpening(true);
    // The scene reports the settled card; this watchdog only guards a stalled
    // render loop (a backgrounded tab, a lost context).
    timer.current = window.setTimeout(finish, isBook ? 2600 : 7000);
  }, [controlled, finish, isBook, onGesture, opening]);

  // A scene that never reports ready (a backgrounded tab, a stalled chunk)
  // must not trap the guest on a loading screen.
  const [stalled, setStalled] = useState(false);
  useEffect(() => {
    if (!autoStart) return;
    const timer = window.setTimeout(() => setStalled(true), 3500);
    return () => window.clearTimeout(timer);
  }, [autoStart]);

  // The cinematic cover hands over to this scene, so a guest who already pressed
  // the seal should not have to press a second button. We wait for the scene to
  // be ready (or for the 2D fallback to be chosen) so the reveal is not skipped.
  useEffect(() => {
    if (controlled || !autoStart || opening) return;
    if (!staticMode && !ready && !stalled) return;
    const timer = window.setTimeout(start, 220);
    return () => window.clearTimeout(timer);
  }, [autoStart, controlled, opening, staticMode, ready, stalled, start]);

  const onScenePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    pointerStart.current = { x: event.clientX, y: event.clientY };
  };

  const onScenePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    const origin = pointerStart.current;
    pointerStart.current = null;
    if (!origin) return;
    const dx = event.clientX - origin.x;
    const dy = event.clientY - origin.y;
    // A tap anywhere on the scene, or a deliberate left/up swipe, opens it.
    const tap = Math.abs(dx) < 8 && Math.abs(dy) < 8;
    const swipe = Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy);
    if (tap || swipe) start();
  };

  // Silk, flower and garden templates get their own designed reveal. No WebGL
  // is loaded for them at all, so a weak phone opens them instantly.
  if (openingKind === 'curtain' || openingKind === 'floral' || openingKind === 'garden') {
    return (
      <CurtainReveal
        invitation={invitation}
        kind={openingKind}
        onOpen={onOpen}
        onGesture={onGesture}
        autoStart={autoStart}
      />
    );
  }

  return (
    <div className="opener">
      <div
        className={`opener__scene${staticMode ? ' is-static' : ''}`}
        aria-hidden={staticMode ? undefined : true}
        onPointerDown={staticMode ? undefined : onScenePointerDown}
        onPointerUp={staticMode ? undefined : onScenePointerUp}
      >
        {staticMode ? (
          <StaticCover invitation={invitation} motion={!motionReduced} reason={reason} />
        ) : (
          <SceneBoundary fallback={<StaticCover invitation={invitation} motion={false} reason={reason} />} onError={fail}>
            <Suspense fallback={<SceneLoading label="Sahna yuklanmoqda" />}>
              {isBook ? (
                <BookScene
                  invitation={invitation}
                  opened={opened}
                  progress={progress}
                  quality={profile}
                  onReady={() => setReady(true)}
                  onFail={fail}
                />
              ) : (
                <EnvelopeScene
                  invitation={invitation}
                  opened={opened}
                  quality={profile}
                  progress={progress}
                  onReady={() => setReady(true)}
                  onFail={fail}
                  onSettled={finish}
                />
              )}
            </Suspense>
            {ready ? null : <SceneLoading label="Sahna tayyorlanmoqda" />}
          </SceneBoundary>
        )}
      </div>

      <div className="opener__ui">
        <span className="opener__eyebrow">{invitation.content.eventTitle}</span>
        <h1 className="opener__names">
          {invitation.content.firstName}
          {invitation.content.secondName ? (
            <>
              <span className="opener__amp">&amp;</span>
              {invitation.content.secondName}
            </>
          ) : null}
        </h1>
        <span className="opener__meta">
          {formatLongDate(invitation.content.dateISO)} · {invitation.content.timeText}
        </span>

        <button
          type="button"
          className="btn btn--secondary opener__button"
          onClick={start}
          onPointerEnter={prefetch}
          onFocus={prefetch}
          disabled={opened}
        >
          {opened ? (
            <>
              <span className="spinner" /> Ochilmoqda
            </>
          ) : (
            <>
              {isBook ? 'Kitobni ochish' : 'Konvertni ochish'}
              <Icon name="arrow-right" size={16} />
            </>
          )}
        </button>

        {failed ? (
          <button
            type="button"
            className="opener__retry"
            onClick={() => {
              retry();
              setReady(false);
            }}
          >
            3D ni qayta urinish
          </button>
        ) : null}
      </div>

      <div className="opener__foot">
        {controlled && onTogglePause ? (
          <button
            type="button"
            className="opener__pause"
            aria-pressed={paused}
            onClick={onTogglePause}
          >
            {paused ? 'Davom etish' : 'To‘xtatib turish'}
          </button>
        ) : null}
        <button type="button" className="opener__skip" onClick={onOpen}>
          O&apos;tkazib yuborish
        </button>
        <button
          type="button"
          className="opener__motion"
          aria-pressed={motionReduced}
          onClick={() => setMotionOff((value) => !value)}
        >
          {motionReduced ? 'Harakatni yoqish' : 'Harakatni kamaytirish'}
        </button>
      </div>
    </div>
  );
}
