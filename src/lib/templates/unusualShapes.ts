/**
 * Unusual Shapes & Editorial — eight wedding templates that break the
 * rectangular card: die-cut scalloped invitation, modern arch window,
 * organic wave sheet, circular disc, layered paper-cut window, asymmetric
 * editorial grid, full-bleed magazine cover and folded paper brochure.
 * Each has a hand-built composition in `components/invitation/unusualShapes.tsx`.
 */
export type UnusualShapeKey =
  | 'scalloped'
  | 'arch'
  | 'wave'
  | 'circular'
  | 'window'
  | 'editorial'
  | 'cover'
  | 'folded';

export const UNUSUAL_SHAPE_COMPOSITIONS: Record<
  UnusualShapeKey,
  { id: string; name: string; label: string; note: string }
> = {
  scalloped: {
    id: 'shapes-scalloped',
    name: 'Scalloped Invitation',
    label: 'Die-cut scalloped card',
    note: 'A scalloped die-cut card on blush paper with rose rules, serif names and a round-edged photo print.',
  },
  arch: {
    id: 'shapes-modern-arch',
    name: 'Modern Arch',
    label: 'Modern arch window',
    note: 'A tall arch panel with an arched photo window, offset outline rings and a warm terracotta accent.',
  },
  wave: {
    id: 'shapes-organic-wave',
    name: 'Organic Wave',
    label: 'Organic wave sheet',
    note: 'A free-form wave sheet on sand paper, an organic blob photo and layered terracotta and olive waves.',
  },
  circular: {
    id: 'shapes-circular',
    name: 'Circular Invitation',
    label: 'Circular disc invitation',
    note: 'An ivory disc with a gold ring on deep navy, a round portrait medallion and centred details.',
  },
  window: {
    id: 'shapes-layered-window',
    name: 'Layered Window',
    label: 'Layered paper-cut window',
    note: 'Paper-cut arch layers stacked in depth around an arched photo, with a cream plinth for the details.',
  },
  editorial: {
    id: 'shapes-asymmetric-editorial',
    name: 'Asymmetric Editorial',
    label: 'Asymmetric editorial grid',
    note: 'An off-centre magazine grid: oversized serif names, a narrow message column, side caption and big date numerals.',
  },
  cover: {
    id: 'shapes-magazine-cover',
    name: 'Magazine Cover',
    label: 'Magazine cover invite',
    note: 'A full-bleed cover photo with a masthead of the names, flash panels for the date and venue, and a bottom bar with a barcode.',
  },
  folded: {
    id: 'shapes-folded-paper',
    name: 'Folded Paper',
    label: 'Folded paper brochure',
    note: 'A three-panel folded sheet with crease shadows, a dog-eared corner, a full-bleed middle photo panel and a paper seal.',
  },
};

const KEY_BY_ID = new Map<string, UnusualShapeKey>(
  (Object.keys(UNUSUAL_SHAPE_COMPOSITIONS) as UnusualShapeKey[]).map((key) => [
    UNUSUAL_SHAPE_COMPOSITIONS[key].id,
    key,
  ]),
);

export function unusualShapeKeyOf(templateId: string | undefined | null): UnusualShapeKey | undefined {
  return templateId ? KEY_BY_ID.get(templateId) : undefined;
}

export function isUnusualShapeId(templateId: string | undefined | null): boolean {
  return Boolean(templateId && KEY_BY_ID.has(templateId));
}
