import type { SectionId } from './types';

/**
 * The seven film families are seven films, not one film in seven colours.
 *
 * A script fixes the reading order, the entrance pattern, the decoration and
 * the closing line of one family. The guest page reads it, so the same engine
 * produces seven different rhythms without seven copies of the page.
 */
export type RevealPattern = 'rise' | 'letters' | 'mask' | 'curtain' | 'drift' | 'stack' | 'arch';

export type DecorKind = 'petals' | 'stars' | 'leaves' | 'ribbon' | 'birds' | 'oval' | 'arch';

export interface FamilyScript {
  family: number;
  /** Short name of the film, used in the closing scene. */
  title: string;
  /** One line under the cover, in the voice of the film. */
  intro: string;
  /** Scene order for this family. Unknown ids are ignored. */
  order: SectionId[];
  reveal: RevealPattern;
  decor: DecorKind;
  /** The last line of the page, before the footer. */
  closing: string;
}

/**
 * One cue sheet for the scrubbed film hero. Values are percentages of the
 * scroll timeline (0–100), shared by the hero's video seek, curtains, text
 * and actions, so no part of the scene invents its own clock.
 *
 * The last action settles at 78% and the remaining 22% holds the finished
 * card so the film and the copy never drift apart at the bottom of the hero.
 */
export const FILM_CUES = {
  curtain: { start: 0, end: 20 },
  seal: { start: 2, end: 10 },
  cue: { start: 0, end: 6 },
  kicker: { start: 14, end: 24 },
  nameA: { start: 20, end: 31 },
  amp: { start: 25, end: 32 },
  nameB: { start: 27, end: 38 },
  rule: { start: 33, end: 41 },
  date: { start: 38, end: 47 },
  venue: { start: 44, end: 53 },
  message: { start: 52, end: 62 },
  count: { start: 63, end: 71 },
  actions: { start: 69, end: 78 },
  film: { start: 0, end: 100 },
} as const;

export type FilmCue = keyof typeof FILM_CUES;
export const FILM_TIMELINE_END = 100;

export const FAMILY_SCRIPTS: FamilyScript[] = [
  {
    family: 1,
    title: 'Bog‘ yo‘li',
    intro: 'Bog‘ yo‘lida boshlangan kun',
    order: ['letter', 'date', 'venue', 'program', 'gift', 'rsvp'],
    reveal: 'rise',
    decor: 'petals',
    closing: 'Bog‘imiz sizni kutadi.',
  },
  {
    family: 2,
    title: 'Yulduz pardasi',
    intro: 'Yulduzlar ostida berilgan va’da',
    order: ['venue', 'date', 'letter', 'program', 'gift', 'rsvp'],
    reveal: 'letters',
    decor: 'stars',
    closing: 'Yulduzlar guvoh bo‘lsin.',
  },
  {
    family: 3,
    title: 'Sukunat',
    intro: 'Sukunatda aytilgan so‘z',
    order: ['date', 'letter', 'program', 'venue', 'gift', 'rsvp'],
    reveal: 'mask',
    decor: 'leaves',
    closing: 'Sukunat ham bir til.',
  },
  {
    family: 4,
    title: 'Karta',
    intro: 'Qo‘lingizga tutgan xat',
    order: ['date', 'venue', 'letter', 'program', 'gift', 'rsvp'],
    reveal: 'curtain',
    decor: 'ribbon',
    closing: 'Xat ochildi — endi siznikidir.',
  },
  {
    family: 5,
    title: 'Plakat',
    intro: 'Qushlar olib kelgan xabar',
    order: ['venue', 'letter', 'date', 'program', 'gift', 'rsvp'],
    reveal: 'drift',
    decor: 'birds',
    closing: 'Xabar qanotida yetib keldi.',
  },
  {
    family: 6,
    title: 'Indeks',
    intro: 'Bir varaqda butun kun',
    order: ['letter', 'program', 'date', 'venue', 'gift', 'rsvp'],
    reveal: 'stack',
    decor: 'oval',
    closing: 'Har satr siz uchun yozildi.',
  },
  {
    family: 7,
    title: 'Umurtqa',
    intro: 'Ravoq ostidagi tantana',
    order: ['date', 'letter', 'venue', 'program', 'gift', 'rsvp'],
    reveal: 'arch',
    decor: 'arch',
    closing: 'Ravoq ostida uchrashamiz.',
  },
];

const BY_FAMILY = new Map(FAMILY_SCRIPTS.map((script) => [script.family, script]));

export function scriptFor(family: number): FamilyScript | null {
  return BY_FAMILY.get(family) ?? null;
}

/**
 * Reorders the enabled sections to the family's own reading order. Sections the
 * host switched off stay off; sections the script does not mention keep their
 * place at the end, so a new block is never lost. Duplicate ids are dropped so
 * the same scene can never be mounted twice.
 */
export function orderForScript<T extends { id: SectionId }>(sections: T[], script: FamilyScript): T[] {
  const rank = new Map(script.order.map((id, index) => [id, index]));
  const seen = new Set<SectionId>();
  const unique = sections.filter((section) => {
    if (seen.has(section.id)) return false;
    seen.add(section.id);
    return true;
  });
  return unique.sort((a, b) => {
    const ra = rank.get(a.id) ?? 99;
    const rb = rank.get(b.id) ?? 99;
    return ra - rb;
  });
}
