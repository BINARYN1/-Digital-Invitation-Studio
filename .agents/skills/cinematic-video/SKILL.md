---
name: cinematic-video
description: Cinematic video production and intelligent media pipeline for Digital Invitation Studio. Covers media forensic audit, video-to-template mapping, opening architecture, placement, responsive video engine, playback controls, scene composition, GSAP animation, scroll-based experience, media quality and posters, performance pipeline, error recovery, template-specific video personality, editor/public parity, media accessibility, automated validation, test matrix, responsive QA.
---

# Cinematic Video Production & Intelligent Media Pipeline

## Purpose

Use this skill to understand and maintain the cinematic video system for Digital Invitation Studio. Covers media forensic audit, video-to-template mapping, opening architecture, placement, responsive video engine, playback controls, scene composition, GSAP animation, scroll-based experience, media quality and posters, performance pipeline, error recovery, template-specific video personality, editor/public parity, media accessibility, automated validation, test matrix, responsive QA, and performance.

## When to use

- Adding video features.
- Debugging media issues.
- Improving opening experience.
- Before production release.

## Media Inventory

- Filename, duration, resolution, aspect ratio, file size.
- Orientation, poster, path, usage status, broken references.

## Video-to-Template Mapping

- Explicit mapping with template ID, video asset, poster asset.
- Opening type, scene, display position.
- Playback config, responsive config, fallback config.
- Intentional reuse flag.
- Validation of all mappings.

## Opening Types

- Envelope, book, cinematic film, floral curtain, luxury box, editorial cover, minimal fade, botanical window, custom.

## Cinematic Scene

- Layers: poster, video, overlay, typography, decorative, foreground.
- Opening animation with duration, easing, reduced motion.
- Transition with type, duration, delay.

## GSAP Architecture

- Timeline, tween, scroll types.
- Cleanup required.
- Reduced motion support.

## Scroll-Based Experience

- Optional scroll trigger.
- Mobile fallback.
- Scrub support.

## Media Error Recovery

- Missing file, invalid path, unsupported codec, network failure, playback interruption, missing poster, invalid dimensions, metadata failure.
- Fallback behavior for each.

## Media Accessibility

- Playback controls, poster alt, reduced motion, keyboard access, text contrast, essential info in text.

## Automated Media Validation

- Missing videos, missing posters, duplicate mappings, unused assets, invalid paths, invalid extensions, broken references.

## Template-Specific Video Personality

- Botanical Garden: natural, organic, soft fade, warm natural, slow.
- Editorial Wedding: refined, cinematic, elegant wipe, neutral elegant, moderate.
- Uzbek Heritage: cultural, traditional, ornamental reveal, rich warm, moderate.
- Luxury Romance: elegant, graceful, luxury fade, soft gold, slow.
- Modern Minimal: clean, restrained, simple fade, monochrome, fast.
- Vintage Film: nostalgic, filmic, film cut, sepia warm, moderate.

## Editor/Public Parity

- Same template identity, video mapping, opening config, media references, layout, typography, animation.

## Common Mistakes

- Duplicate videos across unrelated templates.
- Video at bottom of page instead of opening.
- Missing posters.
- Broken references.
- Silent error hiding.
- Fake domain support.
- Gradients.
- Arbitrary CSS offsets.

## Validation Checklist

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

## Related Files

- `src/lib/cinematic-video.ts`
- `src/lib/templates/catalog.ts`