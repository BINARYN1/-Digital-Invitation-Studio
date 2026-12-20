import type { Invitation, OpeningKind, Template } from '../types';
import { previewInvitation } from '../invitation';
import { resolveOpening } from '../openings';
import { resolveInvitationVideo, type ResolvedVideo } from '../designs';
import { resolveOpeningExperience } from '../opening-experiences';
import { familyOfTemplate } from './families';

/**
 * Shared preview truth.
 *
 * The catalogue, the cards, the detail page and the guest page all read their
 * opening method, cover image and film from here. A preview can therefore
 * never promise an opening, a poster or a film that the published invitation
 * does not actually use.
 */

export interface OpeningMeta {
  kind: OpeningKind;
  label: string;
  note: string;
  icon: 'book' | 'envelope' | 'sparkles' | 'arrow-right';
  threeD: boolean;
  /** Art-directed experience layered over the physical opening scene. */
  experienceId: string;
  experienceLabel: string;
  experienceNote: string;
}

const OPENING_META: Record<OpeningKind, Omit<OpeningMeta, 'kind' | 'experienceId' | 'experienceLabel' | 'experienceNote'>> = {
  book: {
    label: '3D kitob',
    note: 'Muqova ochilib, sahifa varaqlanadi.',
    icon: 'book',
    threeD: true,
  },
  envelope: {
    label: '3D konvert',
    note: 'Konvert ochilib, taklifnoma kartasi chiqadi.',
    icon: 'envelope',
    threeD: true,
  },
  curtain: {
    label: 'Ipak parda',
    note: 'Ipak parda ochilib, taklifnoma ko‘rinadi.',
    icon: 'sparkles',
    threeD: false,
  },
  floral: {
    label: 'Gulli parda',
    note: 'Gul naqshlari orasidan taklifnoma ochiladi.',
    icon: 'sparkles',
    threeD: false,
  },
  garden: {
    label: 'Bog‘ yo‘li',
    note: 'Bog‘ yo‘li orqali taklifnomaga kiriladi.',
    icon: 'sparkles',
    threeD: false,
  },
  plain: {
    label: 'Oddiy ochilish',
    note: 'Qo‘shimcha sahna yo‘q — taklifnoma darhol ochiladi.',
    icon: 'arrow-right',
    threeD: false,
  },
};

export function openingMeta(invitation: Invitation): OpeningMeta {
  const kind = resolveOpening(invitation);
  const experience = resolveOpeningExperience(invitation);
  return {
    kind,
    ...OPENING_META[kind],
    experienceId: experience.id,
    experienceLabel: experience.label,
    experienceNote: experience.note,
  };
}

export function previewOpening(template: Template): OpeningMeta {
  return openingMeta(previewInvitation(template));
}

export interface PreviewVisual extends ResolvedVideo {
  /** Poster shown in catalogue cards and as the default cover still. */
  poster: string;
  /** Local template photo used if the poster fails to load. */
  fallbackPoster: string;
  /** Legacy aliases kept for older callers. */
  videoDesktop: string;
  videoMobile: string;
  /** True when the template belongs to one of the seven film families. */
  family: number;
  /** True when the poster comes from the template's own explicit film mapping. */
  familyPoster: boolean;
}

/**
 * Resolves the cover and film exactly like the guest page. It wraps the one
 * video resolver; there is no per-view fallback to a universal film here.
 */
export function previewVisual(invitation: Invitation): PreviewVisual {
  const resolved = resolveInvitationVideo(invitation);
  const family = familyOfTemplate(invitation.templateId);
  return {
    ...resolved,
    poster: resolved.cardPoster,
    videoDesktop: resolved.desktopSrc,
    videoMobile: resolved.mobileSrc,
    family,
    familyPoster: resolved.source === 'template',
  };
}
