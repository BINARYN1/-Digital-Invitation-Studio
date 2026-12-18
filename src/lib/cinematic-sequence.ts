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

export interface SequenceDurations {
  /** The cover contracts and fades; the envelope is already behind it. */
  cover: number;
  /** Seal, flap, card rise, card forward — the 3D scene's own stage windows. */
  opening: number;
  /** The settled card stays readable before it starts to fill the screen. */
  hold: number;
  /** The card opens into the film. */
  handoff: number;
  /** Date, then venue, one step at a time after the names arrive. */
  revealStep: number;
  revealTotal: number;
}

export const SEQUENCE_DURATION: SequenceDurations = {
  cover: 760,
  opening: 6000,
  hold: 450,
  handoff: 1100,
  revealStep: 900,
  revealTotal: 2700,
};

/**
 * A lighter rhythm for phones: the same scene order, short enough that a guest
 * on a mid-range device is never held by the opening. Scene code still reads
 * normalized progress, so no scene needs a second code path.
 */
export const COMPACT_SEQUENCE_DURATION: SequenceDurations = {
  cover: 600,
  opening: 4200,
  hold: 300,
  handoff: 800,
  revealStep: 700,
  revealTotal: 2100,
};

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

function isCompactViewport(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(max-width: 720px)').matches;
}

function clearSequencePaint(): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  delete root.dataset.seqPhase;
  delete root.dataset.seqReveal;
  root.style.removeProperty('--seq-open');
  root.style.removeProperty('--seq-handoff');
  root.style.removeProperty('--seq-inset-y');
  root.style.removeProperty('--seq-inset-x');
}

export function useCinematicSequence(reducedMotion = prefersReducedMotion()): Sequence {
  const [state, setState] = useState<SequenceState>({ phase: 'idle', reveal: 0, paused: false });
  // The chosen rhythm is fixed for the lifetime of the scene, so a resize or
  // rotate mid-opening never changes the length of the running act.
  const durationsRef = useRef<SequenceDurations>(
    isCompactViewport() ? COMPACT_SEQUENCE_DURATION : SEQUENCE_DURATION,
  );
  const durations = durationsRef.current;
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
      if (c.paused) {
        c.raf = 0;
        c.last = 0;
        paint();
        return;
      }
      const delta = Math.min(100, now - (c.last || now));
      c.last = now;
      c.elapsed += delta;

      switch (c.phase) {
        case 'cover':
          progress.current = 0;
          if (c.elapsed >= durations.cover) {
            c.phase = 'opening';
            c.elapsed = 0;
          }
          break;
        case 'opening':
          progress.current = clamp01(c.elapsed / durations.opening);
          if (c.elapsed >= durations.opening) {
            progress.current = 1;
            c.phase = 'hold';
            c.elapsed = 0;
          }
          break;
        case 'hold':
          progress.current = 1;
          if (c.elapsed >= durations.hold) {
            c.phase = 'handoff';
            c.elapsed = 0;
          }
          break;
        case 'handoff':
          progress.current = 1;
          handoff.current = clamp01(c.elapsed / durations.handoff);
          // The names arrive while the card is still opening, so the film and
          // the typography change together instead of waiting for a reveal.
          c.reveal = handoff.current > 0.55 ? 1 : 0;
          if (c.elapsed >= durations.handoff) {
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
            1 + Math.floor(c.elapsed / durations.revealStep),
          );
          if (c.elapsed >= durations.revealTotal) {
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
    [durations, paint],
  );

  const run = useCallback(() => {
    stop();
    clock.current.last = 0;
    if (clock.current.paused) return;
    clock.current.raf = requestAnimationFrame(tick);
  }, [stop, tick]);

  const start = useCallback(() => {
    const c = clock.current;
    if (c.phase !== 'idle') return;
    if (reducedMotion) {
      stop();
      c.phase = 'read';
      c.reveal = 3;
      c.paused = false;
      c.manual = false;
      c.last = 0;
      progress.current = 1;
      handoff.current = 1;
      paint();
      return;
    }
    c.phase = 'cover';
    c.elapsed = 0;
    c.paused = false;
    c.manual = false;
    run();
  }, [paint, reducedMotion, run, stop]);

  const skip = useCallback(() => {
    const c = clock.current;
    stop();
    c.phase = 'read';
    c.paused = false;
    c.manual = false;
    c.elapsed = 0;
    c.last = 0;
    c.reveal = 3;
    progress.current = 1;
    handoff.current = 1;
    paint();
  }, [paint, stop]);

  const finishOpening = useCallback(() => {
    const c = clock.current;
    // A designed 2D reveal can finish while the cover is still fading out.
    // Hand that early finish straight into the same handoff instead of waiting
    // for the full 6-second 3D window.
    if (c.phase !== 'cover' && c.phase !== 'opening') return;
    stop();
    progress.current = 1;
    c.paused = false;
    c.manual = false;
    c.last = 0;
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
    if (c.paused) {
      // A manual pause owns the frame loop: stop rAF until resume so a paused
      // scene does not render or drain battery, while its elapsed time stays.
      stop();
    } else {
      run();
    }
  }, [paint, run, stop]);

  // A hidden tab pauses the clock; the guest continues where they left.
  useEffect(() => {
    const onVisibility = () => {
      const c = clock.current;
      if (document.visibilityState === 'hidden') {
        if (c.phase !== 'idle' && c.phase !== 'read') {
          c.paused = true;
          c.last = 0;
          stop();
          paint();
        }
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
  }, [paint, run, stop]);

  useEffect(
    () => () => {
      stop();
      // Reset the paint cache too: React StrictMode runs this cleanup once on
      // mount, and a session-skip effect repaints right after it. Without this
      // reset that repaint would be skipped and data-seq-phase would stay gone.
      clock.current.appliedPhase = '';
      clearSequencePaint();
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
