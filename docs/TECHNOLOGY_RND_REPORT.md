# R&D and Technology Innovation Report

Date: 2026-12-24. Baseline: `fe72a85`. Scope: one verified R&D phase, not a full rewrite.

## 1. Research sources

- Supabase Storage docs: buckets and access models — https://supabase.com/docs/guides/storage/buckets/fundamentals
- Supabase Storage access control — https://supabase.com/docs/guides/storage/security/access-control
- Supabase signed URLs — https://supabase.com/docs/guides/storage/serving/downloads
- MDN lazy loading — https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/Lazy_loading
- W3C WCAG 2.2 (focus appearance, target size) — https://www.w3.org/TR/WCAG22/
- Local skill reference: `frontend-performance-qa`, `accessibility-qa`, `supabase`, `supabase-postgres-best-practices`

## 2. Open-source projects and skill collections reviewed

| Project | License | Finding |
|---|---|---|
| `supabase/agent-skills` | MIT | Official, active. Installed 2 skills in the previous pass and used them again for migration review. |
| `anthropics/skills` | See repo license | Useful `frontend-design` and `webapp-testing` patterns. Rejected as installs: duplicate local design skills and duplicate Python Playwright workflow. |
| `vercel-labs/agent-skills` | Vercel repo license | React best-practice rules already exist locally in `.agents/skills/vercel-react-best-practices`. |
| `zivtech/accessibility-skills` | Open source | Duplicates local accessibility skills and adds axe-core. Not installed. |
| `PyModel/react-frontend-skills` | MIT | Targets React 19, Next.js 16, Tailwind v4, shadcn. Stack conflict. |
| `TheGoat395/Agent-Skills` | MIT | Broad collection with many duplicates of local skills. Not installed. |

Invitation-editor/wedding-builder open-source projects were not reviewed in this pass. Status: NOT VERIFIED.

## 3. Skills status

- Local `.agents/skills`: 128 (126 existing + 2 official Supabase skills installed earlier).
- Account skills: 11 enabled.
- New skills installed in this pass: 0. Coverage is already broad; new candidates duplicated local skills or conflicted with the stack.
- Skills actually used in this pass:
  - `frontend-performance-qa`: build size, route resource probe, reduced-motion video test.
  - `supabase` + `supabase-postgres-best-practices`: storage privacy, RLS and foreign-key index review.
  - `qa-performance-engineer` / `react-typescript-expert` (account): checklist reference for verification and scope.

## 4. Technology evaluation matrix

| Candidate | Decision | Reason |
|---|---|---|
| Keep React 18 + Vite + TypeScript | ADOPT (existing) | Working stack; no rewrite justified. |
| Route-level code splitting | ADOPT (already present) | `App.tsx` lazy-loads Templates, Dashboard, Editor, PublicInvitation, Admin, Guests, Settings and Login. Editor is a separate 25.77 kB gzip chunk, not in public page entry. |
| Lazy-load homepage 3D preview chunk | TEST / DEFER | Probe shows `three` (219.12 kB gzip) and `supabase` (60.25 kB gzip) load on `/` and `/shablonlar`. Moving them behind interaction could save bytes but risks preview/3D behaviour; prototype needed. |
| Supabase client dynamic import | TEST | Loaded on all routes through StudioContext. Local-only guests may not need 60.25 kB gzip. Needs provider refactor and offline tests. |
| Private storage bucket + signed URLs | ADOPT (blocked) | Official Supabase docs: a public bucket serves every file to anyone with the path. No live Supabase project available to migrate and verify. |
| RLS `(select auth.uid())` rewrite and FK indexes | ADOPT (blocked) | Recommended by installed Postgres skill; needs live DB migration and `EXPLAIN` verification. |
| Tailwind CSS | REJECT | Project uses a token-based plain CSS system; adding Tailwind would conflict and increase bundle. |
| Vitest | REJECT | Bun tests and Playwright already cover unit, API and browser tests. |
| Framer Motion | REJECT | GSAP and existing motion components are already in use. |
| Self-hosted fonts | DEFER | Removes the Google Fonts dependency. Font payload and coverage were not measured. Needs licence and subset audit. Status: NOT VERIFIED. |
| Responsive `srcset` for template photos | DEFER | Common single local assets; gains need real image size audit. |
| Multi-tab conflict sync | TEST | `storage` listener exists only for language. A safe merge/conflict design needs a prototype. |

## 5. Prototype and measured fix

**Problem found:** `ScrollScrubVideo` initialized `reduced` to `false`, so the `<video>` mounted for one render under `prefers-reduced-motion: reduce` and started a network request before the effect applied the preference.

**Fix:** Read `matchMedia('(prefers-reduced-motion: reduce)').matches` in the `useState` initializer. The `<video>` never mounts when reduced motion is active.

**Benchmark (Chromium, local preview, 390×844, reduced motion):**

- Before: homepage requested `intro-desktop.webm` (1 media request).
- After: homepage media requests = `[]` (0).
- Regression test: `e2e/regression.spec.ts` — "reduced motion homepage does not request intro videos". Passed.
- Build: pass, 42 assets, 226 sitemap URLs.
- Bundle sizes unchanged: main JS 140.94 kB gzip, main CSS 41.77 kB gzip, `three` 219.12 kB gzip (lazy).

## 6. Product innovation backlog

| Priority | Idea | User problem | Requirements | Complexity | Security / performance | Testing |
|---|---|---|---|---|---|---|
| P1 | Private draft media / signed published media | Draft photos and films can leak by URL | Bucket split, storage RLS, signed URL cache | High | Removes critical exposure; signed URL overhead | Live Supabase storage tests with anon and owner users |
| P1 | Multi-tab conflict notice and merge | Two tabs can overwrite each other locally | Version stamps and `storage` event handling | Medium | Prevents data loss | Playwright two-page test |
| P2 | Lazy-load 3D and Supabase chunks on demand | Public catalog downloads heavy code | Split preview 3D and client init behind interaction | Medium | Lower initial JS | Bundle + FCP/LCP before/after |
| P2 | Self-hosted font subset | Google Fonts dependency and slow networks | Licensed WOFF2 subsets, preload display font | Medium | Offline reliability, fewer requests | Visual snapshot + font coverage tests |
| P2 | Guest seat validation at state layer | Invalid seat counts if state is called outside form | Clamp seats 1–12 in `newGuest` | Low | Data integrity with DB constraint | Unit test for 0, negative, 999, decimal |
| P3 | Responsive template photo sizes | Large images on small screens | Generate multiple widths, use `srcset` | Medium | Lower image bytes | Network size on 320px viewport |

## 7. Security findings

- Supabase official docs explicitly state a public bucket exposes every file to anyone with the path, regardless of policies. `supabase/migrations/0001_init.sql` still creates `invitation-media` as public. Unchanged because live verification is unavailable.
- RLS direct `auth.uid()` calls and missing FK indexes remain documented in `docs/SKILLS_REGISTRY.md`.
- No new secrets or dependencies were added.

## 8. Remaining recommendations

1. Provision an isolated Supabase project and ship a verified migration for private media, optimized RLS and indexes.
2. Prototype dynamic loading for `three` and `supabase` chunks and measure initial load against the current baseline.
3. Test two-tab editing with a real conflict and add a non-destructive warning/merge flow.
4. Complete visual quality review and gradient removal from the earlier audit.
5. Run Firefox/WebKit and physical mobile tests when the environment supports them.
