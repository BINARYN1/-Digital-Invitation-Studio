---
name: responsive-design-engineering
description: Design and verify deliberate mobile, tablet and desktop layouts without overflow or shrunken desktop copies.
---

# Responsive Design Engineering

## Purpose

Use this skill before changing any layout, opening composition, editor, gallery,
detail page or public invitation.

## When to use

- Changing CSS breakpoints or grid layouts.
- Adding a new composition or template family.
- Fixing overflow.
- Reviewing screenshots.
- Preparing a release.

## Project rules

- Test at 320, 360, 375, 390, 414, 430, 768, 1024, 1280, 1440 and 1920px.
- Mobile layouts must be intentional.
- No horizontal overflow is allowed.
- Touch targets should be at least 44px.
- Text must not clip or overlap media.
- The editor must remain usable on tablet and phone widths.

## Common mistakes

- Using viewport units without accounting for mobile browser chrome.
- Letting long Uzbek words overflow buttons.
- Hiding overflow instead of fixing layout.
- Assuming desktop screenshots prove mobile quality.

## Validation checklist

- [ ] No horizontal overflow at required widths.
- [ ] No clipped text.
- [ ] No broken media.
- [ ] Touch targets are usable.
- [ ] Editor works at 390px.
- [ ] Reduced motion still looks correct.
