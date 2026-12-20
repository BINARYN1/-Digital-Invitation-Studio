/**
 * Luxury Packaging — Multi-layer invitation experiences. Eight original
 * wedding stationery sets built from stacked paper, vellum, ribbon, folders
 * and cards: Layered Vellum, Ribbon Package, Multi-card Suite, Floral
 * Envelope, Transparent Overlay, Luxury Folder, Folded Invitation and Royal
 * Stationery Set. Each has its own composition in
 * `components/invitation/luxuryPackaging.tsx`.
 */
export type PackagingKey =
  | 'vellum'
  | 'ribbon'
  | 'suite'
  | 'floral'
  | 'overlay'
  | 'folder'
  | 'folded'
  | 'royal';

export const PACKAGING_COMPOSITIONS: Record<
  PackagingKey,
  { id: string; name: string; label: string; note: string }
> = {
  vellum: {
    id: 'pack-layered-vellum',
    name: 'Layered Vellum',
    label: 'Vellum sheet over portrait and card',
    note: 'A frosted vellum sheet rests over a mounted portrait and ivory card, with the letter and monogram medallion printed on the vellum.',
  },
  ribbon: {
    id: 'pack-ribbon-package',
    name: 'Ribbon Package',
    label: 'Wrapped card package with satin bow',
    note: 'A layered ivory card package is wrapped in crossed satin ribbon, tied with a bow and closed with a monogram medallion.',
  },
  suite: {
    id: 'pack-multi-card-suite',
    name: 'Multi-card Suite',
    label: 'Three fanned cards with roundel',
    note: 'A main invitation card sits over two rotated detail cards, with an embossed monogram roundel overlapping the top edge.',
  },
  floral: {
    id: 'pack-floral-envelope',
    name: 'Floral Envelope',
    label: 'Floral-lined envelope with garden roses',
    note: 'An open envelope lined with a floral print holds a rising letter card; hand-drawn rose clusters wrap two corners.',
  },
  overlay: {
    id: 'pack-transparent-overlay',
    name: 'Transparent Overlay',
    label: 'Frosted glass panel over full portrait',
    note: 'A full-bleed portrait sits under a frosted translucent glass panel with an offset second pane and floating date chip.',
  },
  folder: {
    id: 'pack-luxury-folder',
    name: 'Luxury Folder',
    label: 'Rigid folder with mounted card and pocket',
    note: 'A rigid sage folder holds an ivory mounted invitation card; a V-cut pocket carries the embossed monogram and closing line.',
  },
  folded: {
    id: 'pack-folded-invitation',
    name: 'Folded Invitation',
    label: 'Bi-fold card with portrait on the top panel',
    note: 'A bi-fold card opens across a visible crease: portrait and names sit above the fold, message and details below.',
  },
  royal: {
    id: 'pack-royal-stationery',
    name: 'Royal Stationery Set',
    label: 'Navy and gold stationery flat-lay',
    note: 'A complete flat-lay set: main ivory card, gold-bordered programme card, sealed envelope, photo card and gift tag on navy.',
  },
};

const KEY_BY_ID = new Map<string, PackagingKey>(
  (Object.keys(PACKAGING_COMPOSITIONS) as PackagingKey[]).map((key) => [
    PACKAGING_COMPOSITIONS[key].id,
    key,
  ]),
);

export function packagingKeyOf(templateId: string | undefined | null): PackagingKey | undefined {
  return templateId ? KEY_BY_ID.get(templateId) : undefined;
}

export function isPackagingId(templateId: string | undefined | null): boolean {
  return Boolean(templateId && KEY_BY_ID.has(templateId));
}
