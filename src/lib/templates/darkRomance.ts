/**
 * Dark Romance — a premium wedding collection of eight dark, editorial
 * designs. Each template owns a hand-built composition (see
 * `components/invitation/darkRomance.tsx`), not a recolour of a shared layout,
 * so the collection stays distinct inside and outside the recipe engine.
 */
export type DarkRomanceKey =
  | 'burgundy'
  | 'midnight-garden'
  | 'black-tie'
  | 'dark-botanical'
  | 'velvet'
  | 'royal-emerald'
  | 'gothic'
  | 'celestial';

export const DARK_ROMANCE_COMPOSITIONS: Record<
  DarkRomanceKey,
  { id: string; name: string; label: string; note: string }
> = {
  burgundy: {
    id: 'dark-romance-burgundy',
    name: 'Burgundy Romance',
    label: 'Burgundy arch editorial',
    note: 'Arched portrait, cascading burgundy roses and a right-hand editorial column.',
  },
  'midnight-garden': {
    id: 'dark-romance-midnight-garden',
    name: 'Midnight Garden',
    label: 'Moonlit garden arch',
    note: 'A tall trellis arch of night foliage, white blossoms and a moonlit serif centre.',
  },
  'black-tie': {
    id: 'dark-romance-black-tie',
    name: 'Black Tie Wedding',
    label: 'Black tie band',
    note: 'Formal wide-tracked capitals, a monochrome photo band and a single white orchid.',
  },
  'dark-botanical': {
    id: 'dark-romance-dark-botanical',
    name: 'Dark Botanical',
    label: 'Botanical specimen plate',
    note: 'Engraved ferns and leaves around a circular portrait, set like a herbarium plate.',
  },
  velvet: {
    id: 'dark-romance-velvet-romance',
    name: 'Velvet Romance',
    label: 'Velvet swag diptych',
    note: 'Layered velvet swags with tassels, two oval portraits and ruffled peonies.',
  },
  'royal-emerald': {
    id: 'dark-romance-royal-emerald',
    name: 'Royal Emerald',
    label: 'Emerald vertical court',
    note: 'A vertical gold-lettered emerald panel beside a framed portrait, crown and laurel.',
  },
  gothic: {
    id: 'dark-romance-gothic-editorial',
    name: 'Gothic Editorial',
    label: 'Gothic magazine spread',
    note: 'A giant vertical masthead, high-contrast photo, thorn vines and a huge date numeral.',
  },
  celestial: {
    id: 'dark-romance-midnight-celestial',
    name: 'Midnight Celestial',
    label: 'Celestial moon orbit',
    note: 'A circular moon portrait inside gold orbits, constellations and a serif night sky.',
  },
};

const KEY_BY_ID = new Map<string, DarkRomanceKey>(
  (Object.keys(DARK_ROMANCE_COMPOSITIONS) as DarkRomanceKey[]).map((key) => [
    DARK_ROMANCE_COMPOSITIONS[key].id,
    key,
  ]),
);

export function darkRomanceKeyOf(templateId: string | undefined | null): DarkRomanceKey | undefined {
  return templateId ? KEY_BY_ID.get(templateId) : undefined;
}

export function isDarkRomanceId(templateId: string | undefined | null): boolean {
  return Boolean(templateId && KEY_BY_ID.has(templateId));
}
