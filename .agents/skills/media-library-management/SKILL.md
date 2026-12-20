---
name: media-library-management
description: Validate and improve media management in Digital Invitation Studio.
---

# Media Library Management

## Purpose

Use this skill to verify that media assets are handled safely, with proper type
validation, ownership checks, and reference integrity.

## When to use

- Adding or changing media mappings.
- Improving upload handling.
- Before a production release.
- When media issues are reported.

## Media types

| Type | Description |
|------|-------------|
| Template preview assets | Assets used in template previews |
| Opening videos | 8 explicit assets for 26 video templates |
| Background videos | Behind intended content |
| Content images | Invitation content images |
| Gallery images | Template gallery thumbnails |
| Poster images | First-frame posters for video templates |
| User-uploaded media | Media uploaded by invitation owners |

## Safe asset handling

- Validate MIME type.
- Validate file extension.
- Validate file size.
- Validate dimensions where relevant.
- Check upload status.
- Check storage path.
- Check asset ownership.

## Project rules

- Do not allow a user to reference another user's private upload.
- Do not expose private storage paths unnecessarily.
- Do not delete assets without checking their references first.
- Validate video and poster mappings for every template.

## Validation checklist

- [ ] MIME type validated.
- [ ] File extension validated.
- [ ] File size within limits.
- [ ] Dimensions validated where relevant.
- [ ] Upload status checked.
- [ ] Storage path appropriate.
- [ ] Asset ownership verified.
- [ ] No cross-user references.
