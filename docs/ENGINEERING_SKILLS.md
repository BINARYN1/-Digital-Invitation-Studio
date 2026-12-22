# Engineering Skills — Digital Invitation Studio

Date: 2026-12-22
Scope: engineering-relevant skills known to the project, the enabled workspace skills, and their actual use.

## 1. Purpose

This document records the engineering skill ecosystem used for Phase 01–18 work. It lists:

- enabled workspace skills
- project-local skill directory referenced by the project instructions
- engineering capabilities that were actually usable in this environment
- capabilities that were not available

It does not invent skills or pretend unavailable tools were installed.

## 2. Enabled workspace skills

The workspace skill manager listed these enabled skills:

- `visual-product-auditor`
- `website-research-browser-expert`
- `video-reference-analyst`
- `qa-performance-engineer`
- `fullstack-supabase-expert`
- `premium-ui-ux-designer`
- `threejs-3d-web-expert`
- `react-typescript-expert`
- `seo-structured-data`
- `product-manager-saas`
- `github-repository-research`

## 3. Project-local skill directory

The project instructions in `AGENTS.md` reference a large local skill directory at `.agents/skills/`. That directory is intended to guide edits for specific areas such as motion, video, template art direction, editor engineering, security, accessibility, performance, and template release work.

These are project instructions, not external marketplaces. They describe how the project expects future edits to be performed for specific domains.

## 4. Skills used for engineering work

The following enabled skills were used for the engineering work in this phase:

- `react-typescript-expert` — React and TypeScript quality, safe changes, type discipline.
- `github-repository-research` — dependency/adoptability review discipline, security and supply-chain awareness, and change management.
- `qa-performance-engineer` — verification approach, honest limits, and performance/security review discipline.
- `fullstack-supabase-expert` — understanding of Supabase auth, storage, RLS, and backend gaps.
- `threejs-3d-web-expert` — understanding of Three.js/React Three Fiber usage, cleanup, and mobile performance limits.

These skills were available and read as instructions. They were used as guidance for what to inspect and how to document findings.

Skills referenced by `AGENTS.md` were treated as local guidance for specific domains. They were not separately installed or enabled from the workspace skill manager in this phase.

## 5. Engineering capabilities available in this environment

### 5.1 Source inspection

The full source tree, docs, scripts, Supabase migrations, and existing tests could be inspected directly.

### 5.2 Type checking and build

The project provides `npm run typecheck` and `npm run build`. These were used as verification gates.

### 5.3 Existing test runner

The project has a test entry used via `bun test tests/product-audits.test.ts`. Additional unit suites were not added in this phase.

### 5.4 Browser inspection

A local dev server and local Chromium preview could be used to inspect the running app.

### 5.5 Existing project scripts

The repository includes scripts for template identity audit, template registry audit, video opening audit, and editor state audit, as listed in `AGENTS.md`.

## 6. Engineering capabilities not available

The following were not available in this phase:

- live Supabase credentials and a live authenticated backend
- real mobile device testing
- a preview tab that exposes animation or audio visibility
- a CI/CD runner execution environment beyond inspecting the existing workflow files
- the ability to install new skills beyond already-enabled ones
- any new dependency installation without explicit verification

## 7. Skills not used as direct implementation tools in this phase

The following enabled skills were available but not used as direct implementation engines in this engineering phase:

- `visual-product-auditor`
- `website-research-browser-expert`
- `video-reference-analyst`
- `premium-ui-ux-designer`
- `product-manager-saas`
- `seo-structured-data`

They were still useful as background context for what the product can and cannot do, and for the limits that must appear in engineering reports.

## 8. How this document is used

This document is the engineering skill base for the later architecture, template system, TypeScript, performance, dependency, security, database, scalability, and refactoring docs. Those docs reference it when they describe which skills informed a finding and which findings are code-only versus observed.
