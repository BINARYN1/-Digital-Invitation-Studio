# Music & Audio Experience

Date: 2026-12-21
Project: Digital Invitation Studio

## 1. Audio Categories

| Category | ID | Description | Instruments |
|----------|----|-------------|-------------|
| Romantic Wedding | romantic | Warm piano, strings, guitar | felt, piano, strings, guitar |
| Luxury Celebration | luxury | Orchestra and rich piano | piano, strings, celesta |
| Uzbek Wedding | traditional | Ud, dutor, doira | oud, doira, flute |
| Cinematic Romance | cinematic | Emotional piano and strings | piano, strings, celesta |
| Vintage Romance | vintage | Nostalgic, sweet piano | felt, piano, guitar |
| Garden Romance | garden | Flute, guitar, lightness | flute, guitar, felt |

## 2. Music Player

### Features
- Play and pause with clear labels.
- Current track display (title, subtitle, mood, category).
- Playback status (playing, paused, loading, error).
- Volume control (slider 0-100%).
- Track selection (category-based).
- Loading state (spinner).
- Error state (message with retry).
- Mute/unmute toggle.

### User Experience
- No forced autoplay with sound.
- Browser restrictions respected.
- Guest controls music easily.
- Muted by default.
- Volume persistence.

## 3. Template Integration
- `recommendedTrackFor(templateId)` suggests appropriate track.
- Template can configure `MusicSelection` (trackId, volume, enabled).
- Host-chosen music preserved on template switch.
- Default track per category and style.

## 4. Performance
- Lazy loading: Audio files loaded on demand.
- Synthesized tracks: No network request (Web Audio API).
- Recording tracks: Loaded only when selected.
- No preloading: All audio loads on user interaction.
- Memory cleanup: Audio nodes disposed on unmount.

## 5. Reliability

### Missing Tracks
- `getTrack(id)` returns `null` if not found.
- UI shows "Not selected" message.
- No crash on missing track.

### Failed Audio Requests
- `musicEngine` emits error state.
- Player shows error message with retry.
- Falls back to synthesized version if recording unavailable.
- Network errors handled gracefully.

## 6. Rights and Licensing

### Important Rules
- No copyrighted music without permission.
- Original compositions: Synthesized in browser (Web Audio API).
- Licensed recordings: Mixkit Stock Music Free License.
- Commercial use: Allowed for both synthesis and licensed.
- Attribution: Required for Mixkit recordings.
- Credit display: Shown in MusicPlayer and MusicReview page.

## 7. QA Checklist

### Player Functionality
- [ ] Play button works.
- [ ] Pause button works.
- [ ] Volume slider adjusts volume.
- [ ] Mute toggle works.
- [ ] Track title displays.
- [ ] Category label displays.
- [ ] Loading spinner shows during load.
- [ ] Error message shows on failure.
- [ ] Panel opens/closes on tap.
- [ ] Escape key closes panel.
- [ ] Click outside closes panel.

### Template Integration
- [ ] Recommended track per template.
- [ ] Template switch preserves host music choice.
- [ ] Music enabled/disabled toggle works.
- [ ] Volume setting persists.
- [ ] Default track per category.

### Performance
- [ ] No audio loaded on page load.
- [ ] Audio loads on user interaction.
- [ ] No memory leaks on unmount.
- [ ] Synthesized tracks play instantly.
- [ ] Recording tracks load with progress.

### Reliability
- [ ] Missing track handled gracefully.
- [ ] Network failure shows error.
- [ ] Autoplay blocked handled.
- [ ] Format unsupported handled.
- [ ] Retry mechanism works.

### Rights and Licensing
- [ ] No copyrighted music without permission.
- [ ] All recordings have licence info.
- [ ] Attribution shown where required.
- [ ] Credit display in player.
- [ ] MusicReview page shows all rights.

### Mobile
- [ ] Touch targets ≥ 44×44px.
- [ ] Panel fits on mobile screen.
- [ ] Volume slider works on touch.
- [ ] No horizontal scroll.
- [ ] Keyboard not required.

### Accessibility
- [ ] Play button has aria-label.
- [ ] Volume slider has aria-label and aria-valuetext.
- [ ] Mute button has aria-pressed.
- [ ] Panel has role="dialog" and aria-label.
- [ ] Error message has role="alert".
- [ ] Notice has role="status".

## 8. Related Skills
- `media-asset-engineering`: Asset management.
- `production-product-qa`: Final verification gate.
- `responsive-quality-assurance`: Mobile testing.
- `production-release-engineering`: Build and release.
