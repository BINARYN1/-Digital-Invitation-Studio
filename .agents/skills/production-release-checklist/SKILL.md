---
name: production-release-checklist
description: Complete release checklist for Digital Invitation Studio.
---

# Production Release Checklist

## Purpose

Use this skill as a final gate before releasing Digital Invitation Studio.

## When to use

- Before every production release.
- Before pushing to GitHub main.
- As a release gatekeeper.

## Project rules

All items must pass before a release is considered complete:

### Code quality
- [ ] `npm run typecheck` passes with 0 errors.
- [ ] `npm run build` passes.
- [ ] Lint checks pass (configured or manual review).
- [ ] No `// @ts-ignore` or `// @ts-nocheck` comments.

### Template and media
- [ ] All 211 templates have unique IDs.
- [ ] Template identity audit passes: 211/211 unique.
- [ ] Template registry audit passes.
- [ ] Video opening audit passes: 26 video, 185 image, 8 assets.
- [ ] Media asset validation passes.
- [ ] Every video template has a matching poster.
- [ ] No image template makes a video request.

### Skills and documentation
- [ ] All 22 project skills exist in `.agents/skills/`.
- [ ] `AGENTS.md` is current.
- [ ] All QA reports exist in `docs/`:
  - QA-MASTER-REPORT.md
  - TEMPLATE-REGRESSION-REPORT.md
  - MEDIA-VALIDATION-REPORT.md
  - RESPONSIVE-QA-REPORT.md
  - PERFORMANCE-REPORT.md
  - SECURITY-REPORT.md

### Git and push
- [ ] `git status --short` shows only intended changes.
- [ ] No `.env`, secrets, `backup/`, `bun.lock` staged.
- [ ] Commit messages follow convention:
  - `🤖 Generated with Freebuff`
  - `Co-Authored-By: Freebuff <noreply@freebuff.com>`
- [ ] Push to `origin main` succeeds.
- [ ] No force push.

### Final verification
- [ ] All tests pass: `bun test tests/product-audits.test.ts`.
- [ ] Representative templates checked at 390px and 1440px.
- [ ] Browser checks: no horizontal overflow, videos in hero, posters loaded.

## Common mistakes

- Claiming a push succeeded without checking the exit code.
- Forgetting to update `AGENTS.md`.
- Not running all template audits.
- Leaving `.env` or secrets staged.
- Force-pushing after a failed attempt.

## Final gate

Do not release unless every item above is checked.
