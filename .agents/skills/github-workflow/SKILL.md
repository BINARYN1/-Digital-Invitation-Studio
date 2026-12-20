---
name: github-workflow
description: Manage Git checkpoints, meaningful commits and safe pushes without overwriting unrelated user changes.
---

# GitHub Workflow

## Purpose

Use this skill before and after implementation work.

## When to use

- Starting a large change.
- Before committing.
- Before pushing.
- Reviewing a diff.
- Reporting final status.

## Project rules

- Inspect `git status --short` first.
- Identify pre-existing user changes and do not overwrite them.
- Do not stage `.env`, secrets, `backup/`, `bun.lock` or unrelated generated
  files unless the user asks.
- Stage only files that belong to the current change.
- Use meaningful commit messages.
- End commit messages with:
  - `🤖 Generated with Freebuff`
  - `Co-Authored-By: Freebuff <noreply@freebuff.com>`
- Never force-push.
- Never rewrite remote history.
- Report the exact push result.

## Common mistakes

- Running `git add .` and including unrelated files.
- Committing `.env`.
- Force-pushing after a failed push.
- Claiming a push succeeded without checking the exit code.

## Validation checklist

- [ ] Intended files are staged.
- [ ] Unrelated files are not staged.
- [ ] No secrets are staged.
- [ ] Commit message is meaningful.
- [ ] Push exit code is checked.
- [ ] Final report includes hashes and push status.
