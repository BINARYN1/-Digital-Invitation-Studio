---
name: seo-and-social-sharing
description: Validate and improve SEO and social sharing for Digital Invitation Studio public pages.
---

# SEO and Social Sharing

## Purpose

Use this skill to verify that public invitation pages have proper metadata and
sharing capabilities.

## When to use

- Adding or changing public page metadata.
- Improving share links or social previews.
- Before a production release.
- When a SEO or sharing bug is reported.

## Metadata requirements

| Field | Status |
|-------|--------|
| Page title | Implemented |
| Description | Implemented |
| Canonical URL | Implemented where appropriate |
| Open Graph title | Implemented |
| Open Graph description | Implemented |
| Open Graph image | Implemented where available |
| Social preview | Implemented |

## Share actions

- Copy invitation URL: supported.
- Native share: supported where browser supports it.
- Telegram sharing link: supported where appropriate.

## Project rules

- Do not claim private invitations are publicly discoverable.
- Ensure private data is not included in public metadata.
- Use meaningful fallback when invitation data is unavailable.
- Do not create fake custom-domain functionality.

## Validation checklist

- [ ] Page title present.
- [ ] Description present.
- [ ] Canonical URL correct.
- [ ] Open Graph metadata complete.
- [ ] Social preview works.
- [ ] Share link copies correctly.
- [ ] Native share works where supported.
- [ ] Private data not exposed in metadata.
