import type { Invitation, OpeningKind, Template } from '../types';
import { previewInvitation, resolveTemplatePhoto } from '../invitation';
import { resolveOpening } from '../openings';
import { resolveVideoDesign } from '../designs';
import { resolveCinematic } from '../cinematic';
import { familyOfTemplate } from './families';

/**
 * Shared preview truth.
 *
 * The catalogue, the cards, the detail page and the guest page all read their
 * opening method, cover image and film from here. A preview can therefore
 * never promise an opening or a cover that the published invitation does not
 * actually use.
 */

export interface OpeningMeta {
  kind: OpeningKind;
  label: string;
  note: string;
  icon: 'book' | 'envelope' | 'sparkles' | 'arrow-right';
  threeD: boolean;
}

const OPENING_META: Record<OpeningKind, Omit<OpeningMeta, 'kind'>> = {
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
  return { kind, ...OPENING_META[kind] };
}

export function previewOpening(template: Template): OpeningMeta {
  return openingMeta(previewInvitation(template));
}

export interface PreviewVisual {
  /** Image the guest actually sees first. */
  poster: string;
  /** Local template photo used if the poster fails to load. */
  fallbackPoster: string;
  /** Film shown in the guest experience (desktop / portrait). */
  videoDesktop: string;
  videoMobile: string;
  /** True when the cover comes from the template's own film family. */
  family: number;
  familyPoster: boolean;
}

/**
 * Resolves the cover and film exactly like the guest page:
 * — a film family uses its own poster and film,
 * — every other template uses the universal cinematic film,
 * — a host who disabled the cinematic block keeps the template photo.
 * Explicit cinematic overrides always win.
 */
export function previewVisual(invitation: Invitation): PreviewVisual {
  const family = familyOfTemplate(invitation.templateId);
  const film = resolveVideoDesign(invitation);
  const cinematic = resolveCinematic(invitation);
  const custom = invitation.design.cinematic ?? {};
  const customPoster = Boolean(custom.poster?.trim());
  const customVideo = Boolean(custom.mobileSrc?.trim() || custom.desktopSrc?.trim());
  const fallbackPoster = resolveTemplatePhoto(invitation, 'cover');

  if (!cinematic.enabled) {
    return {
      poster: fallbackPoster,
      fallbackPoster,
      videoDesktop: film.video,
      videoMobile: film.video,
      family,
      familyPoster: false,
    };
  }

  if (family && !customPoster && !customVideo) {
    return {
      poster: film.poster,
      fallbackPoster,
      videoDesktop: film.video,
      videoMobile: film.video,
      family,
      familyPoster: true,
    };
  }

  return {
    poster: cinematic.poster,
    fallbackPoster,
    videoDesktop: cinematic.desktopSrc,
    videoMobile: cinematic.mobileSrc,
    family,
    familyPoster: false,
  };
}
