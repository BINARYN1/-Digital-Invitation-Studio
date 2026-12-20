import type { Template } from '../types';
import { LAYOUTS } from './catalog';

/**
 * The palette id is the honest source of a template's art direction: every
 * palette is a deliberate composition (paper, ink, accent, contrast), not a
 * recolour of one design. The labels below are how the catalogue talks about
 * them without exposing internal ids.
 */
const ART_DIRECTIONS: Record<string, string> = {
  ivory: 'Elegant ivory',
  sage: 'Soft pastel',
  blush: 'Floral romantic',
  midnight: 'Luxury black & gold',
  terracotta: 'Modern editorial',
  forest: 'Emerald luxury',
  stone: 'Minimal cream',
  plum: 'Contemporary dark',
  indigo: 'Modern editorial',
  clay: 'Warm minimal',
  sand: 'Minimal cream',
  slate: 'Contemporary dark',
  swanGarden: 'Floral ivory',
  starryNight: 'Midnight gold',
  ivoryBotanical: 'Botanical ivory',
  blushEnvelope: 'Blush romantic',
  floralBirds: 'Floral birds',
  pinkOval: 'Soft pink',
  ivoryArch: 'Ivory architectural',
  burgundyRomance: 'Burgundy romance',
  midnightGarden: 'Midnight garden',
  blackTie: 'Black tie',
  darkBotanical: 'Dark botanical',
  velvetRomance: 'Velvet romance',
  royalEmerald: 'Royal emerald',
  gothicEditorial: 'Gothic editorial',
  midnightCelestial: 'Midnight celestial',
  watercolorGarden: 'Watercolour garden',
  illustratedVenue: 'Illustrated venue',
  botanicalArt: 'Botanical art',
  coupleStory: 'Hand-drawn story',
  mediterraneanTile: 'Mediterranean',
  floralSketch: 'Floral sketch',
  vintagePainting: 'Vintage painting',
  architecturalWash: 'Architectural illustration',
  scallopRose: 'Scalloped die-cut',
  modernArchSage: 'Modern arch',
  waveTerracotta: 'Organic wave',
  circleNavy: 'Circular disc',
  windowPlum: 'Layered window',
  editorialInkPaper: 'Asymmetric editorial',
  coverIvory: 'Magazine cover',
  foldedRust: 'Folded paper',
  suzaniRuby: 'Modern suzani',
  bukharaRoyal: 'Royal Bukhara gold',
  samarkandTile: 'Samarkand tilework',
  orientalFloral: 'Oriental gul garden',
  embroideryCotton: 'Cross-stitch embroidery',
  minimalGirih: 'Minimal girih',
  heritageLeather: 'Heirloom wedding book',
  silkRoadSand: 'Contemporary Silk Road',
  ivoryPalace: 'Royal ivory palace',
  burgundyHall: 'Burgundy royal hall',
  emeraldGarden: 'Emerald royal garden',
  goldenHeritage: 'Golden heritage',
  versaillesRomance: 'Versailles romance',
  royalBlueCeremony: 'Royal blue ceremony',
  imperialPlum: 'Imperial floral',
  palaceStone: 'Palace architecture',
  pressWildflower: 'Wildflower memories',
  pressLavender: 'Lavender paper',
  pressRose: 'Pressed rose',
  pressArchive: 'Botanical archive',
  pressMeadow: 'Meadow romance',
  pressHerbarium: 'Herbarium sheet',
  pressVintage: 'Vintage blossom',
  pressGarden: 'Natural garden',
  waxIvory: 'Classic wax seal',
  waxHandmade: 'Handmade ivory',
  waxVintage: 'Vintage envelope',
  waxDeckle: 'Deckle edge paper',
  waxBurgundy: 'Burgundy seal',
  waxFloral: 'Floral wax',
  waxRibbon: 'Ribbon envelope',
  waxHeritage: 'Heritage letter',
  packVellum: 'Vellum layers',
  packRibbon: 'Ribbon package',
  packSuite: 'Card suite',
  packFloralEnv: 'Floral envelope',
  packOverlay: 'Glass overlay',
  packFolder: 'Luxury folder',
  packFolded: 'Folded card',
  packRoyal: 'Royal stationery',
};

export function artDirection(template: Template): string {
  return ART_DIRECTIONS[template.palette.id] ?? (template.palette.dark ? 'Contemporary dark' : 'Elegant ivory');
}

export function compositionName(template: Template): string {
  return LAYOUTS.find((layout) => layout.id === template.layout)?.name ?? template.layout;
}

/** One line for cards: "Elegant ivory · Klassik ramka". */
export function styleLine(template: Template): string {
  return `${artDirection(template)} · ${compositionName(template)}`;
}

export const ART_DIRECTION_GROUPS = [
  { label: 'Barchasi', value: 'all' },
  { label: 'Luxury black & gold', value: 'Luxury black & gold' },
  { label: 'Elegant ivory', value: 'Elegant ivory' },
  { label: 'Minimal cream', value: 'Minimal cream' },
  { label: 'Floral romantic', value: 'Floral romantic' },
  { label: 'Modern editorial', value: 'Modern editorial' },
  { label: 'Emerald luxury', value: 'Emerald luxury' },
  { label: 'Islamic elegant', value: 'Islamic elegant' },
  { label: 'Contemporary dark', value: 'Contemporary dark' },
  { label: 'Soft pastel', value: 'Soft pastel' },
  { label: 'Warm minimal', value: 'Warm minimal' },
];
