import type { Template } from './types';

/** Traits that signal a template ships a real interactive moment. */
const INTERACTIVE_TRAITS = ['Interaktiv', 'Interactive', 'Ovoz', 'Voice', 'Sana ochilishi'];

/**
 * A template is "interactive" when it opens in 3D, or when its traits mark
 * one of the guest-facing interactive blocks (scratch, voice, date flip,
 * gallery). Used for the catalogue filter and the card badge so the promise
 * on the card always matches what the preview can do.
 */
export function isInteractiveTemplate(template: Pick<Template, 'threeD' | 'traits'>): boolean {
  if (template.threeD !== 'none') return true;
  return template.traits.some((trait) => INTERACTIVE_TRAITS.includes(trait));
}

export const INTERACTIVE_FEATURES = [
  { id: 'scratch', label: 'Surting — ochiladi' },
  { id: 'voice', label: 'Ovozli taklif' },
  { id: 'date', label: 'Sana ochilishi' },
  { id: 'gallery', label: 'Interaktiv galereya' },
  { id: '3d', label: '3D ochilish' },
] as const;

export type InteractiveFeatureId = (typeof INTERACTIVE_FEATURES)[number]['id'];

export function interactiveFeatures(template: Pick<Template, 'threeD' | 'traits'>): InteractiveFeatureId[] {
  const found: InteractiveFeatureId[] = [];
  if (template.threeD !== 'none') found.push('3d');
  const lowered = template.traits.map((t) => t.toLowerCase());
  if (lowered.includes('interaktiv') || lowered.includes('interactive')) {
    found.push('scratch', 'voice', 'date', 'gallery');
  }
  return [...new Set(found)];
}
