import type { Invitation, LayoutId } from './types';

/**
 * The seven film designs of the studio.
 *
 * Each one pairs a portrait film with an opening motif and a poster frame. The
 * design is chosen from the template, never stored on the invitation, so the
 * editor, the preview and the published page always show the same film.
 */
export interface VideoDesign {
  id: string;
  name: string;
  /** Portrait rendition, 9:16. */
  video: string;
  /** First-frame still, used before the film is ready and as the fallback. */
  poster: string;
  opening: 'envelope' | 'curtains' | 'floral' | 'birds' | 'oval' | 'arch';
}

export const VIDEO_DESIGNS: VideoDesign[] = [
  {
    id: 'swanGarden',
    name: 'Swann Garden',
    video: '/media/phones/phone1.mp4',
    poster: '/posters/swann-garden.jpg',
    opening: 'envelope',
  },
  {
    id: 'starryNight',
    name: 'Starry Night',
    video: '/media/phones/phone2.mp4',
    poster: '/posters/starry-night.jpg',
    opening: 'curtains',
  },
  {
    id: 'ivoryBotanical',
    name: 'Ivory Botanical',
    video: '/media/phones/phone3.mp4',
    poster: '/posters/ivory-botanical.jpg',
    opening: 'floral',
  },
  {
    id: 'blushEnvelope',
    name: 'Blush Envelope',
    video: '/media/phones/phone4.mp4',
    poster: '/posters/blush-envelope.jpg',
    opening: 'envelope',
  },
  {
    id: 'floralBirds',
    name: 'Floral Birds',
    video: '/media/phones/phone5.mp4',
    poster: '/posters/floral-birds.jpg',
    opening: 'birds',
  },
  {
    id: 'pinkOval',
    name: 'Pink Oval',
    video: '/media/phones/phone6.mp4',
    poster: '/posters/pink-oval.jpg',
    opening: 'oval',
  },
  {
    id: 'ivoryArch',
    name: 'Ivory Arch',
    video: '/media/phones/phone7.mp4',
    poster: '/posters/ivory-arch.jpg',
    opening: 'arch',
  },
];

const BY_ID = new Map(VIDEO_DESIGNS.map((design) => [design.id, design]));

/** Layout → the film that fits its composition. */
const BY_LAYOUT: Partial<Record<LayoutId, string>> = {
  'floral-arch': 'swanGarden',
  'night-gold': 'starryNight',
  'classic-frame': 'blushEnvelope',
  'mosaic-collage': 'floralBirds',
  'editorial-split': 'pinkOval',
  'photo-overlay': 'ivoryArch',
  'program-timeline': 'ivoryBotanical',
};

function hash(value: string): number {
  let result = 0;
  for (let index = 0; index < value.length; index += 1) {
    result = (Math.imul(result, 31) + value.charCodeAt(index)) >>> 0;
  }
  return result;
}

/**
 * The film of an invitation. The seven video templates name their design in
 * the template id; every other template gets the film that matches its layout,
 * so no invitation ever opens without one.
 */
export function resolveVideoDesign(invitation: Invitation): VideoDesign {
  const match = /^video-wedding-(\d+)(?:-[a-z0-9-]+)?$/.exec(invitation.templateId);
  if (match) {
    const index = Number(match[1]) - 1;
    const named = VIDEO_DESIGNS[index];
    if (named) return named;
  }

  const byLayout = BY_LAYOUT[invitation.design.layout];
  if (byLayout) return BY_ID.get(byLayout) ?? VIDEO_DESIGNS[0];

  return VIDEO_DESIGNS[hash(invitation.templateId) % VIDEO_DESIGNS.length];
}
