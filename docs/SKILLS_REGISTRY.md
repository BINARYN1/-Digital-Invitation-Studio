# Skills Registry and Usage Record

Date: 2026-12-24. Project: Digital Invitation Studio (React 18, TypeScript, Vite, plain CSS, GSAP/Three.js, Supabase, Bun tests, Playwright).

## Inventory

| Source | Count | Status |
|---|---:|---|
| Local project skills in `.agents/skills` | 128 | Indexed, Git-tracked (126 existed before this pass; 2 installed now) |
| Account skills (Freebuff account) | 11 | Enabled, available in every chat |
| External repositories/skill collections reviewed | 6 | Evaluated; 2 official Supabase skills installed |

Local skills cover the main project areas: React/TypeScript architecture, design system and tokens, premium UI, accessibility, responsive QA, Playwright/visual regression, performance, PWA, Supabase/security, guest/RSVP, templates, editor, i18n, SEO/social sharing, Three.js/WebGL, GSAP/motion and release checks.

Account skills enabled: `visual-product-auditor`, `website-research-browser-expert`, `video-reference-analyst`, `qa-performance-engineer`, `fullstack-supabase-expert`, `premium-ui-ux-designer`, `threejs-3d-web-expert`, `react-typescript-expert`, `seo-structured-data`, `product-manager-saas`, `github-repository-research`.

## Installed in this pass

Source: `https://github.com/supabase/agent-skills`, MIT License, official Supabase repository. Inspected source before copying. Installed skill folders contain documentation and references only (0 `.sh`, `.js`, `.mjs` or `.py` files); no installation or skill scripts were executed.

| Skill | Version | Installed at | Purpose |
|---|---|---|---|
| `supabase` | 0.1.2 | `.agents/skills/supabase/` | Supabase database, auth, RLS, storage and client guidance |
| `supabase-postgres-best-practices` | 1.1.1 | `.agents/skills/supabase-postgres-best-practices/` | Postgres schema, indexes, RLS performance, queries and locking |

License copy: `docs/SUPABASE_AGENT_SKILLS_LICENSE.txt`.

## Rejected or not installed

| Candidate | Reason |
|---|---|
| `PyModel/react-frontend-skills` | Targets React 19, Next.js 16, Tailwind v4 and shadcn/ui. This project uses React 18, Vite and plain CSS. Stack conflict. |
| `anthropics/skills` `frontend-design` | Overlaps local premium UI, art direction and design-system skills without knowing this project's tokens. Avoid style conflicts. |
| `anthropics/skills` `webapp-testing` | Uses Python Playwright helper scripts; the project already has a working Node Playwright suite. Would create a second test workflow. |
| `vercel-labs/agent-skills` `react-best-practices` | Local `.agents/skills/vercel-react-best-practices` already contains these rules. Duplicate. |
| `zivtech/accessibility-skills` | Local `accessibility` and `accessibility-qa` cover the same work; adds an axe-core dependency and workflow. Duplicate. |
| `TheGoat395/Agent-Skills` | Large third-party collection with many duplicates of local skills. No clear new value. |
| Tailwind CSS, Vitest, Framer Motion skills | The project does not use these tools. Adding them would add dependencies and conflict with plain CSS / GSAP / Bun + Playwright. Not installed. |

## Actual use and evidence

### `frontend-performance-qa` (local skill)

Used its checklist: production build, bundle sizes, preview server, mobile viewport, reduced motion, console errors.

- Build: pass (`npm run build`, 42 assets, 226 sitemap URLs).
- Largest bundles: `index` 469.41 kB raw / 140.94 kB gzip; CSS `index` 219.87 kB raw / 41.77 kB gzip; `three` 815.41 kB raw / 219.12 kB gzip (lazy chunk). Vite warns about chunks over 500 kB raw.
- Local preview probe at 390×844, reduced motion, media requests blocked, Chromium:
  - `/`: FCP 524 ms, DOMContentLoaded 495 ms, load 506 ms, 17 resources, 0 page errors.
  - `/shablonlar`: FCP 220 ms, DOMContentLoaded 199 ms, 0 page errors.
  - `/shablon/video-wedding-1-garden`: FCP 184 ms, DOMContentLoaded 192 ms, 0 page errors.
  - `/kirish`: FCP 192 ms, DOMContentLoaded 184 ms, 0 page errors.
- These are local preview numbers, not Lighthouse or real customer network measurements.
- Resource transfer totals after the first page were reported as 0 because Chromium served cached resources; do not treat them as network sizes.

### `supabase` and `supabase-postgres-best-practices` (installed official skills)

Used to review `supabase/migrations/0001_init.sql`:

1. **Public storage bucket:** `invitation-media` is created with `public = true` and a public read policy on every object. Draft media is readable by URL. Action: private bucket + owner-only/signed access or a separate public published-media path. This needs a live Supabase project to migrate safely.
2. **RLS performance:** owner policies compare columns to `auth.uid()` directly. The Postgres skill recommends `(select auth.uid())` so the value is evaluated once instead of per row. Applies to profiles, invitations, guests, RSVPs, views and storage policies.
3. **Missing foreign-key indexes:** `templates.category_id`, `invitations.template_id` and `invitation_views.guest_id` have no dedicated indexes. The Postgres skill lists FK indexing as high-impact for joins and cascades.
4. No SQL migration was changed in this pass because no live database was available to verify the policy rewrite.

### Other local/account skills

Read and indexed but not applied to code in this pass: `accessibility-qa`, `design-system`, `react-typescript-expert`, `qa-performance-engineer`. Their checklists remain available for the next UI, React and QA phases.

## Conflicts and repository impact

- No npm dependencies were added or changed.
- No existing local or account skill was removed.
- Installed skills are documentation/reference files under `.agents/skills/`.
- No runtime code or template behavior changed.
