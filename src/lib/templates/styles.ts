import type { DesignStyleId, Template } from '../types';

/**
 * Design movements of the library.
 *
 * Every template belongs to one movement. The movement is data, not a colour:
 * it drives the catalogue filter, the label on the card and the copy on the
 * detail page, and it is the honest way to say what a template looks like.
 */
export interface DesignStyleMeta {
  id: DesignStyleId;
  label: string;
  description: string;
}

export const DESIGN_STYLES: DesignStyleMeta[] = [
  {
    id: 'botanical',
    label: 'Botanical',
    description: "Suv bo'yoqli gullar, barglar va tabiiy yashil ohanglar.",
  },
  {
    id: 'vintage',
    label: 'Vintage',
    description: "Eski bosma qog'oz, tipo uslubi va xotira kayfiyati.",
  },
  {
    id: 'editorial',
    label: 'Editorial',
    description: "Jurnal sahifasi kabi assimetrik kompozitsiya va katta bo'shliq.",
  },
  {
    id: 'cinematic',
    label: 'Cinematic',
    description: "Kino kadr kabi surat, qorong'i fon va kuchli yorug'lik.",
  },
  {
    id: 'minimal',
    label: 'Minimal luxury',
    description: "Kam element, ko'p bo'shliq, faqat harf va ingichka chiziq.",
  },
  {
    id: 'floral',
    label: 'Floral',
    description: "Gul naqshlari, ravoq va mayin ranglar.",
  },
  {
    id: 'classical',
    label: 'Classical',
    description: "Ikki ramka, monogramma va markazlashgan serif tipografiya.",
  },
  {
    id: 'architectural',
    label: 'Architectural',
    description: "Ravoq, ustun va panjara — me'moriy shakllar asosida.",
  },
  {
    id: 'romantic',
    label: 'Romantic',
    description: "Yumshoq pushti, lenta va samimiy tafsilotlar.",
  },
  {
    id: 'cultural',
    label: 'Modern cultural',
    description: "O'zbek an'analari zamonaviy tipografika bilan.",
  },
  {
    id: 'dark-romance',
    label: 'Dark Romance',
    description: "Chuqur bordo, qora, to'q ko'k va zumrad — serif tipografiya, botanika va kinematik nafas.",
  },
  {
    id: 'hand-painted',
    label: 'Hand-painted',
    description: "Qo'lda chizilgan akvarel, botanika va siyoh illyustratsiyalari, qog'oz teksturasi.",
  },
  {
    id: 'shapes-editorial',
    label: 'Shapes & editorial',
    description: "Die-cut shakllar, qatlamli oynalar va jurnal uslubidagi assimetrik kompozitsiyalar.",
  },
  {
    id: 'uzbek-heritage',
    label: 'Uzbek heritage',
    description: "Suzani, islimi, girih va Registon koshinlari — o‘zbek merosi zamonaviy tipografiya bilan.",
  },
  {
    id: 'royal-palace',
    label: 'Royal Palace',
    description: "Qirollik saroy uslubi: oltin hoshiyalar, gulchambarlar, relef qog‘oz va klassik serif tipografiya.",
  },
  {
    id: 'storytelling',
    label: 'Immersive Story',
    description: "To'liq ekranli hikoya: suratlar, scroll-ochilishlar, katta editorial tipografiya va interaktiv tafsilotlar.",
  },
  {
    id: 'typography-first',
    label: 'Typography First',
    description: "Tipografiya asosiy vizual element: katta ismlar, nozik harf oraliqlari va kuchli bo'shliq.",
  },
  {
    id: 'four-seasons',
    label: 'Four Seasons',
    description: "To'rt fasl ilhomi: bahor, yoz, kuz va qish uchun mavsumiy kompozitsiyalar.",
  },
  {
    id: 'pressed-flowers',
    label: 'Pressed Flowers',
    description: "Bosilgan gullar va botanika san'ati: quritilgan o'simliklar, tabiiy qog'oz va nozik serif tipografiya.",
  },
  {
    id: 'wax-stationery',
    label: 'Wax & Stationery',
    description: "Qo'l yozma stansiya: mum muhrlar, tabiiy qog'oz, konvertlar va atlas lentalar.",
  },
  {
    id: 'luxury-packaging',
    label: 'Luxury Packaging',
    description: "Hashamatli qadoq: ko'p qatlamli stansiya to'plamlari — vellum, lenta, gulli konvert, shisha panel va papka.",
  },
];

const STYLE_BY_ID = new Map(DESIGN_STYLES.map((style) => [style.id, style]));
export const STYLE_LIST = DESIGN_STYLES;

export function styleMeta(style?: DesignStyleId): DesignStyleMeta {
  return (style ? STYLE_BY_ID.get(style) : undefined) ?? DESIGN_STYLES[2];
}

/** Palette → movement: the palette is already a deliberate art direction. */
const STYLE_BY_PALETTE: Record<string, DesignStyleId> = {
  ivory: 'classical',
  sage: 'botanical',
  blush: 'romantic',
  midnight: 'cinematic',
  terracotta: 'editorial',
  forest: 'cinematic',
  stone: 'minimal',
  plum: 'cinematic',
  indigo: 'editorial',
  clay: 'vintage',
  sand: 'classical',
  slate: 'minimal',
  swanGarden: 'floral',
  starryNight: 'cinematic',
  ivoryBotanical: 'botanical',
  blushEnvelope: 'romantic',
  floralBirds: 'floral',
  pinkOval: 'romantic',
  ivoryArch: 'architectural',
  burgundyRomance: 'dark-romance',
  midnightGarden: 'dark-romance',
  blackTie: 'dark-romance',
  darkBotanical: 'dark-romance',
  velvetRomance: 'dark-romance',
  royalEmerald: 'dark-romance',
  gothicEditorial: 'dark-romance',
  midnightCelestial: 'dark-romance',
  watercolorGarden: 'hand-painted',
  illustratedVenue: 'hand-painted',
  botanicalArt: 'hand-painted',
  coupleStory: 'hand-painted',
  mediterraneanTile: 'hand-painted',
  floralSketch: 'hand-painted',
  vintagePainting: 'hand-painted',
  architecturalWash: 'hand-painted',
  scallopRose: 'shapes-editorial',
  modernArchSage: 'shapes-editorial',
  waveTerracotta: 'shapes-editorial',
  circleNavy: 'shapes-editorial',
  windowPlum: 'shapes-editorial',
  editorialInkPaper: 'shapes-editorial',
  coverIvory: 'shapes-editorial',
  foldedRust: 'shapes-editorial',
  suzaniRuby: 'uzbek-heritage',
  bukharaRoyal: 'uzbek-heritage',
  samarkandTile: 'uzbek-heritage',
  orientalFloral: 'uzbek-heritage',
  embroideryCotton: 'uzbek-heritage',
  minimalGirih: 'uzbek-heritage',
  heritageLeather: 'uzbek-heritage',
  silkRoadSand: 'uzbek-heritage',
  ivoryPalace: 'royal-palace',
  burgundyHall: 'royal-palace',
  emeraldGarden: 'royal-palace',
  goldenHeritage: 'royal-palace',
  versaillesRomance: 'royal-palace',
  royalBlueCeremony: 'royal-palace',
  imperialPlum: 'royal-palace',
  palaceStone: 'royal-palace',
  pressWildflower: 'pressed-flowers',
  pressLavender: 'pressed-flowers',
  pressRose: 'pressed-flowers',
  pressArchive: 'pressed-flowers',
  pressMeadow: 'pressed-flowers',
  pressHerbarium: 'pressed-flowers',
  pressVintage: 'pressed-flowers',
  pressGarden: 'pressed-flowers',
  waxIvory: 'wax-stationery',
  waxHandmade: 'wax-stationery',
  waxVintage: 'wax-stationery',
  waxDeckle: 'wax-stationery',
  waxBurgundy: 'wax-stationery',
  waxFloral: 'wax-stationery',
  waxRibbon: 'wax-stationery',
  waxHeritage: 'wax-stationery',
  packVellum: 'luxury-packaging',
  packRibbon: 'luxury-packaging',
  packSuite: 'luxury-packaging',
  packFloralEnv: 'luxury-packaging',
  packOverlay: 'luxury-packaging',
  packFolder: 'luxury-packaging',
  packFolded: 'luxury-packaging',
  packRoyal: 'luxury-packaging',
};

/** Layout → movement, used when a seed names no style of its own. */
const STYLE_BY_LAYOUT: Partial<Record<string, DesignStyleId>> = {
  'classic-frame': 'classical',
  'editorial-split': 'editorial',
  'photo-overlay': 'cinematic',
  'minimal-type': 'minimal',
  'floral-arch': 'floral',
  'program-timeline': 'editorial',
  'duotone-band': 'editorial',
  letterpress: 'vintage',
  'night-gold': 'cinematic',
  'grid-poster': 'editorial',
  'card-qr': 'minimal',
  ribbon: 'romantic',
  'mosaic-collage': 'editorial',
  'vertical-spine': 'minimal',
  'ticket-stub': 'editorial',
  'index-list': 'minimal',
};

export function styleOf(template: Template): DesignStyleMeta {
  const explicit = template.style ? STYLE_BY_ID.get(template.style) : undefined;
  if (explicit) return explicit;
  const byPalette = STYLE_BY_PALETTE[template.palette.id];
  if (byPalette) return styleMeta(byPalette);
  return styleMeta(STYLE_BY_LAYOUT[template.layout] ?? 'editorial');
}

export function styleLabel(template: Template): string {
  return styleOf(template).label;
}
