import type { Invitation, OpeningKind } from './types';
import { getTemplate } from './templates/catalog';
import { recipeForTemplateId } from './templates/identity';
import { resolveVideoTemplateConfig } from './video-mapping';

/**
 * Opening experiences — the art-directed layer above the physical opening
 * scene (`OpeningKind`). The scene decides which door the guest comes through
 * (3D book, 3D envelope, paper curtain…); the experience decides the motion,
 * type treatment and pacing of that opening.
 */
export type OpeningExperienceId =
  | 'floral'
  | 'royal'
  | 'botanical'
  | 'cinematic'
  | 'editorial'
  | 'vintage'
  | 'minimal'
  | 'book'
  | 'envelope'
  | 'glass';

export type MotionPreset =
  | 'bloom'
  | 'crown'
  | 'drift'
  | 'cinematic'
  | 'type'
  | 'paper'
  | 'line'
  | 'page'
  | 'flap'
  | 'glass';

export interface OpeningExperience {
  id: OpeningExperienceId;
  label: string;
  note: string;
  /** Motion preset used by GSAP timelines in the cover, opener and hero. */
  motion: MotionPreset;
  /** CSS/GSAP friendly ease curve. */
  ease: string;
  /** Entrance duration in seconds for the primary type block. */
  duration: number;
  /** Default physical scene when the experience is used without a recipe. */
  scene: OpeningKind;
}

export const OPENING_EXPERIENCES: Record<OpeningExperienceId, OpeningExperience> = {
  floral: {
    id: 'floral',
    label: 'Gulli ochilish',
    note: 'Gul barglari ketma-ket ochilib, ismlar markazda namoyon bo‘ladi.',
    motion: 'bloom',
    ease: 'power3.out',
    duration: 1.05,
    scene: 'floral',
  },
  royal: {
    id: 'royal',
    label: 'Qirollik pardasi',
    note: 'Ipak parda tantanali sekinlik bilan chetga suriladi.',
    motion: 'crown',
    ease: 'power2.inOut',
    duration: 1.25,
    scene: 'curtain',
  },
  botanical: {
    id: 'botanical',
    label: 'Botanik tebranish',
    note: 'Barg va shoxlar mayin tebranib, muqovani ochadi.',
    motion: 'drift',
    ease: 'power2.out',
    duration: 1.1,
    scene: 'floral',
  },
  cinematic: {
    id: 'cinematic',
    label: 'Kino sahnasi',
    note: 'Video to‘liq ekranda boshlanadi va matn ustiga ohista kiradi.',
    motion: 'cinematic',
    ease: 'power3.out',
    duration: 1.2,
    scene: 'curtain',
  },
  editorial: {
    id: 'editorial',
    label: 'Jurnal kompozitsiyasi',
    note: 'Katta tipografiya aniq chiziqlar bilan sahnaga kiradi.',
    motion: 'type',
    ease: 'expo.out',
    duration: 0.95,
    scene: 'plain',
  },
  vintage: {
    id: 'vintage',
    label: 'Vintage qog‘oz',
    note: 'Qog‘oz va mum muhr bilan eski uslubdagi ochilish.',
    motion: 'paper',
    ease: 'power2.out',
    duration: 1.15,
    scene: 'envelope',
  },
  minimal: {
    id: 'minimal',
    label: 'Minimal ochilish',
    note: 'Ortiqcha harakatsiz, faqat aniq shift va chiziq bilan ochilish.',
    motion: 'line',
    ease: 'power2.out',
    duration: 0.8,
    scene: 'plain',
  },
  book: {
    id: 'book',
    label: 'Kitob ochilishi',
    note: '3D muqova ochilib, birinchi sahifa varaqlanadi.',
    motion: 'page',
    ease: 'power2.inOut',
    duration: 1.2,
    scene: 'book',
  },
  envelope: {
    id: 'envelope',
    label: 'Konvert ochilishi',
    note: 'Konvert qopqog‘i ko‘tarilib, ichidan taklifnoma kartasi chiqadi.',
    motion: 'flap',
    ease: 'power2.inOut',
    duration: 1.15,
    scene: 'envelope',
  },
  glass: {
    id: 'glass',
    label: 'Shisha qatlamlar',
    note: 'Shaffof qatlamlar birin-ketin siljib, mazmunni ochadi.',
    motion: 'glass',
    ease: 'power2.out',
    duration: 1.05,
    scene: 'plain',
  },
};

const SCENE_TO_EXPERIENCE: Record<OpeningKind, OpeningExperienceId> = {
  book: 'book',
  envelope: 'envelope',
  curtain: 'royal',
  floral: 'floral',
  garden: 'botanical',
  plain: 'minimal',
};

export function openingExperience(id: OpeningExperienceId): OpeningExperience {
  return OPENING_EXPERIENCES[id];
}

/**
 * Resolves the opening experience for an invitation. Video templates use the
 * experience written in their explicit video configuration; every other
 * template is resolved from its art-direction style and template recipe.
 */
export function resolveOpeningExperience(invitation: Invitation): OpeningExperience {
  const videoConfig = resolveVideoTemplateConfig(invitation.templateId);
  if (videoConfig) return OPENING_EXPERIENCES[videoConfig.openingExperience];

  const id = invitation.templateId ?? '';
  const template = getTemplate(id);
  const style = template?.style;
  const chosen = invitation.design.custom?.opening;

  if (chosen && chosen !== 'auto') return OPENING_EXPERIENCES[SCENE_TO_EXPERIENCE[chosen]];

  if (/^cinematic-/.test(id)) return OPENING_EXPERIENCES.cinematic;

  if (/^pack-/.test(id)) {
    if (/glass|overlay/.test(id)) return OPENING_EXPERIENCES.glass;
    if (/botan|garden|pressed|floral/.test(id)) return OPENING_EXPERIENCES.botanical;
    return OPENING_EXPERIENCES.vintage;
  }

  switch (style) {
    case 'floral':
    case 'pressed-flowers':
    case 'romantic':
    case 'hand-painted':
    case 'four-seasons':
      return OPENING_EXPERIENCES.floral;
    case 'botanical':
      return OPENING_EXPERIENCES.botanical;
    case 'royal-palace':
    case 'dark-romance':
    case 'classical':
      return OPENING_EXPERIENCES.royal;
    case 'cinematic':
    case 'storytelling':
      return OPENING_EXPERIENCES.cinematic;
    case 'editorial':
    case 'shapes-editorial':
    case 'typography-first':
    case 'architectural':
      return OPENING_EXPERIENCES.editorial;
    case 'vintage':
    case 'wax-stationery':
    case 'uzbek-heritage':
    case 'cultural':
      return OPENING_EXPERIENCES.vintage;
    case 'minimal':
      return OPENING_EXPERIENCES.minimal;
    case 'luxury-packaging':
      return OPENING_EXPERIENCES.glass;
    default:
      break;
  }

  const recipe = recipeForTemplateId(id);
  if (recipe) return OPENING_EXPERIENCES[SCENE_TO_EXPERIENCE[recipe.opening]];

  switch (invitation.design.palette.id) {
    case 'swanGarden':
    case 'forest':
    case 'sage':
      return OPENING_EXPERIENCES.botanical;
    case 'starryNight':
    case 'midnight':
    case 'indigo':
    case 'plum':
      return OPENING_EXPERIENCES.cinematic;
    case 'blushEnvelope':
    case 'blush':
    case 'clay':
    case 'terracotta':
      return OPENING_EXPERIENCES.floral;
    default:
      return OPENING_EXPERIENCES.minimal;
  }
}
