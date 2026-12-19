import type { Invitation, LayoutId } from '../types';
import { recipeForTemplateId } from './identity';

/**
 * Background environments.
 *
 * An invitation is not text dropped on a flat fill. Every template owns a
 * layered scene: paper tone, a soft wash, one drawn motif and a texture. The
 * motif family follows the template's composition, and a hash of the template
 * id decides the little things (mirroring, tilt, motif density, which wash)
 * so two templates that share a layout still open with different rooms.
 *
 * Layers are decorative only: the same palette, no images, no gradients.
 */

export type SceneKind =
  | 'frame'
  | 'garden'
  | 'botanical'
  | 'nocturne'
  | 'press'
  | 'grid'
  | 'ribbon'
  | 'mosaic'
  | 'card'
  | 'timeline'
  | 'index'
  | 'spine'
  | 'band'
  | 'photo'
  | 'minimal'
  | 'ticket'
  | 'columns';

export interface BackdropPlan {
  kind: SceneKind;
  seed: number;
  tone: 'light' | 'dark';
  /** Mirrored composition, so twin layouts never look stamped. */
  mirror: boolean;
  /** Whole motif tilt in degrees, -4..4. */
  rotate: number;
  /** Motif density multiplier, 0.75..1.25. */
  density: number;
  /** Which of the four wash compositions the scene uses. */
  wash: number;
  texture: 'paper' | 'linen' | 'grain';
  /** Recipe variant, so the same scene kind still composes differently. */
  variant: string;
  /** Background ornament pattern index (0..5). */
  pattern: number;
  /** Ornament family from the template recipe. */
  motifFamily: string;
  /** Hairline border around the viewport. */
  frame: boolean;
  /** Host monogram, drawn as a large ghost letter in editorial scenes. */
  monogram: string;
  palette: {
    paper: string;
    ink: string;
    line: string;
    accent: string;
  };
}

const KIND_BY_LAYOUT: Record<LayoutId, SceneKind> = {
  'classic-frame': 'frame',
  'editorial-split': 'columns',
  'photo-overlay': 'photo',
  'minimal-type': 'minimal',
  'floral-arch': 'botanical',
  'program-timeline': 'timeline',
  'duotone-band': 'band',
  letterpress: 'press',
  'night-gold': 'nocturne',
  'grid-poster': 'grid',
  'card-qr': 'card',
  ribbon: 'ribbon',
  'mosaic-collage': 'mosaic',
  'vertical-spine': 'spine',
  'ticket-stub': 'ticket',
  'index-list': 'index',
};

/** FNV-1a: stable across reloads, no dependency. */
export function hashSeed(value: string): number {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/** Deterministic pseudo random sequence for one scene. */
export function sceneRandom(seed: number): () => number {
  let state = seed || 1;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

const TEXTURES: BackdropPlan['texture'][] = ['paper', 'linen', 'grain'];

/**
 * Reads the environment of an invitation from its stored template and palette.
 * Nothing is persisted: the scene is a pure function of the design, so old
 * invitations keep opening exactly as they did and new ones get their own room.
 */
export function resolveBackdrop(invitation: Invitation): BackdropPlan {
  const { layout, palette } = invitation.design;
  const seed = hashSeed(`${invitation.templateId}|${layout}|${palette.id}`);
  const pick = (offset: number, slots: number) => (seed >>> offset) % slots;

  const recipe = recipeForTemplateId(invitation.templateId, layout);
  return {
    kind: KIND_BY_LAYOUT[layout] ?? 'frame',
    seed,
    variant: recipe?.variant ?? 'a',
    pattern: recipe?.pattern ?? 0,
    motifFamily: recipe?.ornament ?? 'flourish',
    tone: palette.dark ? 'dark' : 'light',
    mirror: pick(3, 2) === 1,
    rotate: pick(7, 9) - 4,
    density: 0.75 + pick(11, 51) / 100,
    wash: Math.max(0, Math.min(1, pick(13, 3) - 0.2)),
    texture: TEXTURES[pick(17, TEXTURES.length)],
    frame: pick(19, 3) !== 0,
    monogram:
      `${invitation.content.firstName.charAt(0)}${invitation.content.secondName.charAt(0)}`.toUpperCase() ||
      'TS',
    palette: {
      paper: palette.paper,
      ink: palette.ink,
      line: palette.line,
      accent: palette.accent,
    },
  };
}
