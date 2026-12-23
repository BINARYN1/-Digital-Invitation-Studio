# Template Inventory

Date: 2026-12-24. Source: live registry export in `docs/TEMPLATE_QUALITY_MATRIX.md`.

Actual implemented templates: **211**. Category counts and per-template metadata are in `docs/TEMPLATE_QUALITY_MATRIX.md`.

Columns available in that table: template ID, name, category, style, palette, font, layout, photo, 3D opening, features, preview assets, recipe uniqueness and validation status. Missing local assets: 0. Validator: 211 valid, 0 invalid. Exact duplicate signatures: 0. Near-duplicate groups: 6 (same layout, palette, font, style; different photo/opening). Broken templates (structural): 0. Uncustomizable (validation invariant failures): 0.

Customization, motion and mobile behavior are determined by shared template renderer, opening experience resolver and CSS. Per-template visual scores are **NOT REVIEWED**; no visual 1-10 scores exist.

## Near-duplicate audit

Six near-duplicate groups share layout, palette, font and style. They are differentiated only by photo and 3D opening. They are the first candidates for creative separation, not proof of duplicate quality.

## How to regenerate

`bun run scripts/template-inventory.ts`
