import type { Invitation } from '../../lib/types';
import type { OrnamentFamily, TemplateRecipe } from '../../lib/templates/identity';
import { LAYOUTS_WITH_PHOTO } from '../../lib/templates/identity';
import { Photo } from './canvasParts';

/**
 * Template-specific ornament layer. Each family is a real drawing (not a
 * recolour): scrollwork, botanical sprigs, geometric steps, deco fans, nested
 * arches, blossoms, celestial stars or an interlaced knot.
 */
function OrnamentGlyph({ family }: { family: OrnamentFamily }) {
  switch (family) {
    case 'botanical':
      return (
        <>
          <path d="M14 98C48 92 82 74 106 48c10-11 24-20 42-24" fill="none" stroke="currentColor" strokeWidth="1.3" />
          <path d="M42 90c2-16 12-26 28-30M64 78c2-15 11-24 26-28M86 62c1-13 9-21 22-25" fill="none" stroke="currentColor" strokeWidth="1" />
          <path d="M48 88c-10-2-18-8-22-18 12 0 20 6 22 18ZM70 74c-10-3-17-9-20-19 11 1 18 8 20 19ZM92 57c-9-3-15-9-18-18 10 1 16 8 18 18Z" fill="currentColor" opacity=".35" />
          <circle cx="152" cy="30" r="4.5" fill="none" stroke="currentColor" strokeWidth="1.1" />
          <circle cx="166" cy="44" r="2.4" fill="currentColor" opacity=".6" />
        </>
      );
    case 'geometric':
      return (
        <>
          <path d="M100 18l26 38-26 38-26-38Z" fill="none" stroke="currentColor" strokeWidth="1.3" />
          <path d="M100 34l14 22-14 22-14-22Z" fill="none" stroke="currentColor" strokeWidth="1" />
          <path d="M20 96h40l10-14 10 14h40M110 82l10-14 10 14h40" fill="none" stroke="currentColor" strokeWidth="1.1" />
          <path d="M12 96h18M170 96h18M44 96l8-10M156 96l-8-10" stroke="currentColor" strokeWidth="1.1" />
        </>
      );
    case 'artdeco':
      return (
        <>
          <path d="M24 102c16-46 42-72 76-76 34 4 60 30 76 76" fill="none" stroke="currentColor" strokeWidth="1.3" />
          <path d="M42 102c12-34 32-54 58-58 26 4 46 24 58 58" fill="none" stroke="currentColor" strokeWidth="1" />
          <path d="M62 102c8-21 21-35 38-38 17 3 30 17 38 38" fill="none" stroke="currentColor" strokeWidth=".9" />
          <path d="M100 24v82M84 38l16 34 16-34M72 58l28 28 28-28" fill="none" stroke="currentColor" strokeWidth=".9" opacity=".6" />
        </>
      );
    case 'arch':
      return (
        <>
          <path d="M36 104V58c0-30 26-48 64-48s64 18 64 48v46" fill="none" stroke="currentColor" strokeWidth="1.4" />
          <path d="M52 104V60c0-22 20-36 48-36s48 14 48 36v44" fill="none" stroke="currentColor" strokeWidth="1" />
          <path d="M68 104V64c0-15 14-25 32-25s32 10 32 25v40" fill="none" stroke="currentColor" strokeWidth=".9" opacity=".7" />
          <circle cx="100" cy="30" r="4" fill="currentColor" opacity=".5" />
        </>
      );
    case 'floral':
      return (
        <>
          {[0, 72, 144, 216, 288].map((angle) => (
            <ellipse key={angle} cx="100" cy="48" rx="12" ry="25" fill="none" stroke="currentColor" strokeWidth="1.1" transform={`rotate(${angle} 100 74)`} />
          ))}
          <circle cx="100" cy="74" r="6" fill="currentColor" opacity=".5" />
          <path d="M44 100c18-4 32-12 44-26M156 100c-18-4-32-12-44-26" fill="none" stroke="currentColor" strokeWidth="1" />
          <path d="M36 100c-6-10-6-20 0-28 9 6 12 16 0 28ZM164 100c6-10 6-20 0-28-9 6-12 16 0 28Z" fill="currentColor" opacity=".28" />
        </>
      );
    case 'celestial':
      return (
        <>
          <path d="M100 20l6.5 20 20 6.5-20 6.5-6.5 20-6.5-20-20-6.5 20-6.5Z" fill="none" stroke="currentColor" strokeWidth="1.2" />
          <path d="M46 46l3 9 9 3-9 3-3 9-3-9-9-3 9-3ZM158 60l2.2 6.8 6.8 2.2-6.8 2.2-2.2 6.8-2.2-6.8-6.8-2.2 6.8-2.2Z" fill="currentColor" opacity=".55" />
          <circle cx="64" cy="86" r="1.6" fill="currentColor" />
          <circle cx="134" cy="92" r="1.6" fill="currentColor" />
          <circle cx="150" cy="38" r="1.4" fill="currentColor" />
          <circle cx="38" cy="72" r="1.2" fill="currentColor" />
          <path d="M62 78c18 8 30 14 42 24M138 80c-18 6-28 12-38 22" fill="none" stroke="currentColor" strokeWidth=".9" opacity=".6" />
        </>
      );
    case 'interlace':
      return (
        <>
          <circle cx="80" cy="66" r="30" fill="none" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="120" cy="66" r="30" fill="none" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="100" cy="38" r="16" fill="none" stroke="currentColor" strokeWidth="1" />
          <path d="M46 92c16 8 28 8 40 0M114 92c12 8 24 8 40 0" fill="none" stroke="currentColor" strokeWidth="1" />
          <path d="M100 18v10M84 100l8-10M116 100l-8-10" stroke="currentColor" strokeWidth="1.1" />
        </>
      );
    case 'flourish':
    default:
      return (
        <>
          <path d="M100 22c-18 8-30 20-30 36 0 12 12 18 22 10 8-7 8-20 8-30M100 22c18 8 30 20 30 36 0 12-12 18-22 10-8-7-8-20-8-30" fill="none" stroke="currentColor" strokeWidth="1.3" />
          <path d="M100 46v54M38 78c16-2 28 2 38 10-16 6-30 4-38-10ZM162 78c-16-2-28 2-38 10 16 6 30 4 38-10Z" fill="none" stroke="currentColor" strokeWidth="1" />
          <circle cx="100" cy="24" r="3.2" fill="currentColor" opacity=".55" />
          <path d="M52 102h96" stroke="currentColor" strokeWidth=".9" opacity=".6" />
        </>
      );
  }
}

export function RecipeOrnament({
  recipe,
  visible,
}: {
  recipe: TemplateRecipe;
  visible: boolean;
}) {
  if (!visible) return null;
  const placement = recipe.ornamentPlacement;
  const copies =
    placement === 'corners' ? [0, 1, 2, 3] : placement === 'frame' ? [0, 1] : [0];
  return (
    <div
      className={`inv-ornament-layer inv-ornament-layer--${placement}`}
      data-family={recipe.ornament}
      aria-hidden="true"
    >
      {copies.map((index) => (
        <svg
          key={index}
          className="inv-ornament-glyph"
          viewBox="0 0 200 120"
          fill="none"
          data-copy={index}
        >
          <OrnamentGlyph family={recipe.ornament} />
        </svg>
      ))}
    </div>
  );
}

/**
 * Background pattern layer. Six flat line/speckle motifs keep the template's
 * background distinct without gradients.
 */
const PATTERN_TILES = [
  // fine dots
  '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"><circle cx="4" cy="4" r="1" fill="currentColor"/><circle cx="20" cy="18" r="1" fill="currentColor"/></svg>',
  // diagonal hairline
  '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24"><path d="M-4 28L28-4" stroke="currentColor" stroke-width=".7" fill="none"/></svg>',
  // lattice
  '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40"><path d="M20 0L40 20L20 40L0 20Z" stroke="currentColor" stroke-width=".6" fill="none"/></svg>',
  // scallops
  '<svg xmlns="http://www.w3.org/2000/svg" width="36" height="24"><path d="M0 24A18 18 0 0 1 36 24" stroke="currentColor" stroke-width=".7" fill="none"/></svg>',
  // pinstripes
  '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18"><path d="M0 9h18" stroke="currentColor" stroke-width=".5"/></svg>',
  // tiny stars
  '<svg xmlns="http://www.w3.org/2000/svg" width="44" height="44"><path d="M10 4v8M6 8h8M34 26v8M30 30h8" stroke="currentColor" stroke-width=".8"/></svg>',
];

export function RecipePattern({ recipe, color }: { recipe: TemplateRecipe; color: string }) {
  const tile = PATTERN_TILES[recipe.pattern % PATTERN_TILES.length]
    .split('currentColor')
    .join(color);
  const style = {
    backgroundImage: `url("data:image/svg+xml,${encodeURIComponent(tile)}")`,
  };
  return <div className={`inv-pattern inv-pattern--${recipe.pattern}`} style={style} aria-hidden="true" />;
}

/** Small cameo photo for layouts whose base composition has no photo. */
export function RecipePhotoCameo({
  invitation,
  recipe,
}: {
  invitation: Invitation;
  recipe: TemplateRecipe;
}) {
  if (LAYOUTS_WITH_PHOTO.has(recipe.layout)) return null;
  if (recipe.photoPlacement === 'none' || recipe.photoPlacement === 'auto') return null;
  return (
    <figure className={`inv-cameo inv-cameo--${recipe.photoPlacement}`} aria-hidden="true">
      <Photo invitation={invitation} slot="portrait" className="inv-cameo__img" />
    </figure>
  );
}
