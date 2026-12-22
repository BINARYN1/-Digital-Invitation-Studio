# Asset Naming Guide — Digital Invitation Studio

Date: 2026-12-22
Scope: naming rules for media assets, including existing files and future additions.

## 1. Current naming (verified from `public/`)

Existing public media files use lowercase kebab-case names with clear topics:

- `public/images/couple.jpg`, `public/images/venue.jpg`, `public/images/rings.jpg`
- `public/posters/garden-path-desktop.jpg`, `public/posters/swann-garden.jpg`
- `public/media/intro-desktop.mp4`, `public/media/intro-mobile.mp4`
- `public/media/phones/phone1.mp4` … `phone7.mp4`
- `public/audio/wedding-harp.mp3`, `public/audio/uzbek-heritage.mp3`
- `public/icons/icon-192.png`, `public/icons/icon-maskable-512.png`

The `inventory` command lists every current file:

```
python tools/media.py inventory
```

## 2. Rules for new assets

1. Use lowercase letters, digits and hyphens.
2. Use a topic first, then the variant or role:
   - `<topic>-<role>.<ext>` for images: `wedding-editorial-preview.webp`, `romantic-category-cover.webp`
   - `<topic>-<role>-<aspect>.<ext>` for posters: `garden-path-desktop.jpg`, `garden-path-mobile.jpg`
   - `<topic>-<variant>.<ext>` for video: `birthday-modern-background.mp4`
   - `<topic>-<role>.<ext>` for audio: `wedding-orchestra.mp3`
3. Use role words consistently:
   - `preview` — catalog or card image
   - `poster` — video first frame
   - `thumbnail` — small list or library image
   - `background` — full-bleed backdrop media
   - `cover` — category or collection cover
4. Do not use spaces, uppercase, dates, `final`, `new`, `copy` or personal names.
5. Keep one extension per concept. Do not keep `name.jpg` and `name.png` for the same role unless both are needed as fallbacks.
6. Put files in the existing folders:
   - `public/images/` — shared invitation photos
   - `public/images/cinematic/` — cinematic stills
   - `public/posters/` — video posters
   - `public/media/` and `public/media/phones/` — films
   - `public/audio/` — music
   - `public/icons/` — app icons

## 3. Generated output names

The media factory writes to `reports/media-factory/` only:

- optimized image: `<original-stem>.webp` under `optimized/<same path>`
- thumbnail: `thumb-<original-stem>.webp` under `thumbnails/<same path>`
- video poster: `<video-stem>-poster.jpg` under `video-thumbnails/<same path>`

These are review output, not published assets.

## 4. Renaming existing files

No existing file was renamed in this phase.

A rename is a code change, not just a file move, because sources reference files by string path. Before any rename:

1. run `python tools/media.py references --json`
2. use the `references` map in that output to find every source file that points to the old path
3. list old path, new path and every affected source file in a migration report
4. update the references in the same change as the file move
5. run `python tools/media.py references` again and confirm zero broken references
6. run `python tools/media.py report` and the frontend checks

Do not rename generated output, posters or audio without a review.

## 5. Reference safety

The reference scanner looks for asset paths in `src/**/*.{ts,tsx,js,jsx,css,html,json}`, `index.html`, `public/manifest.webmanifest` and `public/offline.html`.

It found 38 unique references and 0 broken references in the current tree. Three public images are not referenced by scanned source:

- `/images/cinematic/scene-florals.jpg`
- `/images/cinematic/scene-venue.jpg`
- `/images/table.jpg`

They are marked `info` only. Check for dynamic use before removing or renaming them.

## 6. Limit

The naming rules are guidance. The scanner cannot prove that a name is clear or that an asset is truly unused when it is loaded from data or a remote source.
