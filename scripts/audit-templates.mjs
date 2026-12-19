/**
 * Template catalog audit. Run with: bun scripts/audit-templates.mjs
 * Checks: template count, duplicate ids, duplicate layout/palette/font/photo
 * combinations, duplicate display names, and near-twins that differ only by
 * typeface (same layout, palette and photo).
 */
import { TEMPLATES } from '../src/lib/templates/catalog.ts';

const ids = new Map();
const combos = new Map();
const names = new Map();
const near = new Map();

for (const t of TEMPLATES) {
  ids.set(t.id, (ids.get(t.id) ?? 0) + 1);
  const combo = `${t.layout}|${t.palette.id}|${t.font}|${t.photo}`;
  combos.set(combo, (combos.get(combo) ?? 0) + 1);
  const name = t.name.toLowerCase();
  names.set(name, (names.get(name) ?? 0) + 1);
  const nearKey = `${t.layout}|${t.palette.id}|${t.photo}`;
  if (!near.has(nearKey)) near.set(nearKey, []);
  near.get(nearKey).push(t.id);
}

const dups = (map) => [...map.entries()].filter(([, v]) => v > 1).map(([k]) => k);
const problems = {
  duplicateIds: dups(ids),
  duplicateCombos: dups(combos),
  duplicateNames: dups(names),
  nearTwins: [...near.entries()].filter(([, v]) => v.length > 1).map(([k, v]) => `${k} => ${v.join(', ')}`),
};

console.log(`templates: ${TEMPLATES.length}`);
for (const [label, list] of Object.entries(problems)) {
  console.log(`${label}: ${list.length}`);
  for (const item of list) console.log(`  - ${item}`);
}
if (Object.values(problems).some((list) => list.length > 0)) process.exit(1);
