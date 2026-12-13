/**
 * Capability-based 3D quality detection.
 *
 * The tier is never chosen from RAM alone: the GPU renderer string, WebGL
 * version, maximum texture size, core count, screen class, touch input and
 * data-saver preference all take part. The result is a plain profile the
 * scenes read so that HIGH / BALANCED / PERFORMANCE differ in real work, not
 * just in a label.
 */

import type { QualityMode } from './types';

export type QualityTier = 'high' | 'balanced' | 'performance';

export type { QualityMode };

export type FallbackReason = 'none' | 'no-webgl' | 'save-data';

export interface QualityProfile {
  tier: QualityTier;
  /** Why this tier was chosen, in short Uzbek, for diagnostics. */
  reason: string;
  /** Device cannot (or should not) render 3D at all. */
  fallback: FallbackReason;
  webgl: boolean;
  webgl2: boolean;
  gpu: string;
  dpr: [number, number];
  antialias: boolean;
  shadows: boolean;
  shadowMapSize: number;
  /** Multiplier applied to every generated texture's resolution. */
  textureScale: number;
  /** Horizontal subdivisions of a bending page. */
  segments: number;
  anisotropy: number;
  particles: number;
  /** Recompute page normals every N frames (1 = every frame). */
  normalsEvery: number;
  material: 'standard' | 'lambert';
}

export interface CapabilityReport {
  webgl: boolean;
  webgl2: boolean;
  gpu: string;
  maxTexture: number;
  cores: number;
  memory: number;
  touch: boolean;
  saveData: boolean;
  smallScreen: boolean;
}

const WEAK_GPU =
  /swiftshader|llvmpipe|software|basic render|mali-4|mali-t[0-8]\d\b|adreno[^0-9]*[2-5]\d\d\b|powervr sgx|videocore|intel.*gma|hd graphics (2000|3000|4000)/i;

const STRONG_GPU =
  /apple m\d|apple gpu|nvidia|geforce|rtx|radeon|rx\s?\d{3}|arc\b|adreno[^0-9]*[6-9]\d\d\b|mali-g[5-9]\d/i;

let cachedReport: CapabilityReport | null = null;

/**
 * Reads GPU facts once. The probe context is explicitly released afterwards:
 * a browser allows only a handful of live WebGL contexts, and spending one on
 * a capability check would make the real scene fail on weak phones.
 */
export function readCapabilities(): CapabilityReport {
  if (cachedReport) return cachedReport;

  const base: CapabilityReport = {
    webgl: false,
    webgl2: false,
    gpu: 'unknown',
    maxTexture: 0,
    cores: typeof navigator !== 'undefined' ? navigator.hardwareConcurrency || 4 : 4,
    memory:
      typeof navigator !== 'undefined'
        ? ((navigator as unknown as { deviceMemory?: number }).deviceMemory ?? 4)
        : 4,
    touch: typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(pointer: coarse)').matches
      : false,
    saveData:
      typeof navigator !== 'undefined'
        ? Boolean((navigator as unknown as { connection?: { saveData?: boolean } }).connection?.saveData)
        : false,
    smallScreen: typeof window !== 'undefined' ? Math.min(window.innerWidth, window.innerHeight) < 480 : false,
  };

  if (typeof document === 'undefined') {
    cachedReport = base;
    return base;
  }

  let gl: WebGLRenderingContext | WebGL2RenderingContext | null = null;
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    const attributes: WebGLContextAttributes = {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'low-power',
      failIfMajorPerformanceCaveat: false,
    };
    gl =
      (canvas.getContext('webgl2', attributes) as WebGL2RenderingContext | null) ??
      (canvas.getContext('webgl', attributes) as WebGLRenderingContext | null);
    if (!gl) {
      cachedReport = base;
      return base;
    }

    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    const gpu = debugInfo
      ? String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) ?? 'unknown')
      : String(gl.getParameter(gl.RENDERER) ?? 'unknown');

    cachedReport = {
      ...base,
      webgl: true,
      webgl2: typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext,
      gpu: gpu.slice(0, 120),
      maxTexture: Number(gl.getParameter(gl.MAX_TEXTURE_SIZE)) || 0,
    };
  } catch {
    cachedReport = base;
  } finally {
    // Release the probe context so the real scene is not the second of a
    // limited pool.
    try {
      (gl?.getExtension('WEBGL_lose_context') as WEBGL_lose_context | null)?.loseContext();
    } catch {
      /* the probe is disposable */
    }
  }

  return cachedReport ?? base;
}

const PRESETS: Record<QualityTier, Omit<QualityProfile, 'tier' | 'reason' | 'gpu' | 'webgl' | 'webgl2' | 'fallback'>> = {
  high: {
    dpr: [1, 2],
    antialias: true,
    shadows: true,
    shadowMapSize: 2048,
    textureScale: 1,
    segments: 24,
    anisotropy: 8,
    particles: 160,
    normalsEvery: 1,
    material: 'standard',
  },
  balanced: {
    dpr: [1, 1.5],
    antialias: true,
    shadows: true,
    shadowMapSize: 1024,
    textureScale: 0.75,
    segments: 16,
    anisotropy: 4,
    particles: 80,
    normalsEvery: 2,
    material: 'standard',
  },
  performance: {
    dpr: [1, 1.15],
    antialias: false,
    shadows: false,
    shadowMapSize: 512,
    textureScale: 0.5,
    segments: 8,
    anisotropy: 1,
    particles: 24,
    normalsEvery: 3,
    material: 'lambert',
  },
};

function build(tier: QualityTier, report: CapabilityReport, reason: string): QualityProfile {
  return {
    ...PRESETS[tier],
    tier,
    reason,
    gpu: report.gpu,
    webgl: report.webgl,
    webgl2: report.webgl2,
    fallback: report.webgl ? (report.saveData ? 'save-data' : 'none') : 'no-webgl',
  };
}

/** Turns the capability report into a concrete rendering profile. */
export function detectQuality(report: CapabilityReport = readCapabilities()): QualityProfile {
  if (!report.webgl) return build('performance', report, 'WebGL mavjud emas');
  if (report.saveData) return build('performance', report, 'Ma’lumot tejash rejimi yoqilgan');

  const gpu = report.gpu;
  const weak = WEAK_GPU.test(gpu);
  const strong = STRONG_GPU.test(gpu);
  // iOS reports "Apple GPU" on every model, so core/memory count has to carry
  // the distinction there.
  const lowPower = report.memory <= 2 || report.cores <= 2;

  if (weak) return build('performance', report, `Zaif GPU aniqlandi (${gpu.slice(0, 40)})`);
  if (lowPower) return build('performance', report, 'Kam yadro yoki kam xotira');
  if (report.maxTexture > 0 && report.maxTexture < 4096) {
    return build('performance', report, `Maksimal tekstura ${report.maxTexture}px`);
  }

  if (report.touch || report.smallScreen) {
    // A phone with a mid-range GPU is BALANCED; without a recognised GPU string
    // the conservative choice is PERFORMANCE.
    if (strong && report.cores >= 4) return build('balanced', report, 'Mobil qurilma, o‘rtacha GPU');
    if (report.maxTexture >= 8192 && report.memory >= 4) {
      return build('balanced', report, 'Mobil qurilma, ehtiyotkor sozlama');
    }
    return build('performance', report, 'Mobil qurilma, zaif GPU');
  }

  if (strong && report.cores >= 8 && report.memory >= 8 && report.maxTexture >= 8192) {
    return build('high', report, `Kuchli GPU: ${gpu.slice(0, 40)}`);
  }
  if (report.cores >= 4 && report.memory >= 4) {
    return build('balanced', report, 'O‘rtacha ish stoli');
  }
  return build('performance', report, 'Cheklangan ish stoli');
}

/**
 * Mode → profile. `auto` keeps the measured choice; the explicit modes honour
 * the host's decision, but never pretend a device without WebGL can render 3D.
 */
export function profileForMode(
  mode: QualityMode,
  report: CapabilityReport = readCapabilities(),
): QualityProfile {
  if (!report.webgl) return build('performance', report, 'WebGL mavjud emas');
  if (report.saveData && mode !== 'high') {
    return build('performance', report, 'Ma’lumot tejash rejimi yoqilgan');
  }

  switch (mode) {
    case 'high':
      return build('high', report, 'Qo‘lda tanlandi: High');
    case 'balanced':
      return build('balanced', report, 'Qo‘lda tanlandi: Balanced');
    case 'battery':
      return build('performance', report, 'Qo‘lda tanlandi: Battery Saver');
    default:
      return detectQuality(report);
  }
}

let cachedProfile: QualityProfile | null = null;

/** Shared, cached profile for one-off scene previews (editor, template page). */
export function getQualityProfile(): QualityProfile {
  if (!cachedProfile) cachedProfile = detectQuality();
  return cachedProfile;
}

const ORDER: QualityTier[] = ['performance', 'balanced', 'high'];

/** Steps one tier down; used when measured frame rate is too low. */
export function downgradeProfile(profile: QualityProfile, reason: string): QualityProfile {
  const index = ORDER.indexOf(profile.tier);
  if (index <= 0) return profile;
  const next = ORDER[index - 1];
  return {
    ...profile,
    ...PRESETS[next],
    tier: next,
    reason,
  };
}

/** Battery API is optional; a low battery while unplugged means cheaper frames. */
export async function isBatteryConstrained(): Promise<boolean> {
  try {
    const manager = (navigator as unknown as {
      getBattery?: () => Promise<{ level: number; charging: boolean }>;
    }).getBattery;
    if (!manager) return false;
    const battery = await manager.call(navigator);
    return !battery.charging && battery.level <= 0.2;
  } catch {
    return false;
  }
}
