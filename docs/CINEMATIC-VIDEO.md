# Cinematic Video Production & Intelligent Media Pipeline

Date: 2026-12-21
Project: Digital Invitation Studio

## 1. Media Inventory

Every video tracked with:
- Filename, duration, resolution, aspect ratio, file size.
- Orientation, poster, path, usage status, broken references.

## 2. Video-to-Template Mapping

Explicit mapping with:
- Template ID, video asset, poster asset.
- Opening type, scene, display position.
- Playback config, responsive config, fallback config.
- Intentional reuse flag.

## 3. Opening Types

- Envelope, book, cinematic film, floral curtain, luxury box, editorial cover, minimal fade, botanical window, custom.

## 4. Cinematic Scene

Layers: poster, video, overlay, typography, decorative, foreground.
Opening animation with duration, easing, reduced motion.
Transition with type, duration, delay.

## 5. GSAP Architecture

- Timeline, tween, scroll types.
- Cleanup required.
- Reduced motion support.
- No memory leaks.

## 6. Scroll-Based Experience

- Optional scroll trigger.
- Mobile fallback.
- Scrub support.

## 7. Media Error Recovery

- Missing file, invalid path, unsupported codec, network failure, playback interruption, missing poster, invalid dimensions, metadata failure.
- Fallback behavior for each.

## 8. Media Accessibility

- Playback controls, poster alt, reduced motion, keyboard access, text contrast, essential info in text.

## 9. Automated Media Validation

- Missing videos, missing posters, duplicate mappings, unused assets, invalid paths, invalid extensions, broken references.

## 10. Template-Specific Video Personality

| Template | Visual Direction | Motion Style | Transition Style | Color Treatment | Pacing |
|----------|-----------------|--------------|------------------|-----------------|--------|
| Botanical Garden | natural | organic | soft-fade | warm-natural | slow |
| Editorial Wedding | refined | cinematic | elegant-wipe | neutral-elegant | moderate |
| Uzbek Heritage | cultural | traditional | ornamental-reveal | rich-warm | moderate |
| Luxury Romance | elegant | graceful | luxury-fade | soft-gold | slow |
| Modern Minimal | clean | restrained | simple-fade | monochrome | fast |
| Vintage Film | nostalgic | filmic | film-cut | sepia-warm | moderate |

## 11. Editor/Public Parity

- Same template identity, video mapping, opening config, media references, layout, typography, animation.

## 12. Implementation

### Files

- `src/lib/cinematic-video.ts` — Cinematic video engine.
- `docs/CINEMATIC-VIDEO.md` — Documentation.
- `.agents/skills/cinematic-video/SKILL.md` — Agent skill.

### API

```typescript
// Media asset
createMediaAsset(filename, type, width, height, duration, fileSize): MediaAsset

// Video mapping
createVideoMapping(templateId, videoAsset, posterAsset, openingType): VideoTemplateMapping
validateVideoMappings(mappings): { valid: boolean; errors: string[]; warnings: string[] }

// Cinematic scene
createCinematicScene(templateId, openingType): CinematicScene

// GSAP
createGsapTimeline(id, targets, duration): GsapAnimationConfig
validateGsapCleanup(animations): { valid: boolean; issues: string[] }

// Scroll video
createScrollVideoConfig(templateId): ScrollVideoConfig

// Media error
createMediaError(type, asset, message): MediaError

// Media accessibility
validateMediaAccessibility(config): { valid: boolean; issues: string[] }

// Media validation
validateMediaAssets(mappings, assets): MediaValidationReport

// Rendering parity
checkRenderingParity(templateId, editorConfig, publicConfig): RenderingParityCheck

// Documentation
getCinematicVideoDocumentation(): string
```

## 13. Important Notes

- **Do not assign videos randomly.** Use explicit mappings.
- **Do not duplicate opening video.** Fix component hierarchy.
- **Do not use arbitrary CSS offsets.** Fix underlying structure.
- **Do not force scroll video.** Use only where appropriate.
- **Do not hide media errors.** Provide fallback behavior.
- **Do not use gradients.** Flat colors only.

## 14. Release Checklist

- [ ] Media inventory complete.
- [ ] Video mappings valid.
- [ ] Opening types correct.
- [ ] Scene composition correct.
- [ ] GSAP cleanup enabled.
- [ ] Reduced motion support.
- [ ] Media accessibility passes.
- [ ] Automated validation runs.
- [ ] Template personalities respected.
- [ ] Editor/public parity.
- [ ] All test cases pass.