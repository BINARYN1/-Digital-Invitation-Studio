import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  CATEGORIES,
  FONTS,
  LAYOUTS,
  PALETTES,
  TEMPLATES,
  TEMPLATE_PHOTOS,
} from '../src/lib/templates/catalog.ts';
import { STYLE_LIST } from '../src/lib/templates/styles.ts';
import {
  LAYOUT_COMPONENT_NAMES,
  allTemplateRecipes,
  recipeForTemplateId,
} from '../src/lib/templates/identity.ts';
import { previewInvitation, resolveTemplatePhoto } from '../src/lib/invitation.ts';
import { resolveOpening } from '../src/lib/openings.ts';
import { resolveOpeningExperience, OPENING_EXPERIENCES } from '../src/lib/opening-experiences.ts';
import { previewOpening, previewVisual } from '../src/lib/templates/preview.ts';
import { resolveInvitationVideo } from '../src/lib/designs.ts';

/**
 * Template registry validation.
 * Run with `bun scripts/template-registry-audit.mjs`.
 */
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const failures = [];
const check = (ok, message) => {
  if (!ok) failures.push(message);
};
const exists = (url) => {
  if (!url || /^(https?:|data:|blob:)/.test(url)) return true;
  return fs.existsSync(path.join(root, 'public', url.replace(/^\//, '')));
};

const categoryIds = new Set(CATEGORIES.map((item) => item.id));
const layoutIds = new Set(LAYOUTS.map((item) => item.id));
const paletteIds = new Set(Object.keys(PALETTES));
const fontIds = new Set(Object.keys(FONTS));
const styleIds = new Set(STYLE_LIST.map((item) => item.id));
const openingKinds = new Set(['book', 'envelope', 'curtain', 'floral', 'garden', 'plain']);
const photoKeys = new Set(['cover', 'portrait', 'secondary']);
const threeDModes = new Set(['book', 'envelope', 'none']);
const componentNames = new Set(Object.values(LAYOUT_COMPONENT_NAMES));

const ids = TEMPLATES.map((template) => template.id);
const names = TEMPLATES.map((template) => template.name);
check(new Set(ids).size === ids.length, 'duplicate template ids');
check(new Set(names).size === names.length, 'duplicate template names');
check(TEMPLATES.length === 211, `expected 211 templates, found ${TEMPLATES.length}`);

const recipes = allTemplateRecipes();
check(recipes.length === TEMPLATES.length, `recipe count ${recipes.length} != template count ${TEMPLATES.length}`);

for (const template of TEMPLATES) {
  const where = template.id || '(missing id)';
  check(Boolean(template.id && template.id.trim()), 'template without id');
  check(Boolean(template.name && template.name.trim()), `${where}: missing display name`);
  check(categoryIds.has(template.category), `${where}: invalid category ${template.category}`);
  check(layoutIds.has(template.layout), `${where}: invalid layout ${template.layout}`);
  check(paletteIds.has(template.palette.id), `${where}: invalid palette ${template.palette.id}`);
  check(fontIds.has(template.font), `${where}: invalid font ${template.font}`);
  check(photoKeys.has(template.photo), `${where}: invalid photo key ${template.photo}`);
  check(threeDModes.has(template.threeD), `${where}: invalid threeD mode ${template.threeD}`);
  if (template.style !== undefined) {
    check(styleIds.has(template.style), `${where}: invalid style ${template.style}`);
  }
  check(Boolean(template.description && template.description.trim()), `${where}: missing description`);
  check(Array.isArray(template.traits) && template.traits.length > 0, `${where}: missing traits`);
  check(Boolean(template.createdAt), `${where}: missing createdAt`);

  const recipe = recipeForTemplateId(template.id, template.layout);
  check(Boolean(recipe), `${where}: missing recipe`);
  if (recipe) {
    check(componentNames.has(recipe.component), `${where}: recipe component ${recipe.component} has no registered component name`);
    check(openingKinds.has(recipe.opening), `${where}: recipe opening ${recipe.opening} invalid`);
    check(Boolean(recipe.variant && recipe.typography && recipe.photoPlacement && recipe.ornament), `${where}: incomplete recipe`);
  }

  const invitation = previewInvitation(template);
  const opening = resolveOpening(invitation);
  check(openingKinds.has(opening), `${where}: resolveOpening returned ${opening}`);
  const experience = resolveOpeningExperience(invitation);
  check(Boolean(OPENING_EXPERIENCES[experience.id]), `${where}: invalid opening experience ${experience.id}`);
  const meta = previewOpening(template);
  check(meta.kind === opening, `${where}: previewOpening kind mismatch`);
  check(meta.experienceId === experience.id, `${where}: previewOpening experience mismatch`);
  check(Boolean(meta.label && meta.note && meta.experienceLabel && meta.experienceNote), `${where}: incomplete opening meta`);

  const visual = previewVisual(invitation);
  const direct = resolveInvitationVideo(invitation);
  check(visual.videoId === direct.videoId && visual.hasVideo === direct.hasVideo, `${where}: preview video mismatch`);
  check(visual.source === direct.source, `${where}: preview video source mismatch`);
  check(Boolean(visual.fallbackPoster), `${where}: missing fallback poster`);
  check(exists(visual.fallbackPoster), `${where}: fallback poster file missing ${visual.fallbackPoster}`);
  if (visual.hasVideo) {
    check(exists(visual.desktopPoster), `${where}: desktop poster missing ${visual.desktopPoster}`);
    check(exists(visual.mobilePoster), `${where}: mobile poster missing ${visual.mobilePoster}`);
    check(exists(visual.desktopSrc), `${where}: desktop video missing ${visual.desktopSrc}`);
    check(exists(visual.mobileSrc), `${where}: mobile video missing ${visual.mobileSrc}`);
  }
}

for (const [key, url] of Object.entries(TEMPLATE_PHOTOS)) {
  check(exists(url), `TEMPLATE_PHOTOS.${key} missing ${url}`);
}
for (const template of TEMPLATES) {
  for (const key of ['cover', 'portrait', 'secondary']) {
    const url = resolveTemplatePhoto(previewInvitation(template), key);
    check(exists(url), `${template.id}: template photo ${key} missing ${url}`);
  }
}

console.log('Template registry audit');
console.log(`  templates: ${TEMPLATES.length}`);
console.log(`  categories: ${CATEGORIES.length}, layouts: ${LAYOUTS.length}, palettes: ${PALETTES ? paletteIds.size : 0}, fonts: ${fontIds.size}, styles: ${styleIds.size}`);
console.log(`  recipes: ${recipes.length}, component names: ${componentNames.size}`);

if (failures.length > 0) {
  console.error(`\nFAILED (${failures.length}):`);
  for (const failure of failures.slice(0, 60)) console.error(`  - ${failure}`);
  if (failures.length > 60) console.error(`  ... and ${failures.length - 60} more`);
  process.exit(1);
}
console.log('\nPASS — registry, categories, components, media paths, openings and preview mappings are valid.');
