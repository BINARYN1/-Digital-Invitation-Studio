# Advanced Template Preview System

Date: 2026-12-21
Project: Digital Invitation Studio

## 1. Preview Architecture

### Existing Components

| Component | Location | Purpose |
|-----------|----------|---------|
| TemplatePreview | `src/components/invitation/TemplatePreview.tsx` | Gallery card preview, renders real invitation |
| TemplatePreviewDialog | `src/components/invitation/TemplatePreviewDialog.tsx` | Detailed template dialog with film toggle |
| preview.ts | `src/lib/templates/preview.ts` | Shared preview truth, opening meta, visual config |

### Key Design Decisions

- **Real rendering**: TemplatePreview uses `InvitationCanvas` with actual invitation data.
- **Shared resolver**: All surfaces read from the same resolvers in `designs.ts`, `video-mapping.ts`, `openings.ts`.
- **Film mode**: Explicit video config in `src/lib/video-mapping.ts`.
- **No hash/layout fallback**: No forced video on image templates.

### Surfaces That Must Agree

| Surface | Entry | Must Use |
|---------|-------|----------|
| Gallery card / dialog | `TemplatePreview` (+ dialog) | Same resolver and poster as guest page |
| Template detail | `TemplateDetail` facts + card/3D/experience tabs | Same opening meta, film info, preview |
| Editor preview | `Editor` canvas + preview link (`/i/<slug>?preview=1`) | Same film config on the public preview link |
| Public cover | `CinematicIntro` | `resolveInvitationVideo` film/poster |
| Public opener | `InvitationOpener` / `CurtainReveal` | `resolveOpening` scene + `resolveOpeningExperience` motion |
| Public hero | `CinematicOpening` | `resolveInvitationVideo` + composition/experience |
| Published page | same public route without preview | Same as public |

## 2. Preview Modes

| Mode | Description | Implementation |
|------|-------------|----------------|
| Desktop | Full-width preview at 1280px+ | Uses natural container width, scale factor computed from page width |
| Mobile | Portrait-oriented preview at 360-430px | Uses ResizeObserver + IntersectionObserver, narrow rootMargin |
| Full-screen | Modal-overlay preview | TemplatePreviewDialog with backdrop, escape to close |
| Opening animation | Shows the opening sequence | `showOpening={true}` badge, film poster + Ornament composition |
| Complete invitation | Full invitation view with all sections | `InvitationCanvas` with complete content |
| Static preview | Still-image preview without video | Poster image only, no video element mounted |

## 3. Real Template Rendering

### How It Works

1. `previewInvitation(template)` creates minimal invitation from template defaults.
2. `previewVisual(invitation)` resolves film/video config via `resolveInvitationVideo`.
3. `openingMeta(invitation)` resolves opening kind and experience via `resolveOpening`.
4. `InvitationCanvas` renders the real invitation with template's palette, typography, layout, and photos.

### Verification

- Same template always gives same visual truth across all surfaces.
- No previous template state leaks into new selection.
- All 211 templates render correctly (audit scripts verify this).

## 4. Interactions

| Interaction | Support | Implementation |
|-------------|---------|----------------|
| Open invitation | ✅ | Click `.intro__open`, repeatedly click `.sequence-skip` / `.opener__skip` / `.reveal__skip` until `.co` exists |
| Replay opening | ✅ | Click `.opener__skip` / `.reveal__skip` to restart |
| Navigate invitation sections | ✅ | Scroll through `.co` section, RSVP, maps, music, gallery |
| Preview configured media | ✅ | Film poster from template config, video muted, no autoplay |
| Test available interactions | ✅ | See test scripts `video-opening-audit.mjs` |

## 5. Performance

### Optimization Techniques

1. **Lazy loading**: `InvitationCanvas` mounts only when card comes near viewport (IntersectionObserver).
2. **Skeleton state**: Shows loading spinner while canvas prepares.
3. **Fallback**: Labeled design card if image or canvas fails.
4. **Film mode separation**: Film mode (`filmMode`) keeps video separate from page mode.
5. **ResizeObserver**: Only measures when container changes, not on every render.
6. **Visibility check**: `document.visibilityState === 'hidden'` renders at once for background tabs.

### What NOT to Load Simultaneously

- Do not load every video and animation at once.
- Film only loads when its template is selected.
- 3D scenes initialize only when needed.
- Opening animations play once per session.

## 6. Responsive Behavior

### Device Widths Tested

| Device | Width | Notes |
|--------|-------|-------|
| Mobile | 360, 375, 390, 430 | Portrait, touch targets ≥44px |
| Tablet | 768, 1024 | Landscape, wider layout |
| Desktop | 1280, 1440, 1920 | Full width, 16:9 video |

### Layout Checks

- No horizontal overflow (`document.documentElement.scrollWidth <= innerWidth`).
- Correct aspect ratio/object-fit for film posters.
- Portrait film shown as poster, not stretched in 9:16 slot.
- Text readable over film; overlay/scrim adequate.
- Video pauses when scrolled out of view or tab hidden.
- Reduced motion shows poster only, no animation.

## 7. Quality Assurance

### Automated Checks

- `npm run typecheck` — 0 errors.
- `npm run build` — success.
- `bun scripts/template-identity-audit.mjs` — 211 unique signatures.
- `bun scripts/video-opening-audit.mjs` — video/opening integrity.

### Manual QA Checklist

- [ ] Gallery card previews match template detail page.
- [ ] TemplatePreviewDialog opens and closes cleanly.
- [ ] Film toggle shows/hides video correctly.
- [ ] Opening badge matches template's opening kind.
- [ ] 360/390/430/768/1024/1440 widths checked for overflow, crop, readability.
- [ ] Console/network/media errors checked.
- [ ] Reduced motion and data saver checked.
- [ ] Existing auth/RSVP/maps/music/3D/template flows smoke-checked.
- [ ] Git diff reviewed; only intended files staged.

### Common Mistakes

| Mistake | Fix |
|---------|-----|
| Trusting `npm run build` alone as visual proof | Run browser checks at required widths. |
| Testing only one template | Check at least one template per family + 2 cinematic + 2 image-based non-video. |
| Checking static canvas preview and assuming guest hero matches | Open the public preview link and inspect `.co`. |
| Marking a test passed without executing it | Report only commands actually run and their real output. |
| Ignoring pre-existing dirty files | Do not stage unrelated user changes. |
| Forgetting reduced motion and mobile | Emulate both. |

## 8. Important Notes

- **Do not trust `npm run build` alone as visual proof.** Build verifies compile only; run browser checks at required widths.
- **Do not claim a test passed without executing it.** Report only commands actually run and their real output.
- **Do not ignore pre-existing dirty files.** Do not stage unrelated user changes (`TemplateCard.tsx`, `Templates.tsx`, `template-5.css`, `i18n-pages.ts`, untracked dialog/bak files unless explicitly part of the task).
- **Do not forget reduced motion and mobile.** Emulate both; phone composition uses portrait source/poster and mobile layout.
- **Do not invent or rename template IDs.** They are persisted in invitations and URLs.

## 9. Release Checklist

- [ ] TypeScript compiles with 0 errors.
- [ ] Production build succeeds.
- [ ] Template identity audit passes (211 unique signatures).
- [ ] Video/opening audit passes (26 video, 185 image, 8 assets, no duplicates).
- [ ] Gallery card preview matches template detail page.
- [ ] TemplatePreviewDialog opens and closes cleanly.
- [ ] Film toggle shows/hides video correctly.
- [ ] Opening badge matches template's opening kind.
- [ ] Mobile widths (360, 375, 390, 430) checked for overflow, crop, readability.
- [ ] Tablet widths (768, 1024) checked.
- [ ] Desktop widths (1280, 1440, 1920) checked.
- [ ] Console/network/media errors checked.
- [ ] Reduced motion and data saver checked.
- [ ] Existing auth/RSVP/maps/music/3D/template flows smoke-checked.
- [ ] Git diff reviewed; only intended files staged.