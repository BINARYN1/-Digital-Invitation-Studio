/**
 * Exports the real template catalog for the Python data intelligence layer.
 *
 * Source of truth: src/lib/templates/catalog.ts (TEMPLATES) and the explicit
 * video mapping in src/lib/video-mapping.ts. Run from the repository root:
 *
 *   bun tools/export_template_catalog.mjs
 *
 * Writes reports/template-catalog.json. No network, no database.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { TEMPLATES } from '../src/lib/templates/catalog.ts';
import { VIDEO_TEMPLATE_IDS } from '../src/lib/video-mapping.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const videoIds = new Set(VIDEO_TEMPLATE_IDS);

const templates = TEMPLATES.map((t) => ({
  id: t.id,
  name: t.name,
  category: t.category,
  style: t.style ?? null,
  layout: t.layout,
  palette: t.palette?.id ?? null,
  palette_name: t.palette?.name ?? '',
  font: t.font,
  photo: t.photo,
  threeD: t.threeD,
  traits: Array.isArray(t.traits) ? t.traits : [],
  featured: Boolean(t.featured),
  archived: Boolean(t.archived),
  video: videoIds.has(t.id),
}));

const output = {
  generated_with: 'bun tools/export_template_catalog.mjs',
  count: templates.length,
  templates,
};

const target = resolve(root, 'reports/template-catalog.json');
mkdirSync(resolve(root, 'reports'), { recursive: true });
writeFileSync(target, `${JSON.stringify(output, null, 2)}\n`, 'utf8');
console.log(`template catalog export: ${templates.length} templates -> reports/template-catalog.json`);
