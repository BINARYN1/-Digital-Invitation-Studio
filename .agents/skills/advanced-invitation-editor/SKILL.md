---
name: advanced-invitation-editor
description: Advanced invitation editor UX improvements, layout, tools, state management and autosave.
---

# Advanced Invitation Editor UX

## Purpose

Use this skill to improve the invitation editor into a professional and intuitive
editing environment. Focus on layout, editing tools, live preview, state
management, undo/redo, autosave, error handling and testing.

## Editor Layout

### 1. Main Editing Area

- **Desktop**: Full-width canvas showing invitation design.
- **Mobile**: Single-column layout, touch-optimized controls.
- **Responsive**: Adapts to 320px-1920px viewports.
- **No horizontal scroll** at any viewport.
- **Keyboard accessible**: Tab navigation between controls.

### 2. Live Preview

- **Always synchronized** with editor state.
- **Updates on every change** (debounced 300ms).
- **Shows guest-facing view** with opening animation.
- **Mobile preview** at 390px viewport.
- **Desktop preview** at 1440px viewport.
- **Skip button** to bypass opening animation.

### 3. Properties Panel

- **Tabs**: Content, Design, Media, Opening, RSVP.
- **Context-sensitive**: Shows only controls relevant to selected template.
- **Search**: Find controls quickly.
- **Recent**: Quick access to frequently used settings.

### 4. Navigation

- **Breadcrumbs**: Track current position in invitation structure.
- **Template switcher**: Change template without losing host data.
- **Section navigator**: Jump between letter, date, venue, RSVP.
- **Global shortcuts**: Ctrl+S (save), Ctrl+P (preview).

### 5. Save Controls

- **Auto-save**: Every 30 seconds with debounce.
- **Manual save**: Save button, Ctrl+S.
- **Save status**: idle / saving / saved / failed.
- **Unsaved changes warning**: Before leaving, closing tab.
- **Export**: Download JSON, copy link.

## Editing Tools

### 1. Text Editing

- **Inline editing**: Click to edit any text block.
- **Rich text formatting**: Bold, italic, underline.
- **Font selection**: Cormorant, Jost, Inter.
- **Color picker**: Palette-based, preview on text.
- **Undo/Redo**: Ctrl+Z / Ctrl+Y.
- **Character limit**: Configurable per text block.

### 2. Names (Bride and Groom)

- **First name** field with validation.
- **Second name** field (optional).
- **Parents names**: Father, Mother blocks.
- **Uzbek character support**: O‘, G‘, Sh, Ch, Ng.
- **Preview**: Shows on invitation card and opening.
- **Validation**: Required, max 50 characters.

### 3. Date and Time

- **Date picker**: Calendar UI, ISO format YYYY-MM-DD.
- **Time input**: HH:MM format, 24-hour.
- **Timezone**: Optional, for multi-location events.
- **Countdown**: Optional, shows days until event.
- **Mobile**: Native date/time pickers.
- **Validation**: Date must be future (for events).

### 4. Venue and Address

- **Venue name** field.
- **Street address** field.
- **City** field.
- **Country** field.
- **Map integration**: Google Maps link.
- **GPS coordinates**: Optional, for map pin.
- **Preview**: Shows on invitation and public page.

### 5. Images

- **Upload button**: Browse or drag-and-drop.
- **Photo library**: Select from existing images.
- **Camera**: Take new photo (mobile).
- **Crop tool**: Adjust crop, preview ratio.
- **Lazy loading**: Images load on demand.
- **Format**: WebP preferred, JPG fallback.
- **Size limit**: 10MB per image, 50MB total.

### 5. Video

- **Select from 26 video templates**.
- **Custom upload**: MP4/WebM, max 50MB.
- **Poster image**: Choose from project posters.
- **Playback mode**: Scrub (scroll) or Ambient (loop).
- **Mobile**: Tap to play, no autoplay.
- **Poster fallback**: Static image if video fails.

### 6. Typography

- **Font family**: Cormorant (display), Jost (body), Inter (UI).
- **Font size**: Adjustable with preset sizes.
- **Line height**: Adjustable (1.2, 1.3, 1.4, 1.5).
- **Letter spacing**: None, tight, normal, wide.
- **Text alignment**: Left, center, right, justified.
- **Preview**: Real-time on invitation canvas.
- **Validation**: Contrast ≥ 4.5:1.

### 7. Color

- **Palette selection**: Template palette or custom.
- **Paper color**: Background color.
- **Ink color**: Primary text color.
- **Accent color**: Buttons, ornaments, highlights.
- **Color picker**: HEX, RGB, HSLA input.
- **Preview**: On all text and UI elements.
- **Validation**: Contrast ≥ 3:1 for UI, ≥ 4.5:1 for text.

### 8. Music

- **Track selection**: From project music library.
- **Volume control**: Slider 0-100%.
- **Enable/disable**: Toggle switch.
- **Preview**: Muted by default, user unmutes.
- **Fallback**: No music if track unavailable.

### 9. Map

- **Venue search**: Google Maps integration.
- **Address autocomplete**: Suggest as user types.
- **Map style**: Default, satellite, terrain.
- **Map marker**: Custom pin icon.
- **Link text**: "View location" button text.
- **Preview**: Shows on invitation and public page.

### 10. RSVP

- **Response options**: Yes, No, Maybe.
- **Guest name** field (optional).
- **Seats number** field (optional).
- **Dietary restrictions** (optional).
- **Submit button**: Clear label.
- **Success message**: "Thank you for your response."
- **Error message**: "Please fill required fields."

## Live Preview

### Synchronization Rules

- **Every change updates preview** (debounced 300ms).
- **Preview mode**: `/i/<slug>?preview=1`.
- **Published URL**: `/i/<slug>` shows final version.
- **Template switch**: Preserves host data via `applyTemplateToInvitation`.
- **Refresh page**: Restores last saved state.
- **Unsaved changes**: Warning before navigate away.

### Preview States

- **Idle**: No changes, shows saved version.
- **Saving**: Indicator during save operation.
- **Saved**: Recent changes confirmed.
- **Error**: Validation or save failure shown.
- **Unsaved**: Warning if leaving without saving.

## State Management

### Core Principles

- **Single source of truth**: StudioContext holds draft invitation.
- **No duplicate state**: Editors do not maintain separate state.
- **Persisted drafts**: localStorage every 30 seconds.
- **Commit on save**: StudioContext → cloud or local storage.
- **Template switching**: `applyTemplateToInvitation` preserves host content.

### Lost Edits Prevention

| Situation | Prevention |
|-----------|------------|
| Navigate away | Unsaved changes warning dialog. |
| Close tab | Beforeunload prompt. |
| Refresh page | Restore from localStorage. |
| Template switch | `applyTemplateToInvitation` keeps content. |
| Power failure | localStorage autosave every 30s. |

### Unexpected Resets Prevention

- **Never reset on template switch** unless user chooses.
- **Preserve host content**: photos, film, cinematic, custom, sections, guests, RSVPs, views, chosen music.
- **Template owns**: layout, palette, font, ornament, threeD.
- **Host owns**: content, photos, film, cinematic, custom, sections, guests, RSVPs, views, chosen music.

### Stale Preview Data Prevention

- **Preview always reads from StudioContext**.
- **Never use component-local state** for preview data.
- **Re-fetch on mount** if stale detected.
- **Debounced sync**: Preview updates 300ms after change.

### Conflicting State Prevention

- **Single source of truth**: One state per invitation field.
- **No parallel state**: Editor and preview share same state.
- **Save conflicts**: Last write wins, user warned.
- **Template switches**: Always use `applyTemplateToInvitation`.

### Undo and Redo (If Architecture Supports)

- **Shortcut**: Ctrl+Z (undo), Ctrl+Y (redo).
- **Action log**: Track each edit with timestamp.
- **Limit**: Last 50 actions.
- **Not persistent**: Undo/Redo cleared on page reload.
- **Implementation**: Use `useRedo` hook if not present.

### Autosave

| State | Behavior |
|-------|----------|
| idle | No operation. |
| saving | Show spinner, disable save button. |
| saved | Show "Saved" toast, auto-clear after 2s. |
| failed | Show error toast, retain fields for retry. |

- **Interval**: Every 30 seconds (debounced).
- **On changes**: Only if dirty flag set.
- **Timeout**: 10 seconds before marking failed.
- **Manual override**: Save button always works.

### Error Handling

#### Validation Errors

| Error Type | Message |
|------------|---------|
| Required field empty | "This field is required." |
| Invalid email | "Please enter a valid email." |
| Date in past | "Date must be in the future." |
| Name too long | "Name must be under 50 characters." |
| Duplicate RSVP | "You have already submitted your response." |
| Missing venue | "Venue is required for map." |

#### Saving Errors

| Error | Message |
|-------|---------|
| Network failure | "Could not save. Check internet and try again." |
| Conflict | "Save conflict. Your changes are still editable." |
| Permission denied | "You do not have permission to save." |
| Server error | "Server error. Try again later." |

#### Error Display

- **Inline**: Below the field with error.
- **Toast**: Top of editor, auto-dismiss after 5s.
- **Summary**: On save/publish dialog.
- **Console**: For developer debugging only (not shown to user).

## Testing

### Editing Tests

- [ ] Text editing works (inline, formatting).
- [ ] Names update preview.
- [ ] Date/time updates preview.
- [ ] Venue updates map and preview.
- [ ] Images load and display.
- [ ] Video selects and plays.
- [ ] Typography changes reflect.
- [ ] Color changes reflect.
- [ ] Music toggles on/off.
- [ ] RSVP submits successfully.
- [ ] RSVP error messages clear.

### Template Switching Tests

- [ ] Switch template, host data preserved.
- [ ] Switch template, template owns layout/palette/font.
- [ ] Unsaved changes warning works.
- [ ] No data loss on switch.
- [ ] Preview updates correctly.

### Refresh and Reload Tests

- [ ] Refresh page, state restored.
- [ ] Refresh page, unsaved changes warning.
- [ ] Close tab, warning dialog.
- [ ] Re-open, state from localStorage.
- [ ] Offline, autosave in localStorage.

### Public Invitation Tests

- [ ] Preview link `/preview=1` works.
- [ ] Published URL `/i/<slug>` works.
- [ ] Opening animation plays.
- [ ] RSVP submits from public page.
- [ ] Map link leads to Google Maps.
- [ ] Music controls work.
- [ ] Mobile viewport correct (390px).
- [ ] Desktop viewport correct (1440px).

## Mobile Editor Layout

### Viewport: 320px-430px

- **Single column**: All controls vertical.
- **Touch targets**: ≥ 44×44px.
- **Keyboard**: No keyboard on mobile (use touch).
- **Date picker**: Native mobile picker.
- **Image upload**: Take photo or library.
- **Font size**: Larger for readability.
- **Toggle panels**: Slide-in from side.
- **Save bar**: Bottom persistent bar.

### Viewport: 768px-1024px (Tablet)

- **Two-column**: Controls split left/right.
- **Preview**: Full-width above controls.
- **Touch-friendly**: Larger tap targets.
- **Preview**: Shows opening animation.

## Quality Checklist

### Core Editing

- [ ] No horizontal scroll at any viewport.
- [ ] Text editable and updates preview.
- [ ] Names save and display correctly.
- [ ] Date/time formats correctly.
- [ ] Venue saves and map works.
- [ ] Images upload and display.
- [ ] Video selects and plays (or poster fallback).
- [ ] Typography changes reflect in preview.
- [ ] Color changes reflect in preview.
- [ ] Music toggles on/off.
- [ ] RSVP submits and shows success/error.
- [ ] Template switch preserves host data.
- [ ] Refresh restores saved state.
- [ ] Unsaved changes warning works.
- [ ] Autosave every 30s, shows saved state.
- [ ] Error messages understandable.
- [ ] Skip button works on opening.
- [ ] Reduced motion respected.

### Mobile Specific

- [ ] Touch targets ≥ 44×44px.
- [ ] Native pickers on mobile.
- [ ] Bottom save bar visible.
- [ ] No horizontal scroll.
- [ ] Patterns not overwhelming.
- [ ] Uzbek chars (O‘, G‘) render correctly.

## Related Skills

- `product-ux-engineering`: User journey and UX consistency.
- `react-editor-engineering`: Editor architecture.
- `responsive-quality-assurance`: Mobile testing.
- `production-release-engineering`: Build and release.
- `production-product-qa`: Final verification gate.
