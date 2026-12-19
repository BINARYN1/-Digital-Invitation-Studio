import type { LayoutId, OpeningKind } from '../types';
import { TEMPLATES } from './catalog';

/**
 * Template visual identity.
 *
 * A template is not only a layout id. Two templates that share a base
 * composition still must read as different designs, so every registered
 * template owns an explicit recipe across independent visual axes:
 *
 *   1. layout    — which layout component renders the page
 *   2. variant   — a structural variant inside that component
 *   3. typography— how the names and headings are set
 *   4. photo     — how photography is placed and framed
 *   5. ornament  — the ornamental pattern family and where it sits
 *   6. opening   — the opening animation the guest sees
 *   7. order     — the reading order of the public page sections
 *   8. pattern   — the background ornament layer
 *
 * The recipe is derived from the catalogue order, not persisted, so existing
 * invitations pick up the identity of their template automatically.
 */

export type CompositionVariant = 'a' | 'b' | 'c' | 'd' | 'e' | 'f';
export type OrnamentFamily =
  | 'flourish'
  | 'botanical'
  | 'geometric'
  | 'artdeco'
  | 'arch'
  | 'floral'
  | 'celestial'
  | 'interlace';
export type OrnamentPlacement = 'top' | 'bottom' | 'corners' | 'side' | 'frame' | 'watermark';
export type PhotoPlacement = 'auto' | 'circle' | 'inset' | 'full' | 'none';
export type TypeTreatment = 'classic' | 'inline' | 'italic' | 'caps' | 'oversized' | 'editorial';

export interface TemplateRecipe {
  templateId: string;
  layout: LayoutId;
  /** Name of the layout component this template resolves to. */
  component: string;
  variant: CompositionVariant;
  typography: TypeTreatment;
  photoPlacement: PhotoPlacement;
  ornament: OrnamentFamily;
  ornamentPlacement: OrnamentPlacement;
  opening: OpeningKind;
  /** Number of slots the page's movable sections are rotated by. */
  orderShift: number;
  /** Background ornament layer index. */
  pattern: number;
  /** Full visual signature; must be unique for every registered template. */
  signature: string;
  /** Structural signature (no palette or font); must also be unique. */
  structuralSignature: string;
}

/** Layout → component name. Mirrors LAYOUT_COMPONENTS in the canvas. */
export const LAYOUT_COMPONENT_NAMES: Record<LayoutId, string> = {
  'classic-frame': 'ClassicFrameLayout',
  'editorial-split': 'EditorialSplitLayout',
  'photo-overlay': 'PhotoOverlayLayout',
  'minimal-type': 'MinimalTypeLayout',
  'floral-arch': 'FloralArchLayout',
  'program-timeline': 'ProgramTimelineLayout',
  'duotone-band': 'DuotoneBandLayout',
  letterpress: 'LetterpressLayout',
  'night-gold': 'NightGoldLayout',
  'grid-poster': 'GridPosterLayout',
  'card-qr': 'CardQrLayout',
  ribbon: 'RibbonLayout',
  'mosaic-collage': 'MosaicCollageLayout',
  'vertical-spine': 'VerticalSpineLayout',
  'ticket-stub': 'TicketStubLayout',
  'index-list': 'IndexListLayout',
};

/** Layouts whose base composition already renders a photo. */
export const LAYOUTS_WITH_PHOTO: ReadonlySet<LayoutId> = new Set<LayoutId>([
  'editorial-split',
  'photo-overlay',
  'floral-arch',
  'grid-poster',
  'mosaic-collage',
  'ribbon',
]);

const VARIANTS: CompositionVariant[] = ['a', 'b', 'c', 'd', 'e', 'f'];
const TYPOGRAPHY: TypeTreatment[] = ['classic', 'inline', 'italic', 'caps', 'oversized', 'editorial'];
const PHOTO_PLACEMENTS: PhotoPlacement[] = ['auto', 'circle', 'inset', 'full', 'none'];
const ORNAMENTS: OrnamentFamily[] = [
  'flourish',
  'botanical',
  'geometric',
  'artdeco',
  'arch',
  'floral',
  'celestial',
  'interlace',
];
const PLACEMENTS: OrnamentPlacement[] = ['top', 'bottom', 'corners', 'side', 'frame', 'watermark'];
const OPENINGS_2D: OpeningKind[] = ['curtain', 'floral', 'garden', 'plain'];

function stableHash(value: string): number {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function buildRecipe(
  templateId: string,
  layout: LayoutId,
  threeD: 'book' | 'envelope' | 'none',
  indexInLayout: number,
  layoutRank: number,
): TemplateRecipe {
  const variant = VARIANTS[indexInLayout % VARIANTS.length];
  // A 6-cycle and a 5-cycle give 30 unique pairs per layout; every layout has
  // fewer templates than that, so variant + photo placement never repeats.
  const photoPlacement = PHOTO_PLACEMENTS[indexInLayout % PHOTO_PLACEMENTS.length];
  const typography = TYPOGRAPHY[(indexInLayout + layoutRank) % TYPOGRAPHY.length];
  const ornament = ORNAMENTS[(indexInLayout + layoutRank * 2) % ORNAMENTS.length];
  const ornamentPlacement = PLACEMENTS[(indexInLayout * 2 + layoutRank) % PLACEMENTS.length];
  const pattern = (indexInLayout + layoutRank) % 6;
  const orderShift = (indexInLayout + layoutRank) % 4;
  const opening: OpeningKind =
    threeD === 'book'
      ? 'book'
      : threeD === 'envelope'
        ? 'envelope'
        : OPENINGS_2D[(indexInLayout + layoutRank) % OPENINGS_2D.length];
  const structuralSignature = [
    layout,
    variant,
    typography,
    photoPlacement,
    ornament,
    ornamentPlacement,
    opening,
    `o${orderShift}`,
    `p${pattern}`,
  ].join('|');
  return {
    templateId,
    layout,
    component: LAYOUT_COMPONENT_NAMES[layout] ?? 'ClassicFrameLayout',
    variant,
    typography,
    photoPlacement,
    ornament,
    ornamentPlacement,
    opening,
    orderShift,
    pattern,
    signature: `${structuralSignature}`,
    structuralSignature,
  };
}

const layoutRank = new Map<LayoutId, number>();
for (const layout of Object.keys(LAYOUT_COMPONENT_NAMES) as LayoutId[]) {
  layoutRank.set(layout, layoutRank.size);
}

const RECIPES = new Map<string, TemplateRecipe>();
const layoutCounters = new Map<LayoutId, number>();
for (const template of TEMPLATES) {
  const index = layoutCounters.get(template.layout) ?? 0;
  layoutCounters.set(template.layout, index + 1);
  const rank = layoutRank.get(template.layout) ?? 0;
  RECIPES.set(
    template.id,
    buildRecipe(template.id, template.layout, template.threeD, index, rank),
  );
}

/**
 * The recipe of a registered template. When an id is unknown (for example a
 * custom admin template or a removed template) and a layout is given, a
 * deterministic fallback recipe is built from the id hash; without a layout
 * the function returns undefined so callers can keep their legacy behaviour.
 */
export function recipeForTemplateId(
  templateId: string | undefined | null,
  fallbackLayout?: LayoutId,
): TemplateRecipe | undefined {
  if (templateId) {
    const found = RECIPES.get(templateId);
    if (found) return found;
  }
  if (!fallbackLayout || !(fallbackLayout in LAYOUT_COMPONENT_NAMES)) return undefined;
  const hash = stableHash(`${templateId ?? 'custom'}|${fallbackLayout}`);
  const recipe = buildRecipe(
    templateId ?? 'custom',
    fallbackLayout,
    'none',
    hash % 360,
    layoutRank.get(fallbackLayout) ?? 0,
  );
  return recipe;
}

export function allTemplateRecipes(): TemplateRecipe[] {
  return [...RECIPES.values()];
}
