import { useCallback, useEffect, useRef, useState } from 'react';
import { copyText } from '../lib/qr';

export function useCopy(timeout = 2000) {
  const [copied, setCopied] = useState<string | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const timer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    },
    [],
  );

  const copy = useCallback(
    async (text: string, key = 'default'): Promise<boolean> => {
      const ok = await copyText(text);
      setCopied(ok ? key : null);
      setFailed(ok ? null : key);
      if (timer.current !== null) window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => {
        setCopied(null);
        setFailed(null);
      }, timeout);
      return ok;
    },
    [timeout],
  );

  return { copy, copied, failed };
}
