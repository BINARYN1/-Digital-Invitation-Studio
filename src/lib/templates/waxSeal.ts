/**
 * Wax Seal & Handmade — Luxury Stationery collection. Eight original
 * wedding invitation experiences built around handmade paper, wax seals,
 * envelopes and ribbon: Classic Wax Seal, Handmade Ivory, Vintage Envelope,
 * Deckle Edge Paper, Burgundy Seal, Floral Wax, Ribbon Envelope and
 * Heritage Letter. Each has its own composition in
 * `components/invitation/waxSeal.tsx`.
 */
export type WaxSealKey =
  | 'classic'
  | 'handmade'
  | 'vintage'
  | 'deckle'
  | 'burgundy'
  | 'floral'
  | 'ribbon'
  | 'heritage';

export const WAX_SEAL_COMPOSITIONS: Record<
  WaxSealKey,
  { id: string; name: string; label: string; note: string }
> = {
  classic: {
    id: 'wax-classic-seal',
    name: 'Classic Wax Seal',
    label: 'Classic wax seal with ribbon tails',
    note: 'A single oxblood wax seal with ribbon tails crowns a centred ivory invitation framed in fine double rules.',
  },
  handmade: {
    id: 'wax-handmade-ivory',
    name: 'Handmade Ivory',
    label: 'Handmade ivory sheet with taped portrait',
    note: 'A deckled cotton-rag sheet: taped portrait and wax seal on the left, left-aligned letter and stacked details on the right.',
  },
  vintage: {
    id: 'wax-vintage-envelope',
    name: 'Vintage Envelope',
    label: 'Vintage envelope with rising letter',
    note: 'A letter card rises from an open parchment envelope pocket closed with a wax seal and postmark-free address line.',
  },
  deckle: {
    id: 'wax-deckle-edge',
    name: 'Deckle Edge Paper',
    label: 'Layered deckle-edge sheets',
    note: 'Two hand-torn deckle sheets sit one over the other; centred serif type and a wax seal with ribbon tails finish the page.',
  },
  burgundy: {
    id: 'wax-burgundy-seal',
    name: 'Burgundy Seal',
    label: 'Burgundy field with ivory panel and seal',
    note: 'Deep burgundy paper with gold rules, an ivory inset panel and a large burgundy wax seal bridging the panel edge.',
  },
  floral: {
    id: 'wax-floral-seal',
    name: 'Floral Wax',
    label: 'Floral spray around a wax seal',
    note: 'Hand-drawn blossom sprays flank a rose wax seal above the names, an arched portrait and fine floral rules.',
  },
  ribbon: {
    id: 'wax-ribbon-envelope',
    name: 'Ribbon Envelope',
    label: 'Envelope tied with satin ribbon and wax seal',
    note: 'A stacked letter card rises from an envelope pocket wrapped in sage satin ribbon, tied in a bow under a wax seal.',
  },
  heritage: {
    id: 'wax-heritage-letter',
    name: 'Heritage Letter',
    label: 'Heritage letter with stamp and postmark',
    note: 'An aged letter sheet with ruled lines, a postage stamp portrait, round postmark and wax seal beside the signature.',
  },
};

const KEY_BY_ID = new Map<string, WaxSealKey>(
  (Object.keys(WAX_SEAL_COMPOSITIONS) as WaxSealKey[]).map((key) => [
    WAX_SEAL_COMPOSITIONS[key].id,
    key,
  ]),
);

export function waxSealKeyOf(templateId: string | undefined | null): WaxSealKey | undefined {
  return templateId ? KEY_BY_ID.get(templateId) : undefined;
}

export function isWaxSealId(templateId: string | undefined | null): boolean {
  return Boolean(templateId && KEY_BY_ID.has(templateId));
}
