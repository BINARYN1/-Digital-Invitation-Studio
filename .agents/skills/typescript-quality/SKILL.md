---
name: typescript-quality
description: Keep Digital Invitation Studio type-safe: strict TypeScript, no disabled checks, and clean build proof before every change is accepted.
---

# TypeScript Quality

## Purpose

Use this skill before changing any React, data model, Supabase mapping, template
registry, editor state, or rendering code. Its job is to keep `tsc -b` passing
without weakening the compiler.

## When to use

- Adding a template, layout, palette, font, style, opening experience or
  composition.
- Changing `InvitationData`, `Template`, `VisualTemplate`, RSVP, guest, or
  publish state.
- Editing Supabase result mapping in `src/lib/remote.ts` or `src/lib/account.ts`.
- Fixing a build or editor error.
- Before every commit.

## Project rules

- Run `npm run typecheck` and `npm run build`, not only one file.
- Never add `// @ts-ignore`, `// @ts-nocheck`, or disable strict mode.
- Never replace a real type with `any` to make an error disappear. Use a precise
  type or a documented `unknown` plus a guard.
- Keep shared domain types in `src/lib/types.ts` and template identity in
  `src/lib/templates/*`.
- Treat template IDs as stable strings from the catalog. Do not invent new IDs in
  rendering code.
- Prefer exhaustive handling for union-like status strings such as RSVP status,
  publish status, opening experience and composition.
- Guard browser-only APIs (`window`, `document`, `localStorage`) in code that can
  run during SSR or tests.
- Keep Supabase rows mapped in one place. Components should not read raw row
  shapes.
- Preserve null/undefined handling for optional media, guests, RSVPs and custom
  controls.

## Recommended workflow

1. Read the type definition and all callers before editing.
2. Make the smallest type-safe change.
3. Run `npm run typecheck`.
4. Run `npm run build`.
5. If an error appears, fix the cause. Do not cast through `any`.

## Common mistakes

- Casting `unknown` data to a domain type without validation.
- Assuming `template_id` exists on every invitation.
- Assuming a video exists for every template.
- Forgetting that `applyTemplateToInvitation` must preserve host content.
- Changing a shared type and leaving callers uncompiling.
- Using array index as a React key for dynamic invitation sections.

## Validation checklist

- [ ] `npm run typecheck` passes.
- [ ] `npm run build` passes.
- [ ] No new `any` without a clear reason.
- [ ] No TypeScript suppression comments.
- [ ] Optional fields are handled at every call site.
- [ ] Supabase mappings still match the migration columns.

## Examples

Good:

```ts
const video = resolveInvitationVideo(invitation);
if (video.hasVideo) {
  // render the mapped asset only
}
```

Bad:

```ts
const video = (invitation as any).video;
```
---

name: premium-invitation-art-direction
description: Keep every Digital Invitation Studio template visually distinct while preserving its own palette, film, poster, opening experience and content.
---

# Premium Invitation Art Direction

## Purpose

Use this skill before changing template layouts, palettes, posters, hero
compositions, opening styles, or any visible invitation surface. It protects the
difference between 211 templates and prevents the "all templates look the same"
regression.

## When to use

- Adding or editing a template family.
- Changing `src/lib/designs.ts`, `src/lib/opening-experiences.ts`,
  `src/lib/video-mapping.ts`, or `src/styles/opening-film.css`.
- Changing gallery, detail, editor preview, or public invitation rendering.
- Reviewing screenshots for repeated designs.

## Project rules

- Template identity comes from `src/lib/templates/catalog.ts`,
  `src/lib/templates/styles.ts`, and `src/lib/templates/preview.ts`.
- A template owns its palette, font, layout, ornament, threeD setting and
  content structure. The opening experience and film are resolved, not guessed.
- Video is explicit only. 26 templates use film; 185 templates are image-based
  and must keep their own cover photo.
- Never force one universal video, opening, typography or layout onto all
  templates.
- Use one of the five compositions: `full`, `editorial`, `arch`, `envelope`,
  `portrait`. Choose it from the footage or image, not from habit.
- Use one of the ten opening experiences: `envelope`, `book`, `minimal`,
  `royal`, `floral`, `botanical`, `cinematic`, `vintage`, `glass`,
  `editorial`.
- New CSS must use flat colour, hairlines, translucent scrims and one accent.
  Do not add new gradients or heavy blur filters.
- Decorative elements must have a reason: mark, frame, veil, seal, arch,
  timeline, botanical line, glass panel.
- Mobile is a deliberate composition, not a shrunken desktop.

## Recommended workflow

1. Read `docs/VIDEO-DESIGN-MATRIX.md` and
   `docs/TEMPLATE-ART-DIRECTION-AUDIT.md`.
2. Check the template's current style, opening and composition.
3. Change only the intended template or family.
4. Run the identity, registry and video audits.
5. Capture screenshots at 390px and 1440px.
6. Compare with at least two other templates to confirm distinctness.

## Common mistakes

- Adding the same film to unrelated templates.
- Reusing one poster for several templates.
- Adding decorative blur or gradient fills.
- Letting the editor reset photos or film on template switch.
- Treating the print invitation canvas and the guest opening as the same thing.
- Fixing contrast by hiding text behind opaque panels.

## Validation checklist

- [ ] `bun scripts/template-identity-audit.mjs` passes.
- [ ] `bun scripts/template-registry-audit.mjs` passes.
- [ ] `bun scripts/video-opening-audit.mjs` passes.
- [ ] Screenshots show distinct compositions.
- [ ] Image-based templates have no video request.
- [ ] Film templates have exactly one video in the hero.

## Examples

Good composition choice:

- `starryNight` uses `full` because the footage is a wide night sky.
- `ivoryBotanical` uses `portrait` because the footage is a tall arch.

Bad composition choice:

- Forcing a 9:16 portrait film into a wide editorial crop and cropping the
  subject.
---

name: template-engine-architecture
description: Safely extend the Digital Invitation Studio template catalog, styles, preview mappings, and identity audits without breaking 211 templates.
---

# Template Engine Architecture

## Purpose

Use this skill when adding, removing, renaming, or repairing templates. It keeps
the catalog, style resolver, preview resolver, identity audit, and registry audit
in sync.

## When to use

- Adding a new template or family.
- Changing template metadata.
- Changing `src/lib/templates/catalog.ts`, `styles.ts`, `preview.ts`, or
  `components.ts`.
- Investigating duplicate-looking templates.
- Repairing media or opening mappings.

## Project rules

- Every template needs a unique ID. Never reuse an ID.
- Preserve existing template IDs. They are used in URLs, drafts, Supabase rows,
  and published links.
- Template metadata, visual component, animation, media, content, and editor
  configuration must stay separate.
- `src/lib/templates/catalog.ts` is the source of template metadata.
- `src/lib/templates/styles.ts` resolves the visual style.
- `src/lib/templates/preview.ts` resolves preview data.
- `src/lib/designs.ts` resolves invitation visual, film, and scroll film.
- `src/lib/opening-experiences.ts` resolves the opening experience.
- `src/lib/video-mapping.ts` is the only place for explicit film mappings.
- Run all template audits after any catalog change.

## Recommended workflow

1. Add or edit the catalog entry.
2. Add or reuse the correct style, palette, font, layout and recipe.
3. Check preview resolution.
4. Check design and opening resolution.
5. Run:
   - `bun scripts/template-identity-audit.mjs`
   - `bun scripts/template-registry-audit.mjs`
   - `bun scripts/video-opening-audit.mjs`
6. Update docs if counts change.

## Common mistakes

- Adding a template without updating the style resolver.
- Letting two templates share palette, font, layout, ornament and opening.
- Changing a template ID and breaking old drafts.
- Using a component name that does not exist.
- Mapping a film by hash, layout, or category fallback.

## Validation checklist

- [ ] Unique template IDs.
- [ ] Unique structural signatures.
- [ ] Valid category, layout, palette, font and style.
- [ ] Valid preview mapping.
- [ ] Valid opening and media resolution.
- [ ] No missing poster or video path.

## Examples

Safe template addition:

```ts
{
  id: 'botanical-9',
  name: 'Botanical Arch',
  category: 'nikoh',
  layout: 'photo-arch',
  palette: 'ivoryBotanical',
  font: 'cormorant',
  ...
}
```

Unsafe addition:

```ts
id: 'botanical-1' // reuses an existing ID
```
---

name: gsap-animation-engineering
description: Build, review and debug GSAP motion in Digital Invitation Studio without leaks, duplicate timelines, or React state conflicts.
---

# GSAP Animation Engineering

## Purpose

Use this skill before editing any opening, envelope, curtain, scroll film, text
reveal, or ScrollTrigger behaviour. It keeps motion scoped, finite, cleaned up,
and accessible.

## When to use

- Editing `src/lib/motion.ts`.
- Editing `CinematicOpening.tsx`, `CinematicIntro.tsx`, `CurtainReveal.tsx`,
  `InvitationExperience.tsx`, or `InvitationPublic.tsx`.
- Adding a new opening experience.
- Debugging animation that runs twice or never stops.

## Project rules

- Use `gsap.context()` inside components and revert it on cleanup.
- Kill timelines and ScrollTriggers on unmount.
- Use finite durations. Do not create loops without a stop condition.
- Respect `prefers-reduced-motion`.
- Respect save-data and slow-network hints where media is involved.
- Do not animate layout properties when transform or opacity is enough.
- Do not let animation state fight React state. Animation should reflect state,
  not own it.
- Keep motion presets in `src/lib/motion.ts`, not scattered in components.
- Use flat visual changes only. No new blur or gradient animations.

## Recommended workflow

1. Identify the animation owner: component, timeline, or ScrollTrigger.
2. Check cleanup in the effect return.
3. Check reduced-motion fallback.
4. Check mobile performance.
5. Run the app and open/close the page several times.
6. Check for console warnings and memory growth.

## Common mistakes

- Creating a new timeline on every render.
- Forgetting `ctx.revert()`.
- Leaving ScrollTriggers active after navigation.
- Animating elements that React removes.
- Using animation to hide a loading or error state.
- Running heavy 3D and video animation at the same time on mobile.

## Validation checklist

- [ ] No duplicate timeline after reopen.
- [ ] No ScrollTrigger warnings.
- [ ] Reduced motion shows a stable final state.
- [ ] Mobile frame rate is acceptable.
- [ ] Cleanup runs on unmount.
- [ ] No layout thrashing in the performance panel.

## Examples

Good cleanup:

```ts
const ctx = gsap.context(() => {
  // timeline
}, root);
return () => ctx.revert();
```

Bad cleanup:

```ts
gsap.to('.title', { opacity: 1 });
// no revert
```
---

name: responsive-design-engineering
description: Design and verify deliberate mobile, tablet and desktop layouts for the Digital Invitation Studio without overflow or shrunken desktop copies.
---

# Responsive Design Engineering

## Purpose

Use this skill before changing any layout, opening composition, editor, gallery,
detail page, or public invitation. It ensures the product works at real device
widths.

## When to use

- Changing CSS breakpoints or grid layouts.
- Adding a new composition or template family.
- Fixing overflow.
- Reviewing screenshots.
- Preparing a release.

## Project rules

- Test at 320, 360, 375, 390, 414, 430, 768, 1024, 1280, 1440 and 1920px.
- Mobile layouts must be intentional. Do not simply shrink desktop.
- No horizontal overflow is allowed.
- Touch targets should be at least 44px.
- Text must not clip or overlap media.
- Video cropping must be deliberate and tested.
- Top bars, floating buttons and RSVP buttons must not cover key content.
- The editor must remain usable on tablet and phone widths.

## Recommended workflow

1. Run the dev or preview server.
2. Capture screenshots at 390px and 1440px minimum.
3. Check `document.documentElement.scrollWidth - innerWidth`.
4. Check text, buttons, media and modals.
5. Fix the CSS cause, not the symptom.
6. Re-run the same widths.

## Common mistakes

- Using viewport units without accounting for mobile browser chrome.
- Letting long Uzbek words overflow buttons.
- Hiding overflow instead of fixing layout.
- Assuming desktop screenshots prove mobile quality.
- Using fixed widths for text blocks.

## Validation checklist

- [ ] No horizontal overflow at required widths.
- [ ] No clipped text.
- [ ] No broken media.
- [ ] Touch targets are usable.
- [ ] Editor works at 390px.
- [ ] Reduced motion still looks correct.

## Examples

Good:

```css
width: min(100%, 380px);
```

Bad:

```css
width: 380px;
```
---

name: editor-experience-engineering
description: Safely improve the Digital Invitation Studio editor so template switching, preview, persistence, media, validation and publishing stay consistent.
---

# Editor Experience Engineering

## Purpose

Use this skill before changing `Editor.tsx`, `StudioContext`, invitation state,
template switching, preview links, media upload, or publish flow.

## When to use

- Fixing preview mismatch.
- Fixing lost data on template switch.
- Adding editor controls.
- Changing save or publish behaviour.
- Improving mobile editor usability.

## Project rules

- The editor preview and public invitation must use the same rendering logic.
- `applyTemplateToInvitation` preserves host content, gallery, uploaded photos,
  film, cinematic overrides, custom controls, sections, guests, RSVPs, views and
  a host-chosen music track.
- Template switching changes only template-owned design defaults: layout,
  palette, font, ornament and threeD.
- Preview links must save before navigation.
- Validation messages must be meaningful.
- Do not create fake controls.
- Do not make the editor more complex without a product reason.

## Recommended workflow

1. Read `src/lib/invitation.ts` and `src/pages/Editor.tsx`.
2. Identify the state owner and the preview owner.
3. Make the change in one place.
4. Test switching between at least two very different templates.
5. Check that uploaded media survives.
6. Check that the preview link opens the saved draft.
7. Run `bun scripts/editor-state-audit.mjs`.

## Common mistakes

- Resetting the whole invitation object on template change.
- Using stale preview state.
- Forgetting to save before opening the public preview.
- Duplicating state in both editor and preview.
- Hiding validation errors.

## Validation checklist

- [ ] Template switch keeps host content.
- [ ] Template switch keeps uploaded film.
- [ ] Preview matches selected template.
- [ ] Save before preview works.
- [ ] Mobile editor is usable.
- [ ] Editor state audit passes.

## Examples

Good template switch:

```ts
const next = applyTemplateToInvitation(current, templateId);
```

Bad template switch:

```ts
const next = createInvitation(templateId); // loses host data
```
---

name: supabase-backend-security
description: Audit and improve Supabase authentication, database access, RLS, storage, RSVP persistence, and secret handling in Digital Invitation Studio.
---

# Supabase Backend Security

## Purpose

Use this skill when working with Supabase, RSVP persistence, accounts, admin
screens, storage, migrations, or environment variables.

## When to use

- Changing `src/lib/supabase.ts`, `remote.ts`, `account.ts`, or `admin.ts`.
- Adding a migration.
- Reviewing RLS or storage policies.
- Preparing a release.

## Project rules

- Use only the publishable/anon key in frontend code.
- Never expose the service-role key. The app refuses to start with one.
- Document required variables in `.env.example`.
- Never commit real credentials.
- Public users may read only intended public invitation data.
- Owners may modify only their own invitations.
- RSVP submission must be validated and associated with the correct invitation.
- Do not weaken RLS to make a feature work.
- Do not apply destructive migrations without review.
- Keep migration files in `supabase/migrations`.

## Recommended workflow

1. Read `docs/SUPABASE-DB-AUDIT.md`.
2. Inspect the relevant migration and client code.
3. Make the smallest safe change.
4. Document any live database action that still needs to happen.
5. Report honestly when live Supabase was not tested.

## Common mistakes

- Putting a service-role key in `VITE_*`.
- Trusting client-provided invitation ownership.
- Allowing cross-invitation RSVP or view records.
- Storing secrets in commits.
- Claiming backend works without live credentials.

## Validation checklist

- [ ] `.env.example` is current.
- [ ] No secret in frontend code.
- [ ] RLS remains enabled.
- [ ] Public access is least-privilege.
- [ ] Live test status is documented.
- [ ] Migration risk is documented.

## Examples

Correct frontend setup:

```ts
const supabase = createClient(url, anonKey);
```

Incorrect frontend setup:

```ts
const supabase = createClient(url, serviceRoleKey);
```
---

name: github-workflow
description: Manage Git checkpoints, meaningful commits, and safe pushes for Digital Invitation Studio without overwriting unrelated user changes.
---

# GitHub Workflow

## Purpose

Use this skill before and after implementation work. It protects unrelated user
changes and makes the final push honest.

## When to use

- Starting a large change.
- Before committing.
- Before pushing.
- Reviewing a diff.
- Reporting final status.

## Project rules

- Inspect `git status --short` first.
- Identify pre-existing user changes and do not overwrite them.
- Do not stage `.env`, secrets, `backup/`, `bun.lock`, or unrelated generated
  files unless the user asks.
- Stage only files that belong to the current change.
- Use meaningful commit messages.
- End commit messages with:
  - `🤖 Generated with Freebuff`
  - `Co-Authored-By: Freebuff <noreply@freebuff.com>`
- Never force-push.
- Never rewrite remote history.
- Report the exact push result.

## Recommended workflow

1. Run `git status --short`.
2. Run `git diff --stat`.
3. Create a checkpoint branch if the work is risky.
4. Implement and test.
5. Stage only intended files.
6. Review `git diff --cached`.
7. Commit.
8. Push to `origin main`.
9. Report commit hashes and push status.

## Common mistakes

- Running `git add .` and including unrelated files.
- Committing `.env`.
- Force-pushing after a failed push.
- Claiming a push succeeded without checking the exit code.
- Mixing unrelated changes in one commit without a reason.

## Validation checklist

- [ ] Intended files are staged.
- [ ] Unrelated files are not staged.
- [ ] No secrets are staged.
- [ ] Commit message is meaningful.
- [ ] Push exit code is checked.
- [ ] Final report includes hashes and push status.
