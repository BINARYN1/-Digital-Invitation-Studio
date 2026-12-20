---
name: production-readiness
description: Release gate for Digital Invitation Studio — verify typecheck/build/audits, secrets and Supabase safety, git hygiene, rollback checkpoints, performance/accessibility evidence, honest limitations and push confirmation. Use before committing, pushing or delivering a phase.
license: MIT
metadata:
  author: taklifnoma-studio
  version: "1.0"
---

# Production Readiness

Shipping means the app still builds, existing features still work, no secret
leaks, no unrelated user work is overwritten, and every claim is backed by an
executed check or an inspected screenshot.

## When to use

- Before every commit/push in this repo.
- Before a final delivery report or after a multi-phase repair.
- After touching auth, Supabase, publishing, editor persistence, RSVP, media
  uploads, routing or environment handling.
- When a tool/environment limits verification and the report must state
  limitations honestly.

## Step-by-step release gate

1. **Inspect the worktree before changes**
   ```bash
   git status --short
   git branch --show-current
   git log --oneline -5
   ```
   Know which modified/untracked files are pre-existing user work. In this repo
   the working tree has known unrelated files (`TemplateCard.tsx`,
   `Templates.tsx`, `template-5.css`, `i18n-pages.ts`, untracked
   `TemplatePreviewDialog.tsx`, `backup/`, `docs/qa/`, `bun.lock`). Do not
   overwrite or stage them unless the task explicitly includes them.
2. **Checkpoint** before risky refactoring: create/confirm a branch or commit
   at the current HEAD. Never rewrite history or force push.
3. **Secrets and env**
   - `.env` is gitignored; never read/print/commit its values.
   - `.env.example` may list variable names only.
   - Do not invent env vars or expose Supabase keys in code/logs/commits.
   - Check staged diff for `.env`, tokens, URLs with keys.
4. **Supabase/data safety**
   - Do not run destructive migrations or delete user rows without explicit
     approval and a verified backup.
   - Template rendering changes must not alter stored invitations or destroy
     user content on template switch (see `editor-state-audit.mjs`).
   - Media references (`media:<id>`, URLs) and published snapshots must stay
     readable.
5. **Run all real checks** (record exit codes/output):
   ```bash
   npm run typecheck
   npm run build
   bun scripts/template-identity-audit.mjs
   bun scripts/template-registry-audit.mjs
   bun scripts/video-opening-audit.mjs
   bun scripts/editor-state-audit.mjs
   ```
   Build warnings (large chunks) are reported, not hidden.
6. **Accessibility/performance evidence**
   - Verify reduced motion, keyboard focus, labels, contrast on changed UI.
   - Measure build sizes/requests before calling something optimized.
   - Use existing skills: `accessibility`, `performance-optimization`,
     `media-performance`, `visual-regression-testing`.
7. **Browser smoke on latest build** (see `visual-regression-testing`):
   gallery, detail, editor, public preview, mobile/desktop; check console,
   failed requests, video presence/duplication, overflow.
8. **Review staged diff**:
   ```bash
   git add <explicit files only>
   git diff --cached --stat
   git diff --cached --check
   git status --short
   ```
   Confirm no unrelated file, no generated `dist`, no temp QA files, no `.env*`
   (except `.env.example` if intentionally changed).
9. **Commit with a focused message and footer**:
   ```bash
   git commit -m "Repair invitation video openings, GSAP motion and template rendering" -m "..." -m "🤖 Generated with Freebuff" -m "Co-Authored-By: Freebuff <noreply@freebuff.com>"
   ```
   (Use the HEREDOC/commit style required by the project/tool instructions.)
10. **Push without force**:
    ```bash
    git push origin main
    ```
    Check the exit code and output. If authentication/network fails, report the
    real error, keep local commits, and do not claim the push succeeded.
11. **Final report** must include:
    - problems found and fixed, architecture changes, templates/videos/openings
      repaired, GSAP/editor/public/responsive/performance changes;
    - skills created and existing skills preserved;
    - commands/tests actually executed with real results;
    - build result and measured sizes;
    - remaining limitations (3D headless warnings, SPA SEO, unused WebM,
      environment limits, untested devices, etc.);
    - commit hashes and push status (confirmed or failed with reason).

## Code examples

### Safe staging

```bash
# Stage only files that belong to this change
git add AGENTS.md docs/ src/lib/designs.ts src/lib/video-mapping.ts \
  src/components/experience/ src/components/three/CurtainReveal.tsx \
  src/styles/opening-film.css scripts/*.mjs .agents/skills/
git diff --cached --name-only
git diff --cached --check
```

### Secret/artifact check

```bash
git diff --cached --name-only | grep -E '(^|/)\.env($|\.)|node_modules|^dist/|\.tsbuildinfo$|bun\.lock$' && echo 'BLOCKED: remove these from the commit' || true
```

### Honest push report

```bash
git push origin main > /tmp/push.log 2>&1
code=$?
tail -5 /tmp/push.log
echo "push exit=$code"
```

If `code != 0`, write: "Push failed: <reason from log>. Local commits remain at
<hashes>." Do not retry with `--force`.

## Common failure cases

| Failure | Consequence | Fix |
|---|---|---|
| `git add .` with dirty worktree | Commits unrelated user changes | Add explicit intended paths only |
| Committing `.env` / keys / secrets | Security incident | Keep `.env*` ignored; scan staged files |
| Claiming tests passed without running | False confidence | Run commands; report real results and failures |
| Hiding build warnings/errors | Broken production | Report real output; fix causes |
| Force push or history rewrite | Loses remote/user work | Never force push; preserve local commits and report |
| Destructive Supabase migration without backup | Data loss | Verify impact, back up, get approval |
| Testing old `dist` | False visual result | Rebuild before browser QA |
| Reporting "pushed" after failed auth/network | Misleading status | Report failure reason + local hashes |
| Ignoring pre-existing dirty files | User work overwritten | Preserve and exclude unless in scope |
| Large media added without measurement | Slow loads/repo bloat | Check size/perf; document reason |

## Testing requirements

- All four repo audit scripts plus typecheck/build.
- Browser smoke on the latest build (at least one public invitation, gallery,
  detail, editor, mobile width).
- `git diff --cached --check` clean.
- Secret/artifact scan of staged files.
- For any claim of performance improvement: before/after numbers.

## Completion checklist

- [ ] Worktree inspected; unrelated changes identified and preserved.
- [ ] Safe checkpoint/branch exists before risky work.
- [ ] No secrets, `.env`, tokens or credentials in diff/logs/commits.
- [ ] Supabase/data changes are non-destructive or approved with backup.
- [ ] `npm run typecheck` passed.
- [ ] `npm run build` passed (result + sizes recorded).
- [ ] Template identity, registry, video/opening and editor-state audits passed
      (or failures reported honestly).
- [ ] Browser visual checks performed on latest build; limitations listed.
- [ ] Only intended files staged; diff check clean.
- [ ] Commit created with clear message; push attempted with no force; real push
      status and commit hashes reported.

## References

- `.agents/skills/template-rendering-qa/SKILL.md`
- `.agents/skills/visual-regression-testing/SKILL.md`
- `.agents/skills/media-performance/SKILL.md`
- `.agents/skills/accessibility/SKILL.md`
- `.agents/skills/performance-optimization/SKILL.md`
- `docs/ARCHITECTURE-OVERVIEW.md`, `docs/DEVELOPMENT-SKILLS.md`
