/**
 * Hand-painted Artistic — eight illustration-led wedding templates.
 * Each template has its own hand-built painted composition (see
 * `components/invitation/handPainted.tsx`): watercolour washes, ink and wash
 * venue drawing, botanical plate, hand-drawn story, Mediterranean tile and
 * lemon branches, pencil floral sketch, oil-painted still life and an
 * architectural façade study.
 */
export type HandPaintedKey =
  | 'watercolor-garden'
  | 'illustrated-venue'
  | 'botanical-art'
  | 'couple-story'
  | 'mediterranean'
  | 'floral-sketch'
  | 'vintage-painting'
  | 'architectural';

export const HAND_PAINTED_COMPOSITIONS: Record<
  HandPaintedKey,
  { id: string; name: string; label: string; note: string }
> = {
  'watercolor-garden': {
    id: 'hand-painted-watercolor-garden',
    name: 'Watercolor Garden',
    label: 'Loose watercolour garden',
    note: 'Soft watercolour washes with painted blooms, deckled photo and a garden ribbon of leaves.',
  },
  'illustrated-venue': {
    id: 'hand-painted-illustrated-venue',
    name: 'Illustrated Wedding Venue',
    label: 'Ink & wash venue postcard',
    note: 'A hand-painted villa and garden marquee above a postcard photo and lettered details.',
  },
  'botanical-art': {
    id: 'hand-painted-botanical-art',
    name: 'Botanical Art',
    label: 'Botanical plate study',
    note: 'A labelled herbarium plate: painted stem and blossom study around an oval portrait.',
  },
  'couple-story': {
    id: 'hand-painted-couple-story',
    name: 'Hand-drawn Couple Story',
    label: 'Hand-drawn story scrapbook',
    note: 'Line-art couple, taped snapshots and handwritten captions on a sketchbook page.',
  },
  mediterranean: {
    id: 'hand-painted-mediterranean',
    name: 'Mediterranean Wedding',
    label: 'Mediterranean tile & lemon',
    note: 'Blue tile border, whitewashed arch, lemon and olive branches with a sunny palette.',
  },
  'floral-sketch': {
    id: 'hand-painted-floral-sketch',
    name: 'Floral Sketch',
    label: 'Pencil floral sketch',
    note: 'Graphite line-drawn blossoms wrapping the names, with pale washes and a sketch photo frame.',
  },
  'vintage-painting': {
    id: 'hand-painted-vintage-painting',
    name: 'Vintage Painting',
    label: 'Antique oil painting frame',
    note: 'Museum-framed painted landscape and still life, aged canvas paper and classical capitals.',
  },
  architectural: {
    id: 'hand-painted-architectural',
    name: 'Architectural Illustration',
    label: 'Architectural ink & wash study',
    note: 'Annotated façade drawing with blue washes, drafting grid and an asymmetric photo block.',
  },
};

const KEY_BY_ID = new Map<string, HandPaintedKey>(
  (Object.keys(HAND_PAINTED_COMPOSITIONS) as HandPaintedKey[]).map((key) => [
    HAND_PAINTED_COMPOSITIONS[key].id,
    key,
  ]),
);

export function handPaintedKeyOf(templateId: string | undefined | null): HandPaintedKey | undefined {
  return templateId ? KEY_BY_ID.get(templateId) : undefined;
}

export function isHandPaintedId(templateId: string | undefined | null): boolean {
  return Boolean(templateId && KEY_BY_ID.has(templateId));
}
