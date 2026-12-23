/**
 * Generates docs/TEMPLATE_QUALITY_MATRIX.md from the real template registry.
 * Run with: bun run scripts/template-inventory.ts
 *
 * Automated checks only. Visual review status is never inferred from code.
 */
import { existsSync, writeFileSync } from 'node:fs';
import {
  CATEGORIES,
  TEMPLATES,
  PALETTE_LIST,
  FONTS,
  LAYOUTS,
  TEMPLATE_PHOTOS,
} from '../src/lib/templates/catalog';
import { previewInvitation, applyTemplateToInvitation } from '../src/lib/invitation';
import { openingMeta, previewVisual } from '../src/lib/templates/preview';
import { allTemplateRecipes } from '../src/lib/templates/identity';
import { validateAllTemplates } from '../src/lib/templates/validator';
import { styleOf } from '../src/lib/templates/styles';
import { resolveOpeningExperience } from '../src/lib/opening-experiences';

const countBy = <T,>(items: T[], fn: (item: T) => string) => {
  const out: Record<string, number> = {};
  for (const item of items) {
    const key = fn(item);
    out[key] = (out[key] ?? 0) + 1;
  }
  return out;
};

const publicExists = (path: string) => existsSync(`public${path}`);
const catIds = new Set(CATEGORIES.map((category) => category.id));
const invalidCategory = TEMPLATES.filter((template) => !catIds.has(template.category));

const signature = (t: (typeof TEMPLATES)[number]) =>
  [t.layout, t.palette.id, t.font, t.photo, t.style ?? '', t.threeD].join('|');
const exactGroups = new Map<string, string[]>();
const nearGroups = new Map<string, string[]>();
for (const t of TEMPLATES) {
  exactGroups.set(signature(t), [...(exactGroups.get(signature(t)) ?? []), t.id]);
  const near = [t.layout, t.palette.id, t.font, t.style ?? ''].join('|');
  nearGroups.set(near, [...(nearGroups.get(near) ?? []), t.id]);
}
const exactDupes = [...exactGroups.values()].filter((ids) => ids.length > 1);
const nearDupes = [...nearGroups.entries()].filter(([, ids]) => ids.length > 1);

const recipes = allTemplateRecipes();
const assetsFor = (template: (typeof TEMPLATES)[number]) => {
  const visual = previewVisual(previewInvitation(template));
  return [
    TEMPLATE_PHOTOS[template.photo],
    visual.poster,
    visual.fallbackPoster,
    visual.desktopPoster,
    visual.mobilePoster,
    visual.cardPoster,
    visual.desktopSrc,
    visual.mobileSrc,
  ].filter((path): path is string => Boolean(path));
};
const missingAssets = new Map<string, string[]>();
for (const template of TEMPLATES) {
  for (const path of assetsFor(template)) {
    if (path.startsWith('/') && !publicExists(path)) {
      missingAssets.set(path, [...(missingAssets.get(path) ?? []), template.id]);
    }
  }
}

const validation = validateAllTemplates();
const invalid = [...validation.results.entries()]
  .filter(([, result]) => !result.valid)
  .map(([id]) => id);
const explicitMissingStyle = TEMPLATES.filter((template) => !template.style).length;
const videoCount = TEMPLATES.filter((template) => previewVisual(previewInvitation(template)).hasVideo).length;
const recipesUnique = new Set(recipes.map((recipe) => recipe.signature)).size === recipes.length;
const styleCounts = countBy(TEMPLATES, (template) => styleOf(template).id);
const openingCounts = countBy(TEMPLATES, (template) => openingMeta(previewInvitation(template)).kind);
const categoryCounts = CATEGORIES.map(
  (category) => `| ${category.id} | ${category.name} | ${TEMPLATES.filter((t) => t.category === category.id).length} |`,
);
const switchFailures = TEMPLATES.filter(
  (template) => applyTemplateToInvitation(previewInvitation(TEMPLATES[0]), template).templateId !== template.id,
);

const lines: string[] = [];
lines.push('# Template Quality Matrix', '');
lines.push('Generated from the live registry by `bun run scripts/template-inventory.ts`.', '');
lines.push('**Visual quality score: NOT REVIEWED.** The automated inventory below checks structure, assets, uniqueness and consistency. It does not measure visual design quality. No per-template 1–10 score is assigned until a reviewer visually inspects that template.', '');
lines.push('## Summary', '');
lines.push(`- Registered templates: **${TEMPLATES.length}** (archived: ${TEMPLATES.filter((t) => t.archived).length})`);
lines.push(`- Categories in registry: **${CATEGORIES.length}** (invalid category assignments: ${invalidCategory.length})`);
lines.push(`- Design styles used (derived when explicit style is empty): **${Object.keys(styleCounts).length}**`);
lines.push(`- Templates without explicit \`style\` field: **${explicitMissingStyle}** (catalogue derives a style from palette/layout)`);
lines.push(`- Layouts used: **${new Set(TEMPLATES.map((t) => t.layout)).size}**`);
lines.push(`- Fonts used: **${Object.keys(countBy(TEMPLATES, (t) => t.font)).length}**`);
lines.push(`- Palettes used: **${new Set(TEMPLATES.map((t) => t.palette.id)).size}** of ${PALETTE_LIST.length}`);
lines.push(`- Video templates: **${videoCount}**`);
lines.push(`- Featured templates: **${TEMPLATES.filter((t) => t.featured).length}**`);
lines.push(`- Exact duplicate design signatures: **${exactDupes.length}**`);
lines.push(`- Near-duplicate groups (same layout, palette, font and style): **${nearDupes.length}**`);
lines.push(`- Template recipes unique: **${recipesUnique ? 'yes' : 'NO'}** (${recipes.length} recipes)`);
lines.push(`- Missing local assets: **${missingAssets.size}**`);
lines.push(`- Validator: **${validation.summary.valid} valid / ${validation.summary.invalid} invalid**, ${validation.summary.totalErrors} errors, ${validation.summary.totalWarnings} warnings`);
lines.push(`- Template-switch invariants failed: **${switchFailures.length}**`, '');

lines.push('## Categories', '', '| ID | Name | Templates |', '|---|---|---:|', ...categoryCounts, '');
lines.push('## Opening kinds', '', '| Opening | Templates |', '|---|---:|');
for (const [kind, count] of Object.entries(openingCounts)) lines.push(`| ${kind} | ${count} |`);
lines.push('', '## Fonts', '', '| Font | Templates |', '|---|---:|');
for (const [font, count] of Object.entries(countBy(TEMPLATES, (t) => t.font))) {
  lines.push(`| ${font} (${FONTS[font as keyof typeof FONTS]?.name ?? font}) | ${count} |`);
}
lines.push('', '## Near-duplicate groups for visual review', '');
if (nearDupes.length === 0) lines.push('None.');
for (const [key, ids] of nearDupes) lines.push(`- \`${key}\`: ${ids.join(', ')}`);
lines.push('', '## Missing assets', '');
if (missingAssets.size === 0) lines.push('None.');
for (const [path, ids] of missingAssets) lines.push(`- \`${path}\`: ${ids.join(', ')}`);
lines.push('', '## Invalid templates', '');
if (invalid.length === 0) lines.push('None.');
else lines.push(...invalid.map((id) => `- ${id}`));

lines.push('', '## Full inventory', '');
lines.push('All 211 rows passed automated checks unless marked otherwise. Visual QA is pending for every row.');
lines.push('');
lines.push('| ID | Name | Category | Style | Layout | Font | Palette | Opening | Experience | Video | 3D | Assets | Validation | Visual QA |');
lines.push('|---|---|---|---|---|---|---|---|---|---|---|---|---|---|');
for (const template of TEMPLATES) {
  const invitation = previewInvitation(template);
  const meta = openingMeta(invitation);
  const experience = resolveOpeningExperience(invitation).id;
  const visual = previewVisual(invitation);
  const assetsOk = assetsFor(template).every((path) => !path.startsWith('/') || publicExists(path));
  const valid = validation.results.get(template.id)?.valid ?? false;
  lines.push(
    `| \`${template.id}\` | ${template.name.replace(/\|/g, '\\|')} | ${template.category} | ${styleOf(template).label}${template.style ? '' : ' (derived)'} | ${template.layout} | ${template.font} | ${template.palette.name} | ${meta.kind} | ${experience} | ${visual.hasVideo ? visual.videoId ?? 'yes' : '—'} | ${template.threeD} | ${assetsOk ? 'OK' : 'MISSING'} | ${valid ? 'OK' : 'ERROR'} | Not reviewed |`,
  );
}
lines.push('');
lines.push(`Layouts registry: ${LAYOUTS.length}. Palettes registry: ${PALETTE_LIST.length}.`);
lines.push('');

writeFileSync('docs/TEMPLATE_QUALITY_MATRIX.md', `${lines.join('\n')}\n`);
console.log(
  `template inventory: ${TEMPLATES.length} templates, ${nearDupes.length} near-duplicate groups, ${missingAssets.size} missing assets, ${validation.summary.valid} valid, ${validation.summary.invalid} invalid`,
);
