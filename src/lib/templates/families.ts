import type { CategoryId, DesignStyleId, DisplayFontId, LayoutId, ThreeDMode } from '../types';

/**
 * The seven signature film families.
 *
 * Each phone film keeps its own identity: palette, opening motif and film are
 * fixed to the family. The variations change the composition, the typography
 * and the photography, so a family feels like one collection instead of one
 * card repeated with a new colour.
 *
 * The film itself is resolved from the template id in `lib/designs.ts`:
 * `video-wedding-<family>-<variation>` always plays the family's film.
 */
export interface FamilySeed {
  id: string;
  name: string;
  category: CategoryId;
  layout: LayoutId;
  palette: string;
  font: DisplayFontId;
  photo: 'cover' | 'portrait' | 'secondary';
  description: string;
  traits: string[];
  threeD: ThreeDMode;
  style?: DesignStyleId;
  featured?: boolean;
}

/**
 * The family number of a template id: `video-wedding-3-minimal` → 3.
 * Returns 0 for templates that are not part of a film family.
 */
export function familyOfTemplate(templateId: string | undefined | null): number {
  const match = /^video-wedding-(\d+)(?:-|$)/.exec(templateId ?? '');
  return match ? Number(match[1]) : 0;
}

export const FAMILY_SEEDS: FamilySeed[] = [
  // 1 — Swann Garden: floral, swans, ivory garden light.
  {
    id: 'video-wedding-1-garden',
    name: 'Swann Garden: Bog‘ yo‘li',
    category: 'nikoh',
    layout: 'editorial-split',
    palette: 'swanGarden',
    font: 'jost',
    photo: 'cover',
    description: "Oqqushlar bog'i filmi jurnal bo'linishida: surat chapda, matn o'ngda.",
    traits: ['Video', 'Bog‘', 'Jurnal', 'Gullar'],
    threeD: 'envelope',
    style: 'botanical',
  },
  {
    id: 'video-wedding-1-arch',
    name: 'Swann Garden: Gul ravoq',
    category: 'fotiha',
    layout: 'floral-arch',
    palette: 'swanGarden',
    font: 'cormorant',
    photo: 'secondary',
    description: "Oqqush bog'i palitrasi gul ravoq kompozitsiyasida — fotiha uchun mayin variant.",
    traits: ['Video', 'Ravoq', 'Gullar', 'Mayin'],
    threeD: 'none',
    style: 'floral',
  },

  // 2 — Starry Night: midnight sky, gold.
  {
    id: 'video-wedding-2-overlay',
    name: 'Starry Night: Yulduz pardasi',
    category: 'nikoh',
    layout: 'photo-overlay',
    palette: 'starryNight',
    font: 'jost',
    photo: 'cover',
    description: "Tungi osmon filmi to'liq surat ustida — yulduzlar va oltin yozuv.",
    traits: ['Video', 'Tungi', 'Surat', 'Oltin'],
    threeD: 'book',
    style: 'cinematic',
  },
  {
    id: 'video-wedding-2-letterpress',
    name: 'Starry Night: Oltin bosma',
    category: 'yubiley',
    layout: 'letterpress',
    palette: 'starryNight',
    font: 'cormorant',
    photo: 'secondary',
    description: "Yulduzli kecha palitrasi tipo bosma uslubida — yubiley uchun vazmin hashamat.",
    traits: ['Video', 'Tungi', 'Bospa', 'Oltin'],
    threeD: 'envelope',
    style: 'vintage',
  },

  // 3 — Ivory Botanical: watercolour leaves on ivory.
  {
    id: 'video-wedding-3-minimal',
    name: 'Ivory Botanical: Sukunat',
    category: 'nikoh',
    layout: 'minimal-type',
    palette: 'ivoryBotanical',
    font: 'inter',
    photo: 'secondary',
    description: "Botanik film eng sodda tipografik kompozitsiyada — faqat harf va barg.",
    traits: ['Video', 'Botanik', 'Minimal', 'Sokin'],
    threeD: 'none',
    style: 'minimal',
  },
  {
    id: 'video-wedding-3-timeline',
    name: 'Ivory Botanical: Kun dasturi',
    category: 'qiz-uzatish',
    layout: 'program-timeline',
    palette: 'ivoryBotanical',
    font: 'cormorant',
    photo: 'secondary',
    description: "Botanik palitra va vaqt chizig'i — qiz uzatish marosimining bosqichlari.",
    traits: ['Video', 'Botanik', 'Dastur', 'Chiziq'],
    threeD: 'none',
    style: 'botanical',
  },

  // 4 — Blush Envelope: peach, champagne, envelope.
  {
    id: 'video-wedding-4-card',
    name: 'Blush Envelope: Karta',
    category: 'fotiha',
    layout: 'card-qr',
    palette: 'blushEnvelope',
    font: 'jost',
    photo: 'secondary',
    description: "Konvert filmi qog'oz karta shaklida — burchakda QR va RSVP.",
    traits: ['Video', 'Konvert', 'Karta', 'QR'],
    threeD: 'envelope',
    style: 'romantic',
  },
  {
    id: 'video-wedding-4-collage',
    name: 'Blush Envelope: Xotiralar',
    category: 'beshik',
    layout: 'mosaic-collage',
    palette: 'blushEnvelope',
    font: 'cormorant',
    photo: 'cover',
    description: "Mayin pushti konvert filmi va uch suratli kollaj — beshik to'yi uchun.",
    traits: ['Video', 'Kollaj', 'Mayin', 'Surat'],
    threeD: 'none',
    style: 'romantic',
  },

  // 5 — Floral Birds: white birds among flowers.
  {
    id: 'video-wedding-5-grid',
    name: 'Floral Birds: Plakat',
    category: 'nikoh',
    layout: 'grid-poster',
    palette: 'floralBirds',
    font: 'jost',
    photo: 'secondary',
    description: "Qushlar filmi plakat panjarasida — katta sana va tartibli tafsilotlar.",
    traits: ['Video', 'Qushlar', 'Plakat', 'Panjara'],
    threeD: 'none',
    style: 'editorial',
  },
  {
    id: 'video-wedding-5-arch',
    name: 'Floral Birds: Gul ravoq',
    category: 'fotiha',
    layout: 'floral-arch',
    palette: 'floralBirds',
    font: 'cormorant',
    photo: 'secondary',
    description: "Qushlar va oq gullar ravoq ichida — fotiha uchun nafis ramka.",
    traits: ['Video', 'Qushlar', 'Ravoq', 'Oq'],
    threeD: 'none',
    style: 'floral',
  },

  // 6 — Pink Oval: oval frame, soft pink.
  {
    id: 'video-wedding-6-index',
    name: 'Pink Oval: Indeks',
    category: 'nikoh',
    layout: 'index-list',
    palette: 'pinkOval',
    font: 'inter',
    photo: 'cover',
    description: "Pushti oval filmi raqamlangan mazmun ro'yxati bilan — sokin va aniq.",
    traits: ['Video', 'Oval', 'Indeks', 'Aniq'],
    threeD: 'none',
    style: 'minimal',
  },
  {
    id: 'video-wedding-6-ticket',
    name: 'Pink Oval: Chipta',
    category: 'tugilgan-kun',
    layout: 'ticket-stub',
    palette: 'pinkOval',
    font: 'jost',
    photo: 'cover',
    description: "Oval film va chipta kompozitsiyasi — tug'ilgan kun uchun yengil taklifnoma.",
    traits: ['Video', 'Oval', 'Chipta', 'Bayram'],
    threeD: 'book',
    style: 'romantic',
  },

  // 7 — Ivory Arch: pure ivory, architectural arch.
  {
    id: 'video-wedding-7-spine',
    name: 'Ivory Arch: Umurtqa',
    category: 'nikoh',
    layout: 'vertical-spine',
    palette: 'ivoryArch',
    font: 'cormorant',
    photo: 'cover',
    description: "Ravoq filmi yon tomonga burilgan sarlavha bilan — me'moriy, minimal.",
    traits: ['Video', 'Ravoq', 'Vertikal', 'Minimal'],
    threeD: 'envelope',
    style: 'architectural',
  },
  {
    id: 'video-wedding-7-band',
    name: 'Ivory Arch: Polosa',
    category: 'nahor-oshi',
    layout: 'duotone-band',
    palette: 'ivoryArch',
    font: 'jost',
    photo: 'cover',
    description: "Ivory ravoq palitrasi rangli polosa bilan — nahor oshi uchun zamonaviy variant.",
    traits: ['Video', 'Ravoq', 'Polosa', 'Tong'],
    threeD: 'none',
    style: 'architectural',
  },
];
