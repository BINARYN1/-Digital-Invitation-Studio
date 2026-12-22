# Refactoring Report — Digital Invitation Studio

Date: 2026-12-22
Scope: architectural findings, refactoring needs, and controlled implementation plan for the engineering phase.

## 1. What was inspected

This report is based on reading the project’s architecture docs, the template system files, the core preview/video/experience modules, the Supabase and remote modules, the safe URL module, the image pipeline, the package manifest, and the project instructions.

It is not based on a full line-by-line review of every file. That would be too large for one engineering phase without deeper verification.

## 2. Architectural findings

### 2.1 Good foundations

- The preview layer is centralized in `src/lib/templates/preview.ts`.
- Video resolution is centralized in `src/lib/designs.ts`.
- Opening experiences are registered and resolved through a clear registry in `src/lib/opening-experiences.ts`.
- Template identity uses a recipe layer in `src/lib/templates/identity.ts`.
- There is a template config schema with validation in `src/lib/templates/config.ts`.
- Supabase client creation is guarded and restricted to publishable key usage.
- URL safety and image validation are implemented in dedicated modules.

### 2.2 Areas that need care

- Template data appears in more than one representation, which creates drift risk.
- The explicit video configuration list must be maintained as templates grow.
- Opening experience resolution is already layered and should stay readable.
- Editor state and persistence should stay understandable as the product grows.
- Cloud security depends on backend configuration that was not available to verify.

## 3. Refactoring priorities

### P1

- Make template registration rules explicit and keep catalog seeds and config schema aligned.
- Keep preview resolution, video mapping, and opening experience resolution consistent as templates grow.
- Preserve existing template ids and published invitation compatibility.

### P2

- Reduce drift between template representations.
- Keep the opening experience resolver readable.
- Keep editor state, autosave, and publishing flow understandable.

### P3

- Improve metadata consistency where wording is weak.
- Improve validation coverage for user-facing fields where needed.

### P4

- Minor naming and organization improvements that do not affect behavior.

## 4. Controlled implementation plan

If refactoring is done, it should follow this order:

1. Decide the primary template representation.
2. Align catalog seeds, config schema, and validation.
3. Keep preview and video resolution unchanged in behavior.
4. Add validation at registration time.
5. Confirm template ids and published invitation compatibility are preserved.
6. Run typecheck, tests, and production build.
7. Inspect catalog, template detail, editor preview, and public invitation rendering.

No destructive refactoring of template ids or published invitation behavior should happen without that plan.

## 5. What was not refactored in this phase

In this phase, the work was documentation and analysis, not code refactoring.

No template ids were changed. No public invitation behavior was changed. No editor behavior was changed.

## 6. Technical debt noted

Technical debt that remains includes:

- possible drift between template representations
- catalog maintenance at scale
- explicit video list upkeep
- opening resolver complexity
- editor state complexity at growth
- unverified cloud security configuration
- unverified dependency vulnerability status

These are real items to manage, but they are not justification for a rewrite at this point.

## 7. Refactoring verdict

The codebase does not need a rewrite. It needs disciplined, incremental improvements in template registration, consistency, validation, and documentation, while preserving template ids and published invitation compatibility.

The strongest engineering work here is to keep the existing centralized preview, explicit video mapping, and opening experience registry healthy as the catalog grows, rather than inventing a new architecture.

## 8. Remaining work

Remaining engineering work includes:

- clearer template registration rules
- alignment of template representations
- validation automation at registration time
- cloud security verification when credentials are available
- dependency vulnerability checks
- editor and state documentation updates if state grows further
