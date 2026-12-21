---
name: production-release-engineering
description: Apply build, testing, Git and release verification rules.
---

# Production Release Engineering

## Purpose

Use this skill to ensure every release meets quality standards before publishing.

## When to Use

- Before every production release.
- As a final verification gate.
- When preparing a commit and push.
- Before marking work as "complete".

## Build and Test Checklist

### TypeScript

- [ ] `npm run typecheck` — 0 errors.
- [ ] No `any` types where specific types suffice.
- [ ] All imports resolve correctly.
- [ ] Template IDs remain as strings (not numbers).

### Production Build

- [ ] `npm run build` — success.
- [ ] Bundle size reasonable (main < 200 kB gzip).
- [ ] Three.js chunk lazy-loaded.
- [ ] No console errors during build.
- [ ] All assets optimize correctly.

### Automated Tests

- [ ] `bun scripts/template-identity-audit.mjs` — 211/211 unique.
- [ ] `bun scripts/template-registry-audit.mjs` — valid.
- [ ] `bun scripts/video-opening-audit.mjs` — 26 video, 185 image, 8 assets, no duplicates.
- [ ] `bun scripts/editor-state-audit.mjs` — 211×211 pairs, host data preserved.
- [ ] `bun test tests/product-audits.test.ts` — 6/6 pass, 666 expect() calls.

### Manual QA

- [ ] TypeScript typecheck passes.
- [ ] Production build succeeds.
- [ ] All audit scripts pass.
- [ ] Type checks: 0 errors.
- [ ] Build: success in ~15s.
- [ ] Template identity: 211/211 unique.
- [ ] Template registry: valid.
- [ ] Video/opening: 26 video, 185 image, 8 assets, no duplicates.
- [ ] Editor state: 211×211, host data preserved.
- [ ] Product tests: 6/6 pass.
- [ ] Mobile viewport tested (360, 375, 390, 430).
- [ ] No horizontal scroll at any viewport.
- [ ] Tap targets ≥ 44×44px.
- [ ] Skip button works.
- [ ] Reduced motion respected.
- [ ] Media not autoplayed on mobile.
- [ ] Focus ring visible.
- [ ] Contrast ≥ 4.5:1 for normal text.

### Git Workflow

- [ ] Git status shows only intended changes.
- [ ] Pre-existing unrelated user changes left unstaged.
- [ ] No `.env` secrets in commits.
- [ ] Commit message meaningful (not empty, not WIP).
- [ ] Commit footer present:
  `🤖 Generated with Freebuff`
  `Co-Authored-By: Freebuff <noreply@freebuff.com>`
- [ ] Push to `origin main` successful.
- [ ] No force push.
- [ ] Remote URL is the actual configured remote.
- [ ] Push status confirmed (exit code 0).

### Release Readiness

- [ ] All 211 templates have direction assigned.
- [ ] All templates render at 390px and 1440px.
- [ ] Contrast ≥ 4.5:1 for normal text.
- [ ] Uzbek characters (O‘, G‘) render correctly.
- [ ] Skip button works on all templates.
- [ ] Reduced-motion fallback works on all templates.
- [ ] Mobile composition follows direction mobile rules.
- [ ] Video integration matches direction spec.
- [ ] No broken imports or paths.
- [ ] All media has correct mappings.
- [ ] Agent skills complete (56 skills in `.agents/skills/`).
- [ ] All 19 docs files present in `docs/`.
- [ ] Documentation describes real implementation, not planned features.
- [ ] No decorative gradients on new CSS (per project rule).
- [ ] Design system consistent across templates.

### If Any Check Fails

- Fix the cause.
- Re-run the check.
- Do not weaken assertions or hide errors.
- Do not disable TypeScript checks or weaken lint rules.
- Do not claim success without verification.

## Git Commands

### Standard Commit

```bash
git add <intended-files-only>
git commit -m "$(cat <<'EOF'
feat: describe the change

🤖 Generated with Freebuff
Co-Authored-By: Freebuff <noreply@freebuff.com>
EOF
)"
```

### Push

```bash
git push origin main
```

### Verify Push

```bash
git log --oneline origin/main -1
# Confirm the commit appears.
# Confirm exit code was 0.
```

## Related Skills

- `product-ux-engineering`: User journey and UX consistency.
- `creative-art-direction`: Verify direction across templates.
- `advanced-typography`: Verify typography and language.
- `media-asset-engineering`: Verify media mappings.
- `responsive-quality-assurance`: Test viewports and mobile.
- `production-product-qa`: Final verification gate.
