/**
 * Royal Palace — Ultra Luxury. Eight royal wedding invitation experiences,
 * each with its own composition in `components/invitation/royal.tsx`:
 * ivory palace proclamation with laurel wreath, burgundy hall triptych,
 * emerald garden pergola, golden heritage certificate, Versailles boiserie
 * panels, royal blue ceremony card, imperial floral garland and palace
 * architecture elevation. Ornament is drawn in SVG; paper uses an embossed
 * noise grain instead of gradient fills.
 */
export type RoyalKey =
  | 'ivory'
  | 'burgundy'
  | 'emerald'
  | 'golden'
  | 'versailles'
  | 'blue'
  | 'imperial'
  | 'architecture';

export const ROYAL_COMPOSITIONS: Record<
  RoyalKey,
  { id: string; name: string; label: string; note: string }
> = {
  ivory: {
    id: 'royal-ivory-palace',
    name: 'Royal Ivory Palace',
    label: 'Ivory palace proclamation',
    note: 'A palace proclamation on ivory embossed paper: crown, laurel wreath oval portrait and acanthus frame.',
  },
  burgundy: {
    id: 'royal-burgundy-hall',
    name: 'Burgundy Royal Hall',
    label: 'Burgundy hall triptych',
    note: 'An editorial header over a three-column hall triptych: arched portrait between gold rules, date and place columns.',
  },
  emerald: {
    id: 'royal-emerald-garden',
    name: 'Emerald Royal Garden',
    label: 'Emerald garden pergola',
    note: 'A gold pergola with climbing vines, a leafy garland and an arched portrait on deep emerald.',
  },
  golden: {
    id: 'royal-golden-heritage',
    name: 'Golden Heritage',
    label: 'Golden heritage certificate',
    note: 'A royal certificate on aged gold paper: guilloche bands, ribbon banner, framed portrait and wax seal.',
  },
  versailles: {
    id: 'royal-versailles-romance',
    name: 'Versailles Romance',
    label: 'Versailles boiserie panels',
    note: 'Two embossed boiserie panels: oval portrait with a ribbon bow on the left, letter and details on the right.',
  },
  blue: {
    id: 'royal-blue-ceremony',
    name: 'Royal Blue Ceremony',
    label: 'Royal blue ceremony card',
    note: 'Names in gold on royal blue above an ivory card with acanthus corners, framed portrait and programme row.',
  },
  imperial: {
    id: 'royal-imperial-floral',
    name: 'Imperial Floral',
    label: 'Imperial floral garland',
    note: 'Peony garlands sweep the top and bottom around an asymmetric layout: letter left, arched portrait right.',
  },
  architecture: {
    id: 'royal-palace-architecture',
    name: 'Palace Architecture',
    label: 'Palace elevation plate',
    note: 'A classical palace elevation drawn as an architectural plate, with the portrait set inside the central arch.',
  },
};

const KEY_BY_ID = new Map<string, RoyalKey>(
  (Object.keys(ROYAL_COMPOSITIONS) as RoyalKey[]).map((key) => [
    ROYAL_COMPOSITIONS[key].id,
    key,
  ]),
);

export function royalKeyOf(templateId: string | undefined | null): RoyalKey | undefined {
  return templateId ? KEY_BY_ID.get(templateId) : undefined;
}

export function isRoyalId(templateId: string | undefined | null): boolean {
  return Boolean(templateId && KEY_BY_ID.has(templateId));
}
