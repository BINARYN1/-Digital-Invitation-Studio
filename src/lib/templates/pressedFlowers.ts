/**
 * Pressed Flowers — Botanical Art collection. Eight original wedding
 * invitation experiences built around pressed botanical specimens:
 * wildflower memories, lavender paper, pressed rose, botanical archive,
 * meadow romance, herbarium, vintage blossom and natural garden. Each has
 * its own composition in `components/invitation/pressedFlowers.tsx`.
 */
export type PressedFlowerKey =
  | 'wildflower'
  | 'lavender'
  | 'rose'
  | 'archive'
  | 'meadow'
  | 'herbarium'
  | 'vintage'
  | 'garden';

export const PRESSED_FLOWER_COMPOSITIONS: Record<
  PressedFlowerKey,
  { id: string; name: string; label: string; note: string }
> = {
  wildflower: {
    id: 'pressed-wildflower-memories',
    name: 'Wildflower Memories',
    label: 'Wildflower diagonal botanical study',
    note: 'A pressed meadow spray rises from the top-left corner beside a calm centred serif block on warm cream paper.',
  },
  lavender: {
    id: 'pressed-lavender-paper',
    name: 'Lavender Paper',
    label: 'Lavender bundle and vertical rule',
    note: 'A tied bundle of lavender runs down the left column; the letter sits in a quiet framed column on pale lilac paper.',
  },
  rose: {
    id: 'pressed-rose',
    name: 'Pressed Rose',
    label: 'Pressed rose with arched portrait',
    note: 'One large pressed rose balances an arched portrait framed in ivory, under centred names and a fine double rule.',
  },
  archive: {
    id: 'pressed-botanical-archive',
    name: 'Botanical Archive',
    label: 'Archive specimen sheet with taped photo',
    note: 'An archival herbarium sheet: folio marks, a taped specimen photograph, a fern frond and a ruled label box.',
  },
  meadow: {
    id: 'pressed-meadow-romance',
    name: 'Meadow Romance',
    label: 'Oval portrait over a meadow border',
    note: 'An oval portrait floats between wildflower sprigs above a soft meadow of grasses and buttercups.',
  },
  herbarium: {
    id: 'pressed-herbarium',
    name: 'Herbarium',
    label: 'Scientific herbarium sheet',
    note: 'A museum herbarium sheet with a tall fern on the left, violet sprigs on the right and a boxed label block.',
  },
  vintage: {
    id: 'pressed-vintage-blossom',
    name: 'Vintage Blossom',
    label: 'Tea-stained sheet with blossom branch',
    note: 'Cherry blossom branches curl in from two corners around an arched portrait on tea-stained paper.',
  },
  garden: {
    id: 'pressed-natural-garden',
    name: 'Natural Garden',
    label: 'Botanical wreath around a portrait',
    note: 'A loose wreath of mixed leaves and garden flowers circles a round portrait, with names and details below.',
  },
};

const KEY_BY_ID = new Map<string, PressedFlowerKey>(
  (Object.keys(PRESSED_FLOWER_COMPOSITIONS) as PressedFlowerKey[]).map((key) => [
    PRESSED_FLOWER_COMPOSITIONS[key].id,
    key,
  ]),
);

export function pressedFlowerKeyOf(
  templateId: string | undefined | null,
): PressedFlowerKey | undefined {
  return templateId ? KEY_BY_ID.get(templateId) : undefined;
}

export function isPressedFlowerId(templateId: string | undefined | null): boolean {
  return Boolean(templateId && KEY_BY_ID.has(templateId));
}
