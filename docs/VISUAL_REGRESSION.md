# Visual Regression

Date: 2026-12-24.

Existing Playwright Chromium checks cover key journeys, mobile/desktop behavior and long-content overflow. Existing earlier report is `docs/VISUAL_REGRESSION.md`.

This pass did **not** capture or compare new before/after screenshots for template previews, opening animations or 211 templates. Therefore screenshot-based visual regression is **NOT VERIFIED**, and no visual quality score is assigned. No screenshot-based pass may be claimed until a reviewer captures and inspects them.

Recommended workflow: run `npm run test:e2e` for functional baseline, then capture representative previews at 320/390/768/1440, store outside version control unless approved, compare manually, and document diffs.
