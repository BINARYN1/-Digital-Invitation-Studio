---
name: template-rendering-qa
description: Verify that every Digital Invitation Studio template renders its own ID, palette, film, poster, opening experience and content across gallery, detail, editor preview, public/published invitation and mobile/desktop/tablet; run typecheck, build, audits and browser checks. Use before declaring any template-rendering change complete.
license: MIT
metadata:
  author: taklifnoma-studio
  version: "1.0"
---

# Template Rendering QA

A change to template rendering is complete only when the **same template**
gives the **same visual truth** in every surface and no previous template's
state leaks into a new selection.

## When to use

- After changing `designs.ts`, `video-mapping.ts`, `opening-experiences.ts`,
  `openings.ts`, `templates/preview.ts`, `templates/identity.ts`,
  `CinematicIntro/Opening/Experience`, `InvitationPublic`, `TemplatePreview`,
  `TemplateCard` or `TemplateDetail`.
- Before every commit that touches invitation rendering.
- When a bug is reported on a specific surface (gallery, detail, editor
  preview, public opening, published page).

## Surfaces that must agree

| Surface | Entry | Must use |
|---|---|---|
| Gallery card / dialog | `TemplatePreview` (+ dialog) | Same resolver and poster as guest page |
| Template detail | `TemplateDetail` facts + card/3D/experience tabs | Same opening meta, film info, preview |
| Editor preview | `Editor` canvas + preview link (`/i/<slug>?preview=1`) | Same film config on the public preview link |
| Public cover | `CinematicIntro` | `resolveInvitationVideo` film/poster |
| Public opener | `InvitationOpener` / `CurtainReveal` | `resolveOpening` scene + `resolveOpeningExperience` motion |
| Public hero | `CinematicOpening` | `resolveInvitationVideo` + composition/experience |
| Published page | same public route without preview | Same as public |

## Automated checks (actually run them)

```bash
npm run typecheck
npm run build
bun scripts/template-identity-audit.mjs
bun scripts/video-opening-audit.mjs
```

`scripts/video-opening-audit.mjs` checks:

- 211 unique template IDs and names (identity audit covers names).
- 26 video-enabled templates: 21 film-family + `cinematic-1..3` +
  `cinematic-new-1..2`; every asset/poster file exists on disk.
- No unrelated films share a poster; no film uses `scene-couple.jpg`.
- Every family template maps to its own family film; every cinematic template
  has the intended film.
- All 185 non-family/non-cinematic templates resolve `hasVideo: false`
  (no hash/layout fallback, no forced film).
- Resolved template fields (sources, posters, composition, overlay, typography,
  playback, opening experience, fallback) match the explicit config.
- `cinematic.enabled === false` disables the film; host film overrides become
  the opening hero film; fallback poster is present.
- `resolveScrollFilm` returns `null` for every invitation with a film (no
  duplicate bottom `ScrollFilm`); all 211 templates have no unexpected scroll
  film.
- Opening resolver returns valid scenes/experiences; all 10 experiences are
  represented; `previewOpening` / `openingMeta` match `resolveOpening`.
- `previewVisual` equals `resolveInvitationVideo` for every template and
  changing guest content does not alter the visual mapping.

If you add a new invariant, add it to the script and run it — do not claim a
check passed without executing it.

## Template ID validation

- Never invent or rename template IDs when fixing visuals; they are persisted in
  invitations and URLs.
- If a config references an ID not present in `TEMPLATES`, the audit fails.
- Family IDs are `video-wedding-<1..7>-<variation>`; legacy IDs are
  `video-wedding-1..7`; cinematic IDs are `cinematic-1..3` and
  `cinematic-new-1..2`. Confirm with:

```bash
bun -e "import { TEMPLATES } from './src/lib/templates/catalog.ts'; console.log(TEMPLATES.filter(t => /^video-wedding|^cinematic/.test(t.id)).map(t => t.id))"
```

## State reset checks when switching templates

1. Gallery/detail: open template A, then B, then back to A. Poster, film badge,
   opening label, 3D scene and experience tab must match each template.
2. Public: open `/i/<slug>?preview=1` for two different invitations in the same
   browser. Cover film, opener scene and hero composition must not linger from
   the previous invitation. Components are keyed by template/id; `InvitationExperience`,
   `CinematicOpening`, `CinematicIntro` and `InvitationOpener` reset state on key change.
3. Editor: change template in the editor; preview canvas remounts by
   `draft.id:draft.templateId:draft.design.layout`; verify hero video state
   resets after reload/preview.
4. Reduced motion: emulate `prefers-reduced-motion: reduce`; cover and hero
   show posters only, text is visible without animation, no video request/seek.

## Browser / visual QA

Use Chrome via Playwright (repo has Bun; `playwright-core` can be used from a
temp folder outside the repo) or manual Chrome. Do not commit temporary test
scripts or screenshots unless the task asks for them.

Check at widths **360, 390, 430, 768, 1024, 1440**:

- Cover (poster or video), opener, hero (film/poster placement), transition to
  letter, and page bottom.
- The film appears once in the opening/hero — never as a duplicated bottom
  section.
- No horizontal overflow (`document.documentElement.scrollWidth <= innerWidth`).
- Correct aspect ratio/object-fit; portrait film not stretched; desktop 16:9
  film shown as `editorial`/`full`, not in a 9:16 slot.
- Text readable over film; overlay/scrim adequate.
- No broken posters (`naturalWidth > 0`), no black first frame, no broken video
  icon, no console errors or failed media requests.
- Video pauses when scrolled out of view or tab hidden; scrub playhead follows
  scroll; reduced motion shows poster.
- Gallery poster/film badge matches the template's detail and public opening.
- Existing functions preserved: RSVP, maps, music, gallery viewer, 3D tabs,
  editor save/upload, publish/share.

Minimal Playwright probe pattern (run from temp folder, not repo):

```js
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
const errors = [];
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
page.on('pageerror', (e) => errors.push(String(e)));
await page.goto('http://127.0.0.1:4173/i/<slug>?preview=1', { waitUntil: 'networkidle' });
// click open → wait for opener → skip/complete → wait for .co
const state = await page.evaluate(() => {
  const co = document.querySelector('.co');
  const video = co?.querySelector('video');
  return {
    videoInsideHero: Boolean(video),
    bottomVideos: [...document.querySelectorAll('.xp-film video, .cine video')].length,
    overflow: document.documentElement.scrollWidth - innerWidth,
    hero: co && { composition: co.dataset.composition, video: co.dataset.video, playback: co.dataset.playback },
    posterOk: [...document.querySelectorAll('.co__poster')].every((img) => img.naturalWidth > 0),
    videoReady: video ? video.readyState : null,
  };
});
```

## Common mistakes

| Mistake | Fix |
|---|---|
| Trusting `npm run build` alone as visual proof | Build verifies compile only; run browser checks at required widths. |
| Testing only one template | Check at least one template per family + 2 cinematic + 2 image-based non-video templates (e.g. a royal and a vintage). |
| Checking a static canvas preview and assuming the guest hero matches | Open the public preview link and inspect `.co`. |
| Marking a test passed without executing it | Report only commands actually run and their real output. |
| Ignoring pre-existing dirty files | Do not stage unrelated user changes (`TemplateCard.tsx`, `Templates.tsx`, `template-5.css`, `i18n-pages.ts`, untracked dialog/bak files unless explicitly part of the task). |
| Forgetting reduced motion and mobile | Emulate both; phone composition uses portrait source/poster and mobile layout. |

## Verification checklist

- [ ] `npm run typecheck` passed.
- [ ] `npm run build` passed.
- [ ] `bun scripts/template-identity-audit.mjs` passed (211 unique signatures).
- [ ] `bun scripts/video-opening-audit.mjs` passed.
- [ ] Gallery, detail, editor preview link, public and published pages agree.
- [ ] Opening → content transition is continuous; film not duplicated at bottom.
- [ ] 360/390/430/768/1024/1440 checked for overflow, crop, readability.
- [ ] Console/network/media errors checked.
- [ ] Reduced motion and data saver checked.
- [ ] Existing auth/RSVP/maps/music/3D/template flows untouched or smoke-checked.
- [ ] Git diff reviewed; only intended files staged.

## References

- `scripts/template-identity-audit.mjs`
- `scripts/video-opening-audit.mjs`
- `docs/VIDEO-ASSET-MAPPING.md`
- `docs/DEVELOPMENT-SKILLS.md`
- `.agents/skills/accessibility/SKILL.md`
- `.agents/skills/performance-optimization/SKILL.md`
- `.agents/skills/vercel-react-best-practices/SKILL.md`
