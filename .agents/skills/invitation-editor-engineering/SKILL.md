---
name: invitation-editor-engineering
description: Safely improve the Digital Invitation Studio editor — state persistence, template switching without data loss, preview accuracy, media and film upload, validation, error/loading states, mobile usability and publish flow. Use before changing Editor.tsx, StudioContext, invitation.ts or media controls.
license: MIT
metadata:
  author: taklifnoma-studio
  version: "1.0"
---

# Invitation Editor Engineering

The editor produces the guest's final invitation. Every edit must save, survive
refresh, survive a template switch, and appear in `/i/<slug>?preview=1` and the
published page.

## When to use

- Editing `src/pages/Editor.tsx`, `src/state/StudioContext.tsx`,
  `src/lib/invitation.ts`, `MediaLibrary.tsx` or editor design controls.
- Fixing template switching, lost content/photos/film, preview mismatch,
  save/publish errors, upload states or mobile editor layout.
- Adding a new editor control. Only add a control that actually works.

## Editor data flow

```
Editor local draft / StudioContext (source invitation)
  → update(fn) → draft changes
  → autosave/commit → localStorage + cloud sync (if available)
  → saveNow() on preview link / Ctrl+S / Save button
  → preview link /i/<slug>?preview=1 reads saved draft
  → publish validates + saves cloud row + sets status published
  → /i/<slug> reads publicViewOf(record)
```

Key functions in `src/lib/invitation.ts`:
- `createInvitation(template)` — new record; content defaults from template
  category, design defaults from template.
- `applyTemplateToInvitation(invitation, template)` — switches template while
  keeping host content and host work (photos, film, cinematic, custom,
  sections, guests, RSVPs, views, chosen music).
- `previewInvitation(template)` — unsaved preview record (`preview_<id>`).
- `validateInvitation(invitation)` — validation errors shown in publish/check.

Media:
- `useMediaSrc(ref)` resolves direct URLs and `media:<id>` library refs.
- Photo uploads are stored in `design.photos.{cover,portrait,secondary}`.
- Gallery is `content.gallery`.
- Opening film is `design.film.src` (URL or uploaded media), with
  `design.film.caption`. Since the video-first repair it becomes the **opening
  hero film**; it is never duplicated at the bottom.
- `design.cinematic` holds optional opening video overrides.

## Step-by-step workflow

1. Read `AGENTS.md`, `docs/ARCHITECTURE-OVERVIEW.md` and
   `docs/VIDEO-DESIGN-MATRIX.md`.
2. Locate the state owner. Draft edits go through `update(...)`; do not keep a
   second copy of an invitation field in local component state.
3. For template switching, call `applyTemplateToInvitation` only. Check it
   keeps unrelated user data (see code example below).
4. For new fields:
   - add to the TypeScript type in `src/lib/types.ts` with a safe default;
   - handle missing/invalid values in render (`.trim()`, fallbacks);
   - add a clear label, hint and error state;
   - make sure preview and publish use the same field.
5. For uploads: show busy state, validate type/size, show a preview, allow
   removal, report errors with `reportError`, and handle `onError` on media
   elements. Do not silently drop an upload.
6. Save before opening preview: the preview link calls `saveNow()` on click.
7. Test refresh persistence, undo/redo, template switch and publish state.
8. Check mobile editor at 360/390px: tabs reachable, no horizontal scroll,
   preview usable, buttons at least ~44px tall.
9. Never commit `.env`, real keys or user invitation data.

## Code examples

### Preserve host work on template switch

```ts
// src/lib/invitation.ts
export function applyTemplateToInvitation(invitation: Invitation, template: Template): Invitation {
  const previous = invitation.design;
  const next = defaultDesign(template);
  const photos = { ...next.photos };
  for (const key of ['cover', 'portrait', 'secondary'] as const) {
    if (previous.photos?.[key]?.trim()) photos[key] = previous.photos[key];
  }
  const previousRecommended = recommendedTrackFor(invitation.templateId);
  const hostChoseTrack =
    Boolean(invitation.music.trackId) && invitation.music.trackId !== previousRecommended;
  return {
    ...invitation,
    templateId: template.id,
    design: {
      ...next,
      photos,
      ...(previous.film ? { film: previous.film } : {}),
      ...(previous.cinematic ? { cinematic: previous.cinematic } : {}),
      ...(previous.custom ? { custom: previous.custom } : {}),
      ...(previous.sections ? { sections: previous.sections } : {}),
    },
    threeD: template.threeD,
    music: {
      ...invitation.music,
      trackId: hostChoseTrack ? invitation.music.trackId : recommendedTrackFor(template.id),
    },
    updatedAt: new Date().toISOString(),
  };
}
```

### Save before opening the live preview

```tsx
<a
  href={`/i/${encodeURIComponent(draft.slug)}?preview=1`}
  target="_blank"
  rel="noreferrer"
  className="btn btn--secondary btn--sm"
  onClick={() => saveNow()}
>
  {tr('edPreview')}
</a>
```

### Safe controlled field update

```tsx
<Field label={tr('edFilmCaption')} htmlFor="film-caption">
  <input
    id="film-caption"
    className="input"
    value={draft.design.film?.caption ?? ''}
    onChange={(event) =>
      update((invitation) => ({
        ...invitation,
        design: {
          ...invitation.design,
          film: { ...(invitation.design.film ?? { src: '' }), caption: event.target.value },
        },
      }))
    }
  />
</Field>
```

## Common failure cases

| Failure | Cause | Fix |
|---|---|---|
| Template switch erases uploaded photos/film/custom settings | Replace whole `design` with template default | Preserve host fields as in `applyTemplateToInvitation` |
| Preview link opens old content | Draft not saved before navigation | `saveNow()` on preview link click; autosave remains |
| Editor preview differs from public opening | Editor canvas is static print render; guest opening is video | Use the preview link for full experience check; keep film status visible in media tab |
| Uploaded video not visible on invitation | Previously stored only in `design.film` rendered by bottom `ScrollFilm` | Resolver now uses `design.film.src` as hero film; test via editor state audit |
| Music choice reset on template switch | Unconditional recommended track | Keep host-chosen track; only use recommended for default |
| Control changes state but not preview | Field not connected to `update`/resolver/render | Wire one state path; remove dead controls |
| Upload error leaves spinner forever | Missing `finally`/busy reset | Reset busy in `finally`, show `role="alert"` error |
| Content disappears after refresh | Saved only in unsaved local state or media not persisted | Use `commit`/`saveNow`; check localStorage key and cloud sync |
| Mobile editor unusable | Fixed 3-column layout | Verify existing responsive CSS at 360/390; stack panels/tabs cleanly |

## Testing requirements

```bash
npm run typecheck
npm run build
bun scripts/editor-state-audit.mjs
bun scripts/template-registry-audit.mjs
bun scripts/video-opening-audit.mjs
```

Browser checks (manual or temporary Playwright):
- Create invitation from a template, edit names/date/venue, upload/copy film
  URL, switch template, confirm content/photos/film remain and preview link
  opens the updated invitation.
- Refresh editor and public preview; confirm content survives.
- Publish (local/cloud as environment allows) and open `/i/<slug>`.
- Test editor at 390px width: no horizontal overflow, all main actions reachable.

## Completion checklist

- [ ] Control works end to end: state → save → preview → published page.
- [ ] Template switch preserves host content, gallery, photos, film,
      cinematic/custom controls, sections, guests, RSVPs and chosen music.
- [ ] Preview link saves first and matches public rendering.
- [ ] Loading, error and empty states are clear and accessible.
- [ ] Invalid/blank values fall back safely; no crash.
- [ ] Mobile editor checked at 360/390px.
- [ ] No secrets or real user data in commits.
- [ ] `editor-state-audit.mjs` and typecheck/build pass.

## References

- `src/pages/Editor.tsx`, `src/state/StudioContext.tsx`
- `src/lib/invitation.ts`, `src/lib/media.ts`, `src/lib/cloud.ts`
- `docs/ARCHITECTURE-OVERVIEW.md`, `docs/VIDEO-DESIGN-MATRIX.md`
- `.agents/skills/cinematic-video-integration/SKILL.md`
- `.agents/skills/gsap-motion-design/SKILL.md`
