# Video, Opening Experience & GSAP — Root-Cause Report

Date: 2026-12-21
Scope: invitation rendering architecture (`InvitationPublic`, `InvitationExperience`, `CinematicIntro`,
`InvitationOpener`, `CinematicOpening`, `ScrollFilm`, `TemplatePreview`, `TemplateDetail`, `Editor`),
video resolvers (`designs.ts`, `cinematic.ts`, `templates/preview.ts`) and the video assets in
`public/media`, `public/posters`, `public/images/cinematic`.

## 1. Evidence gathered

- Read the public flow: `PublicInvitationPage` → `CinematicIntro` → `InvitationOpener` →
  `InvitationExperience` → `CinematicOpening` + section blocks + `ScrollFilm` + `xp-foot`.
- Read the catalogue flow: `TemplateCard` → `TemplatePreview`; `TemplateDetail` → `InvitationCanvas`
  or `InvitationExperience embedded`; `Editor` → `InvitationCanvas` and media form.
- Read the resolvers: `resolveVideoDesign`, `resolveCinematic`, `previewVisual`, `resolveOpening`,
  `recipeForTemplateId`, `familyOfTemplate`.
- Inspected every video frame-by-frame with headless Chrome (no ffmpeg on this machine):
  metadata, first/middle/last frames, contact sheets saved to temp. Full table is in
  `docs/VIDEO-ASSET-MAPPING.md`.
- Reproduced the flow in Chrome (Playwright) at desktop and phone widths.

## 2. Root causes

### RC-1 — The video at the bottom is a second, separate film section

`InvitationExperience` builds `blocks.film` from `design.film?.src`. When the host has uploaded a
film in the editor, `ScrollFilm` is mounted as the `film` section. `blueprint.ts` keeps `film`
before `rsvp` near the end of every layout order (`orderFor` inserts it before `rsvp`), so the
uploaded video appears at the bottom of the page.

At the same time the hero (`CinematicOpening`) never reads `design.film.src`. `previewVisual`
only reads `design.cinematic` overrides and the family/universal film. The two paths are
disconnected: a host-uploaded film is shown only at the bottom, while the top hero plays a
different (template/family or universal) film. This is both the "video at the bottom" bug and a
duplicate/unrelated-video bug. `duplicateHeroFilm` only catches the case where the uploaded URL is
byte-identical to the hero URL, which is rare because uploaded files are new URLs.

### RC-2 — Every template is forced onto a video, and the fallback is arbitrary

- `previewVisual` sends every template that is **not** a film family to the universal cinematic
  film (`/media/intro-desktop.mp4` / `/media/intro-mobile.mp4`). 203 templates therefore open with
  the same film regardless of their art direction.
- `resolveVideoDesign` assigns films to non-family templates by layout (`BY_LAYOUT`) and then by a
  hash of the template id (`VIDEO_DESIGNS[hash % 7]`). The value is used for `data-film` and was
  designed as a "one film per template" fallback. Hash-based assignment cannot match visual
  identity and can change only if the id changes.
- Templates with no matching film are not allowed to stay image-based. The requirement is the
  opposite: only explicitly mapped templates should use a video.

### RC-3 — Desktop and mobile "universal" films are different scenes, presented with one poster

Frame inspection shows:

- `/media/intro-desktop.mp4`: 1280×720, 7.93 s — **daytime garden path** framed by white curtains,
  flowers and lanterns, golden light; no people.
- `/media/intro-mobile.mp4`: 720×1280, 7.93 s — **night garden path** framed by curtains, white
  flowers, lanterns, butterflies and full moon; no people.
- `/media/intro-desktop.webm`: 1280×720, duration metadata missing — **different film**: courtyard
  terrace set for a wedding dinner, then a couple walking under a floral arch. It is not a WebM
  encode of the MP4.

So the files are not "the same take" as `cinematic.ts` claims. They also share a single poster
(`/images/cinematic/scene-couple.jpg`, 1392×752) that matches neither first frame. `intro-desktop.webm`
is a different scene and should not be used as a codec fallback for the MP4.

### RC-4 — One portrait mount crops landscape films and hides editor previews

`CinematicOpening` renders one fixed `co__mount` with `aspect-ratio: 9 / 16` and `object-fit:
cover` for every template and viewport. Consequences:

- On desktop, the 16:9 `intro-desktop.mp4` is cropped to a 9:16 column; the main subject (garden
  path, curtains, flower beds) is cut off.
- `still = reduced || embedded || failed || saveData` disables the `<video>` whenever the
  experience is embedded. The **Template detail → Experience tab therefore never shows the film**,
  while the public page does. Gallery preview for non-family templates shows the canvas only, so
  the catalogue, detail and public page disagree about whether a template is a video template.
- A single mount composition is used for every film. An envelope film, a floral film, a portrait
  film and a landscape film need different frames and crops.

### RC-5 — Opening, video and invitation content are three disconnected stages

Public flow today:

1. `CinematicIntro` — poster image, with `previewVisual.poster`. No video.
2. `InvitationOpener` — 3D envelope/book or CSS 2D reveal. No film.
3. `InvitationExperience` — `CinematicOpening` (scroll-scrubbed film hero) then sections.

Problems:

- The poster on the cover does not show the film. The film only appears **after** the cover and
  the 3D/2D opener are finished, so the opening animation is not built around the film.
- `CinematicOpening` is a manual `scroll` listener that sets `video.currentTime` and CSS custom
  properties; text reveal is pure CSS transitions (`.co--r1`, `.co--r2`, `.co--r3`).
  `CurtainReveal` is CSS transitions + `setTimeout`. `CinematicIntro` has no motion code.
  GSAP exists in `package.json` and is used by `useCinematicScroll` (sections) and by the unused
  `CinematicInvitation`, but not by the opening experience.
- No single clock/context spans cover → opener → film → letter. `InvitationExperience` has only
  `reveal` and `active` props from `useCinematicSequence`; the 2D/3D opener and the film hero do
  not share a transition.

### RC-6 — Opening variety is limited and partly accidental

`resolveOpening` returns `book | envelope | curtain | floral | garden | plain`. The recipe builds
2D openings by cycling `OPENINGS_2D` by index, and `CurtainReveal` renders the same markup for
curtain/floral/garden. There is no typed opening experience for royal, editorial, vintage, minimal
or glass art direction, and no per-experience GSAP timeline. Identity is therefore carried mostly
by palette and layout, not by the opening motion.

### RC-7 — Preview/public and state consistency gaps

- `TemplatePreview` has a separate film-family branch (`familyOfTemplate`) driven by
  `tplp__film`/`TemplatePreviewDialog`; non-family video templates cannot show film posters.
- `TemplatePreviewDialog` toggles `showFilm` but does not pass it to `TemplatePreview` or render a
  film; the button only changes its own label.
- `TemplateCard` computes `videoFamilyOf`, `TemplateDetail` computes `siblings` from it and
  `TCard` shows the Video badge only for families; the source of truth is split across files.
- `CinematicIntro` and `InvitationOpener` are mounted without keys tied to the invitation/template.
  Internal state (`failed`, `filmReady`, `source`, `opening`, pending timers) can survive a
  template switch. `InvitationExperience` is keyed, but it receives `visual` from `previewVisual`
  which still falls back to the universal film.
- `Editor` film upload stores `design.film` and previews it in the media tab, but the actual
  invitation preview never uses it in the opening hero (see RC-1).

### RC-8 — CSS/stacking context and asset risks

- `.xp--film` is applied to every invitation (class name is historical, not a film flag). It sets
  `overflow-x: clip` and styles `.cine` blocks; those selectors do not affect `.co` except for
  background rules. The bottom film is not a CSS misposition: it is the explicit `ScrollFilm`
  block in the section list.
- `.co__frame` has `background: #14110e` and the video fades in only after `loadeddata`; if a
  video fails before the poster paints, or when `embedded` disables the video, the mount can show
  an empty dark box. Poster is rendered under the film, but `filmReady` state is not reset when
  `embedded`/`still` changes.
- `poster` for the mobile universal film is a landscape image (`scene-couple.jpg`), so the first
  painted frame can crop or jump when swapped for the portrait video.
- `resolveVideoDesign` uses `phoneN.mp4` for both desktop and mobile in the family branch, but
  `CinematicOpening` still applies the fixed 9:16 mount to all templates.

## 3. Fix strategy (mapped to phases)

1. **Explicit typed configuration** — new `src/lib/video-mapping.ts` + rewrite `src/lib/designs.ts`:
   - `VideoAssetId` for the 8 usable films (`swanGarden`, `starryNight`, `ivoryBotanical`,
     `blushEnvelope`, `floralBirds`, `pinkOval`, `ivoryArch`, `gardenPath`).
   - `VIDEO_ASSETS`: real desktop/mobile sources, posters, aspect ratios, overlay, playback.
   - `VIDEO_TEMPLATE_CONFIGS`: explicit `Record<templateId, config>` for the 21 film-family
     templates (`video-wedding-1..7` + 14 named variations) plus `cinematic-1..3` and
     `cinematic-new-1..2`. No layout or hash fallback.
   - `resolveInvitationVideo(invitation)`: one resolver used by gallery, detail, editor preview,
     public page and opening. Host overrides (`design.film`, `design.cinematic`) are explicit and
     become the opening film; `cinematic.enabled === false` keeps the template image-based.
   - Templates with no mapping are image-based; no forced video.
2. **Opening experience system** — new `src/lib/opening-experiences.ts`: typed experience ids
   (`floral`, `royal`, `botanical`, `cinematic`, `editorial`, `vintage`, `minimal`, `book`,
   `envelope`, `glass`) with label, note, motion preset and scene mapping. Explicit style/template
   resolution with no hash.
3. **GSAP motion layer** — new `src/lib/motion.ts` + GSAP timelines in `CinematicOpening`,
   `CinematicIntro`, `CurtainReveal`, `InvitationExperience`; `gsap.context()`, `gsap.matchMedia()`,
   `ScrollTrigger` only where it belongs, reduced-motion bailout, full cleanup.
4. **One video location** — host-uploaded film becomes the opening hero film; the generic bottom
   `film` block is removed from `visible` unless a template explicitly marks a separate scroll
   film. `ScrollFilm` stays as a deliberate component for such templates. Hero video is shown in
   editor/detail previews as well as public pages.
5. **Template-specific video compositions** — the hero component renders a finite set of typed
   compositions (`full`, `portrait`, `editorial`, `arch`, `envelope`, `glass`), driven by the
   resolved config, with correct aspect ratio and `object-position`.
6. **Preview consistency and state reset** — previews read the same resolver; components are
   keyed by invitation/template; stale video/source/failed state resets on change; detail facts
   show film and opening experience; gallery film poster uses the mapped asset.
7. **Docs, skills, tests, visual QA** — asset mapping doc, four new project skills
   (`.agents/skills/*`), `docs/DEVELOPMENT-SKILLS.md`, project agent instructions,
   automated resolver/mapping tests, typecheck/build/identity audit, Playwright screenshots at
   six widths.

## 4. Assets verified before changes

- `public/media/intro-desktop.mp4` — 1280×720, 7.93 s, garden path (day).
- `public/media/intro-mobile.mp4` — 720×1280, 7.93 s, garden path (night).
- `public/media/intro-desktop.webm` — 1280×720, no duration metadata, courtyard → couple (different
  film from the MP4). Not used as a fallback.
- `public/media/phones/phone1..7.mp4` — portrait films matching the seven `/posters/*.jpg` files.
- New posters generated from real first frames: `public/posters/garden-path-desktop.jpg`,
  `public/posters/garden-path-mobile.jpg`. Existing posters and videos were not replaced.
