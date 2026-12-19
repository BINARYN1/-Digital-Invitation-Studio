import { TEMPLATES } from '../src/lib/templates/catalog.ts';
import {
  LAYOUT_COMPONENT_NAMES,
  allTemplateRecipes,
  recipeForTemplateId,
} from '../src/lib/templates/identity.ts';
import { previewInvitation } from '../src/lib/invitation.ts';
import { resolveOpening } from '../src/lib/openings.ts';
import { sectionPlan } from '../src/lib/templates/blueprint.ts';
import { resolveBackdrop } from '../src/lib/templates/background.ts';
import { familyOfTemplate } from '../src/lib/templates/families.ts';

/**
 * Static identity audit: run with `bun scripts/template-identity-audit.mjs`.
 *
 * It proves every registered template resolves to a real layout component and
 * to its own recipe, and that no two templates share the same structural
 * design across layout, variant, typography, photo placement, ornament,
 * opening, section order and background pattern.
 */
const failures = [];
const check = (ok, message) => {
  if (!ok) failures.push(message);
};

const ids = TEMPLATES.map((t) => t.id);
const names = TEMPLATES.map((t) => t.name);
check(new Set(ids).size === ids.length, 'duplicate template ids');
check(new Set(names).size === names.length, 'duplicate template names');

const recipes = allTemplateRecipes();
check(recipes.length === TEMPLATES.length, `recipe count ${recipes.length} != template count ${TEMPLATES.length}`);

const sig = new Map();
const struct = new Map();
const variantPhoto = new Map();
for (const t of TEMPLATES) {
  const r = recipeForTemplateId(t.id);
  check(Boolean(r), `${t.id}: no recipe`);
  if (!r) continue;
  check(r.templateId === t.id, `${t.id}: recipe id mismatch ${r.templateId}`);
  check(r.layout === t.layout, `${t.id}: recipe layout ${r.layout} != template layout ${t.layout}`);
  check(r.component === LAYOUT_COMPONENT_NAMES[t.layout], `${t.id}: component ${r.component} != ${LAYOUT_COMPONENT_NAMES[t.layout]}`);
  check(typeof r.component === 'string' && r.component.length > 0, `${t.id}: empty component`);

  sig.set(r.signature, (sig.get(r.signature) ?? 0) + 1);
  struct.set(r.structuralSignature, (struct.get(r.structuralSignature) ?? 0) + 1);
  const pair = `${r.layout}|${r.variant}|${r.photoPlacement}`;
  variantPhoto.set(pair, (variantPhoto.get(pair) ?? 0) + 1);

  const inv = previewInvitation(t);
  check(resolveOpening(inv) === r.opening, `${t.id}: opening ${resolveOpening(inv)} != recipe ${r.opening}`);
  const backdrop = resolveBackdrop(inv);
  check(backdrop.variant === r.variant, `${t.id}: backdrop variant ${backdrop.variant} != ${r.variant}`);
  check(backdrop.pattern === r.pattern, `${t.id}: backdrop pattern ${backdrop.pattern} != ${r.pattern}`);
  check(backdrop.motifFamily === r.ornament, `${t.id}: backdrop motif ${backdrop.motifFamily} != ${r.ornament}`);
  const sections = sectionPlan(inv).map((s) => s.id);
  check(sections.length > 0, `${t.id}: no sections`);
}
check([...sig.values()].every((n) => n === 1), 'duplicate full recipe signatures');
check([...struct.values()].every((n) => n === 1), 'duplicate structural signatures');
check([...variantPhoto.values()].every((n) => n === 1), 'duplicate layout+variant+photo placement');

// Same-layout templates must differ on several independent axes, not only colour/font.
const byLayout = new Map();
for (const t of TEMPLATES) {
  if (!byLayout.has(t.layout)) byLayout.set(t.layout, []);
  byLayout.get(t.layout).push(t);
}
let sameLayoutPairs = 0;
for (const [layout, list] of byLayout) {
  for (let i = 0; i < list.length; i++) {
    for (let j = i + 1; j < list.length; j++) {
      sameLayoutPairs++;
      const a = recipeForTemplateId(list[i].id);
      const b = recipeForTemplateId(list[j].id);
      if (!a || !b) continue;
      const axes = [
        a.variant !== b.variant,
        a.typography !== b.typography,
        a.photoPlacement !== b.photoPlacement,
        a.ornament !== b.ornament || a.ornamentPlacement !== b.ornamentPlacement,
        a.opening !== b.opening,
        a.orderShift !== b.orderShift,
        a.pattern !== b.pattern,
      ].filter(Boolean).length;
      check(axes >= 2, `${list[i].id} and ${list[j].id} share ${layout} but differ on only ${axes} axis`);
    }
  }
}

// Film-family previews must also follow distinct recipes.
const familyRecords = TEMPLATES.filter((t) => familyOfTemplate(t.id)).map((t) => ({ id: t.id, recipe: recipeForTemplateId(t.id) }));
const familySig = new Map();
for (const f of familyRecords) {
  if (!f.recipe) continue;
  familySig.set(f.recipe.signature, (familySig.get(f.recipe.signature) ?? 0) + 1);
}
check([...familySig.values()].every((n) => n === 1), 'film family templates share a recipe signature');

if (failures.length) {
  console.error(`FAIL: ${failures.length} identity audit failure(s)`);
  for (const failure of failures.slice(0, 30)) console.error(' -', failure);
  process.exit(1);
}

console.log(`PASS template identity audit`);
console.log(`  templates: ${TEMPLATES.length}`);
console.log(`  layouts: ${byLayout.size}`);
console.log(`  unique recipe signatures: ${sig.size}/${TEMPLATES.length}`);
console.log(`  unique structural signatures: ${struct.size}/${TEMPLATES.length}`);
console.log(`  unique layout+variant+photo placements: ${variantPhoto.size}/${TEMPLATES.length}`);
console.log(`  same-layout pairs checked: ${sameLayoutPairs}`);
console.log(`  film-family template recipes: ${familyRecords.length}`);
for (const [layout, list] of [...byLayout.entries()].sort((a, b) => b[1].length - a[1].length)) {
  console.log(`  ${layout}: ${list.length} templates -> ${LAYOUT_COMPONENT_NAMES[layout]}`);
}
