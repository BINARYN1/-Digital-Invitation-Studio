# Motion Design System

Date: 2026-12-24. Based on opening-experience resolver, template metadata and tests.

- Opening modes: `none`, `envelope`, `book`; video templates: 26; 3D presentation is template-specific and mapped by `resolveOpeningExperience`.
- Reduced motion: intro videos are not requested under reduced motion (Chromium test passes, 1→0); `ScrollScrubVideo` reads reduced-motion before first render.
- Motion uses shared reusable components and openings; no new animation library was added in this pass.
- Full per-template keyboard/touch/opening motion test across 211 templates: **NOT VERIFIED**. No new motion claims are made.
