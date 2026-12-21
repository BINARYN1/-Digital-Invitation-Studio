---
name: ai-creative-director
description: AI creative director and intelligent invitation design engine for Digital Invitation Studio. Covers design brief, template recommendation, typography, color, layout, content, image composition, personalization, quality analysis, preview, presets, history, and AI provider.
---

# AI Creative Director & Intelligent Invitation Design Engine

## Purpose

Use this skill to understand and maintain the AI creative director for Digital Invitation Studio. Covers design brief, template recommendation, typography, color, layout, content, image composition, personalization, quality analysis, preview, presets, history, and AI provider.

## When to use

- Adding creative features.
- Debugging design recommendations.
- Improving template suggestions.
- Before production release.

## Design Brief

- Natural language input.
- Structured preferences.
- Editable before application.
- Event category, visual direction, typography mood, color palette, composition style, decorative density, image usage, animation intensity, opening experience.

## Template Recommendation

- Based on actual template metadata.
- Explains why recommended.
- No fake features.
- No repetitive recommendations.

## Typography Intelligence

- Analyzes text content.
- Recommends compatible fonts.
- Checks Uzbek/Cyrillic support.
- Prioritizes readability.
- Adjusts for long text.

## Smart Color System

- Coherent palettes by visual direction.
- Contrast checking.
- No gradients.
- User confirmation required.

## Layout Analysis

- Detects overlaps, whitespace, crowding, alignment, spacing, hierarchy, overflow, balance.
- Actionable suggestions.
- No silent rearrangement.

## Content Assistant

- Writing styles: formal, traditional, elegant, minimal, warm, modern.
- Languages: uz, en, ru.
- Preserves user facts.

## Image Composition

- Analyzes dimensions and orientation.
- Recommends placement, aspect ratio, cropping, focal point.
- No distortion or replacement without permission.

## Template-Aware Personalization

- Reads template capabilities.
- Never forces unsupported options.

## Design Quality Analyzer

- Evaluates typography, readability, alignment, spacing, contrast, image, responsive, content, consistency, opening.
- Explainable criteria.
- No arbitrary scores.

## Live Design Preview

- Before/after comparison.
- Temporary preview state.
- Apply, revert, restore.
- No overwrite until confirmed.

## Creative Presets

- 10 distinct presets with real configuration values.
- No gradients.

## Creative History

- Records briefs, recommendations, changes, reverts.
- Associated with invitation.

## AI Provider Architecture

- Secure API key handling.
- Server-side calls.
- Error handling, loading states.
- Graceful fallback.
- Local rule-based recommendations when no AI configured.

## Common Mistakes

- Fake AI responses.
- Exposing API keys.
- Silent rearrangement.
- Unsupported options.
- Arbitrary scores.

## Validation Checklist

- [ ] Design brief works.
- [ ] Recommendations accurate.
- [ ] Typography compatible.
- [ ] Colors coherent.
- [ ] Layout analysis useful.
- [ ] Content suggestions helpful.
- [ ] Image composition works.
- [ ] Personalization respected.
- [ ] Quality report honest.
- [ ] Preview works.
- [ ] Presets distinct.
- [ ] History tracked.
- [ ] AI fallback honest.

## Related Files

- `src/lib/creative-director.ts`
- `src/lib/design-tokens.ts`
- `src/lib/templates/catalog.ts`