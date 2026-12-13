import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * One clock for the whole arrival: cover → seal → flap → card → film → details.
 *
 * The sequence never uses `setTimeout` for choreography. A single rAF loop owns
 * the elapsed time, so pause, resume, a hidden tab and a slow phone all read the
 * same clock. The 3D scene reads the opening progress through a ref (no React
 * render per frame); the page reads two CSS variables for the card-to-film
 * handoff. React state changes only when the phase or the reveal step changes.
 */
export type SequencePhase =
  | 'idle'
  | 'cover'
  | 'opening'
  | 'hold'
  | 'handoff'
  | 'reveal'
  | 'read';

export const SEQUENCE_DURATION = {
  /** The cover contracts and fades; the envelope is already behind it. */
  cover: 760,
  /** Seal, flap, card rise, card forward — the 3D scene's own stage windows. */
  opening: 6000,
  /** The settled card stays readable before it starts to fill the screen. */
  hold: 450,
  /** The card opens into the film. */
  handoff: 1100,
  /** Date, then venue, one step at a time after the names arrive. */
  revealStep: 900,
  revealTotal: 2700,
} as const;

export interface SequenceState {
  phase: SequencePhase;
  /** 0 = names only, 1 = date and calendar, 2 = venue and place, 3 = the page. */
  reveal: number;
  paused: boolean;
}

export interface Sequence {
  phase: SequencePhase;
  reveal: number;
  paused: boolean;
  /** Written every frame; read by the 3D scene (no re-render). */
  progress: { current: number };
  /** 0..1 card-to-film handoff; mirrored into `--seq-handoff`. */
  handoff: { current: number };
  start: () => void;
  /** Jump to the readable invitation without the animation. */
  skip: () => void;
  togglePause: () => void;
  /** Non-3D openings report their own end through this. */
  finishOpening: () => void;
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export function useCinematicSequence(reducedMotion = prefersReducedMotion()): Sequence {
  const [state, setState] = useState<SequenceState>({ phase: 'idle', reveal: 0, paused: false });
  const clock = useRef({
    phase: 'idle' as SequencePhase,
    elapsed: 0,
    last: 0,
    paused: false,
    manual: false,
    raf: 0,
    reveal: 0,
    appliedPhase: '' as string,
  });
  const progress = useRef(0);
  const handoff = useRef(0);

  const paint = useCallback(() => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    root.style.setProperty('--seq-open', progress.current.toFixed(4));
    root.style.setProperty('--seq-handoff', handoff.current.toFixed(4));
    // The card window: percentages of the viewport, shrinking to zero.
    root.style.setProperty('--seq-inset-y', `${(17 * (1 - handoff.current)).toFixed(2)}%`);
    root.style.setProperty('--seq-inset-x', `${(21 * (1 - handoff.current)).toFixed(2)}%`);
    const { phase, reveal } = clock.current;
    const key = `${phase}:${reveal}:${clock.current.paused}`;
    if (key === clock.current.appliedPhase) return;
    clock.current.appliedPhase = key;
    root.dataset.seqPhase = phase;
    root.dataset.seqReveal = String(reveal);
    setState({ phase, reveal, paused: clock.current.paused });
  }, []);

  const stop = useCallback(() => {
    if (clock.current.raf) cancelAnimationFrame(clock.current.raf);
    clock.current.raf = 0;
  }, []);

  const tick = useCallback(
    (now: number) => {
      const c = clock.current;
      const delta = Math.min(100, now - (c.last || now));
      c.last = now;
      if (!c.paused) c.elapsed += delta;

      switch (c.phase) {
        case 'cover':
          progress.current = 0;
          if (c.elapsed >= SEQUENCE_DURATION.cover) {
            c.phase = 'opening';
            c.elapsed = 0;
          }
          break;
        case 'opening':
          progress.current = clamp01(c.elapsed / SEQUENCE_DURATION.opening);
          if (c.elapsed >= SEQUENCE_DURATION.opening) {
            progress.current = 1;
            c.phase = 'hold';
            c.elapsed = 0;
          }
          break;
        case 'hold':
          progress.current = 1;
          if (c.elapsed >= SEQUENCE_DURATION.hold) {
            c.phase = 'handoff';
            c.elapsed = 0;
          }
          break;
        case 'handoff':
          progress.current = 1;
          handoff.current = clamp01(c.elapsed / SEQUENCE_DURATION.handoff);
          // The names arrive while the card is still opening, so the film and
          // the typography change together instead of waiting for a reveal.
          c.reveal = handoff.current > 0.55 ? 1 : 0;
          if (c.elapsed >= SEQUENCE_DURATION.handoff) {
            handoff.current = 1;
            c.phase = 'reveal';
            c.elapsed = 0;
            c.reveal = 1;
          }
          break;
        case 'reveal':
          handoff.current = 1;
          c.reveal = Math.min(
            3,
            1 + Math.floor(c.elapsed / SEQUENCE_DURATION.revealStep),
          );
          if (c.elapsed >= SEQUENCE_DURATION.revealTotal) {
            c.phase = 'read';
            c.elapsed = 0;
            c.reveal = 3;
          }
          break;
        case 'read':
          progress.current = 1;
          handoff.current = 1;
          c.reveal = 3;
          break;
        default:
          break;
      }

      paint();
      if (c.phase !== 'read' || c.reveal !== 3) {
        c.raf = requestAnimationFrame(tick);
      } else {
        c.raf = 0;
      }
    },
    [paint],
  );

  const run = useCallback(() => {
    stop();
    clock.current.last = 0;
    clock.current.raf = requestAnimationFrame(tick);
  }, [stop, tick]);

  const start = useCallback(() => {
    const c = clock.current;
    if (c.phase !== 'idle') return;
    if (reducedMotion) {
      c.phase = 'read';
      c.reveal = 3;
      progress.current = 1;
      handoff.current = 1;
      paint();
      return;
    }
    c.phase = 'cover';
    c.elapsed = 0;
    run();
  }, [paint, reducedMotion, run]);

  const skip = useCallback(() => {
    const c = clock.current;
    stop();
    c.phase = 'read';
    c.paused = false;
    c.manual = false;
    c.elapsed = 0;
    c.reveal = 3;
    progress.current = 1;
    handoff.current = 1;
    paint();
  }, [paint, stop]);

  const finishOpening = useCallback(() => {
    const c = clock.current;
    if (c.phase !== 'opening') return;
    stop();
    progress.current = 1;
    c.phase = 'handoff';
    c.elapsed = 0;
    run();
  }, [run, stop]);

  const togglePause = useCallback(() => {
    const c = clock.current;
    if (c.phase === 'idle' || c.phase === 'read') return;
    c.paused = !c.paused;
    c.manual = c.paused;
    c.last = 0;
    paint();
    if (!c.paused) run();
  }, [paint, run]);

  // A hidden tab pauses the clock; the guest continues where they left.
  useEffect(() => {
    const onVisibility = () => {
      const c = clock.current;
      if (document.visibilityState === 'hidden') {
        if (c.phase !== 'idle' && c.phase !== 'read') c.paused = true;
        paint();
      } else if (c.phase !== 'idle' && c.phase !== 'read' && c.paused && !c.manual) {
        // Only resume something the browser paused, never a manual pause.
        c.paused = false;
        c.last = 0;
        paint();
        run();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [paint, run]);

  useEffect(
    () => () => {
      stop();
      if (typeof document === 'undefined') return;
      const root = document.documentElement;
      delete root.dataset.seqPhase;
      delete root.dataset.seqReveal;
      root.style.removeProperty('--seq-open');
      root.style.removeProperty('--seq-handoff');
      root.style.removeProperty('--seq-inset-y');
      root.style.removeProperty('--seq-inset-x');
    },
    [stop],
  );

  return {
    phase: state.phase,
    reveal: state.reveal,
    paused: state.paused,
    progress,
    handoff,
    start,
    skip,
    togglePause,
    finishOpening,
  };
}
