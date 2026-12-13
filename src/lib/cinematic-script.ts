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
 * place at the end, so a new block is never lost.
 */
export function orderForScript<T extends { id: SectionId }>(sections: T[], script: FamilyScript): T[] {
  const rank = new Map(script.order.map((id, index) => [id, index]));
  return [...sections].sort((a, b) => {
    const ra = rank.get(a.id) ?? 99;
    const rb = rank.get(b.id) ?? 99;
    return ra - rb;
  });
}
