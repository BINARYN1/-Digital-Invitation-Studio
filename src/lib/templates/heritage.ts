/**
 * Uzbek Heritage — Modern Luxury. Eight original wedding templates built from
 * Uzbek and Central Asian ornament: suzani rosette medallions, Bukhara gold
 * islimi scrollwork, Samarkand portal tilework, oriental gul and pomegranate
 * branches, cross-stitch embroidery borders, minimal girih star lines, an open
 * heirloom book and silk-road ribbons. Each has its own composition in
 * `components/invitation/heritage.tsx`.
 */
export type HeritageKey =
  | 'suzani'
  | 'bukhara'
  | 'samarkand'
  | 'floral'
  | 'embroidery'
  | 'minimal'
  | 'book'
  | 'silkroad';

export const HERITAGE_COMPOSITIONS: Record<
  HeritageKey,
  { id: string; name: string; label: string; note: string }
> = {
  suzani: {
    id: 'heritage-modern-suzani',
    name: 'Modern Suzani',
    label: 'Suzani medallion rosette',
    note: 'A circular suzani rosette frames the portrait, between two embroidered vine bands on warm cream.',
  },
  bukhara: {
    id: 'heritage-royal-bukhara',
    name: 'Royal Bukhara',
    label: 'Bukhara gold islimi frame',
    note: 'Deep navy silk with gold islimi scroll borders, an arched portrait frame and classical serif names.',
  },
  samarkand: {
    id: 'heritage-samarkand-architecture',
    name: 'Samarkand Architecture',
    label: 'Samarkand portal and tilework',
    note: 'A pointed peshtoq portal with lapis and turquoise tilework holds the portrait, above editorial type.',
  },
  floral: {
    id: 'heritage-oriental-floral',
    name: 'Oriental Floral',
    label: 'Oriental gul and pomegranate garden',
    note: 'A hand-drawn gul crest and pomegranate branches wrap an oval portrait in soft blush and rose.',
  },
  embroidery: {
    id: 'heritage-traditional-embroidery',
    name: 'Traditional Embroidery',
    label: 'Cross-stitch embroidery panel',
    note: 'A cotton panel with red and black cross-stitch diamond borders and a stitched photo frame.',
  },
  minimal: {
    id: 'heritage-minimal-ornament',
    name: 'Minimal National Ornament',
    label: 'Minimal girih line composition',
    note: 'A thin girih star band and a single large eight-point star frame wide editorial spacing on ivory.',
  },
  book: {
    id: 'heritage-wedding-book',
    name: 'Heritage Wedding Book',
    label: 'Open heritage wedding book',
    note: 'An open leather-bound book with gold page ornaments, a bookmark ribbon, portrait left and letter right.',
  },
  silkroad: {
    id: 'heritage-contemporary-silk-road',
    name: 'Contemporary Silk Road',
    label: 'Silk Road ribbons and arch',
    note: 'Flowing lapis, terracotta and gold silk ribbons with a pointed arch portrait and modern sans labels.',
  },
};

const KEY_BY_ID = new Map<string, HeritageKey>(
  (Object.keys(HERITAGE_COMPOSITIONS) as HeritageKey[]).map((key) => [
    HERITAGE_COMPOSITIONS[key].id,
    key,
  ]),
);

export function heritageKeyOf(templateId: string | undefined | null): HeritageKey | undefined {
  return templateId ? KEY_BY_ID.get(templateId) : undefined;
}

export function isHeritageId(templateId: string | undefined | null): boolean {
  return Boolean(templateId && KEY_BY_ID.has(templateId));
}
