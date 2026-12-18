import { useCallback, useEffect, useRef, useState } from 'react';
import {
  downgradeProfile,
  isBatteryConstrained,
  profileForMode,
  type QualityProfile,
} from '../lib/quality';
import type { QualityMode } from '../lib/types';

interface Use3DQualityResult {
  profile: QualityProfile;
  /** The scene failed (context lost, WebGL error) — caller must show the 2D fallback. */
  failed: boolean;
  fail: () => void;
  retry: () => void;
}

/**
 * Capability tier plus a short real-world frame-rate sample.
 *
 * `auto` measures the device and steps down when frames are slow. An explicit
 * mode (high / balanced / battery) is honoured as chosen — measuring and
 * downgrading behind the host's back would make the setting meaningless.
 */
export function use3DQuality(enabled = true, mode: QualityMode = 'auto'): Use3DQualityResult {
  const [profile, setProfile] = useState<QualityProfile>(() => profileForMode(mode));
  const [failed, setFailed] = useState(false);
  const sampled = useRef(false);

  // A new choice in Settings applies immediately, and `auto` re-measures.
  useEffect(() => {
    sampled.current = false;
    setProfile(profileForMode(mode));
  }, [mode]);

  useEffect(() => {
    if (!enabled || mode !== 'auto') return;
    if (!profile.webgl || profile.fallback !== 'none') return;
    if (sampled.current || typeof requestAnimationFrame === 'undefined') return;
    // A hidden tab and a reduced-motion visitor do not need a frame-rate probe:
    // rAF is throttled or stopped, and the sample would be meaningless.
    if (typeof document !== 'undefined' && document.hidden) return;
    if (globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    let frame = 0;
    let frames = 0;
    const started = performance.now();
    const warmup = 300;
    const window = 1400;

    const tick = () => {
      const now = performance.now();
      const elapsed = now - started;
      if (elapsed > warmup) frames += 1;

      if (elapsed < window) {
        frame = requestAnimationFrame(tick);
        return;
      }

      sampled.current = true;
      const seconds = Math.max(0.1, (elapsed - warmup) / 1000);
      const fps = frames / seconds;
      if (fps < 40) {
        setProfile((current) =>
          downgradeProfile(current, `O‘lchangan ${Math.round(fps)} fps — sifat pasaytirildi`),
        );
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [enabled, mode, profile.webgl, profile.fallback]);

  // A phone below 20% battery, unplugged, does not need 60 fps of paper curl.
  useEffect(() => {
    if (!enabled || mode !== 'auto') return;
    let alive = true;
    void isBatteryConstrained().then((constrained) => {
      if (!alive || !constrained) return;
      setProfile((current) =>
        current.tier === 'performance'
          ? current
          : downgradeProfile(current, 'Batareya kam — tejamkor rejim'),
      );
    });
    return () => {
      alive = false;
    };
  }, [enabled, mode]);

  const fail = useCallback(() => setFailed(true), []);
  const retry = useCallback(() => setFailed(false), []);

  return { profile, failed, fail, retry };
}
