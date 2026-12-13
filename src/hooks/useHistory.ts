import { useCallback, useRef, useState } from 'react';

interface HistoryState<T> {
  value: T;
  past: T[];
  future: T[];
}

/**
 * Undo/redo for editor state. Edits that arrive within `coalesceMs` of each other
 * collapse into one step, so typing a name does not create an entry per keystroke.
 */
export function useHistory<T>(initial: T, options: { limit?: number; coalesceMs?: number } = {}) {
  const { limit = 80, coalesceMs = 700 } = options;
  const [history, setHistory] = useState<HistoryState<T>>({ value: initial, past: [], future: [] });
  const lastPush = useRef(0);

  const commit = useCallback(
    (next: T, opts: { immediate?: boolean } = {}) => {
      setHistory((current) => {
        const now = Date.now();
        const coalesce = !opts.immediate && now - lastPush.current <= coalesceMs;
        lastPush.current = now;
        if (coalesce) return { value: next, past: current.past, future: [] };
        return {
          value: next,
          past: [...current.past.slice(-(limit - 1)), current.value],
          future: [],
        };
      });
    },
    [coalesceMs, limit],
  );

  const reset = useCallback((next: T) => {
    lastPush.current = 0;
    setHistory({ value: next, past: [], future: [] });
  }, []);

  const undo = useCallback(() => {
    lastPush.current = 0;
    setHistory((current) => {
      const previous = current.past[current.past.length - 1];
      if (previous === undefined) return current;
      return {
        value: previous,
        past: current.past.slice(0, -1),
        future: [current.value, ...current.future].slice(0, limit),
      };
    });
  }, [limit]);

  const redo = useCallback(() => {
    lastPush.current = 0;
    setHistory((current) => {
      const next = current.future[0];
      if (next === undefined) return current;
      return {
        value: next,
        past: [...current.past, current.value].slice(-limit),
        future: current.future.slice(1),
      };
    });
  }, [limit]);

  return {
    value: history.value,
    commit,
    reset,
    undo,
    redo,
    canUndo: history.past.length > 0,
    canRedo: history.future.length > 0,
  };
}
