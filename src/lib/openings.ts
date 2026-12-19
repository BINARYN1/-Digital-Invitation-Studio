import type { Invitation, OpeningKind } from './types';
import { recipeForTemplateId } from './templates/identity';

/**
 * Opening experiences.
 *
 * `book` and `envelope` are the real Three.js scenes. The others are designed
 * two-dimensional reveals: silk, flowers and a garden entrance. They are not
 * pretending to be 3D — they are layered paper, cloth and light, and they cost
 * almost nothing to draw.
 */
export type { OpeningKind };

/** Palette → opening. Each film family opens the way its art direction reads. */
const BY_PALETTE: Record<string, OpeningKind> = {
  swanGarden: 'garden',
  starryNight: 'curtain',
  ivoryBotanical: 'floral',
  blushEnvelope: 'envelope',
  floralBirds: 'floral',
  pinkOval: 'book',
  ivoryArch: 'curtain',
  midnight: 'curtain',
  forest: 'garden',
  plum: 'curtain',
  sage: 'floral',
  blush: 'envelope',
  terracotta: 'floral',
  indigo: 'curtain',
  clay: 'floral',
  ivory: 'book',
  sand: 'book',
  stone: 'plain',
  slate: 'plain',
};

export function resolveOpening(invitation: Invitation): OpeningKind {
  const chosen = invitation.design.custom?.opening;
  if (chosen && chosen !== 'auto') return chosen;
  // The template recipe owns the opening: two templates with the same palette
  // can open differently, and the catalogue preview matches the guest page.
  const recipe = recipeForTemplateId(invitation.templateId);
  if (recipe) return recipe.opening;
  const byPalette = BY_PALETTE[invitation.design.palette.id];
  if (byPalette) return byPalette;
  // A template that stores a real 3D mode keeps it.
  if (invitation.threeD === 'book' || invitation.threeD === 'envelope') return invitation.threeD;
  return 'plain';
}

export const OPENING_OPTIONS: { id: OpeningKind | 'auto'; label: string }[] = [
  { id: 'auto', label: 'Shablonga mos' },
  { id: 'book', label: '3D kitob' },
  { id: 'envelope', label: '3D konvert' },
  { id: 'curtain', label: 'Ipak parda' },
  { id: 'floral', label: 'Gulli parda' },
  { id: 'garden', label: 'Bog‘ kirish yo‘li' },
  { id: 'plain', label: 'Oddiy ochilish' },
];
