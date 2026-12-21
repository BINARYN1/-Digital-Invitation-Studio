# Asset Compliance Report

Date: 2026-12-21
Project: Digital Invitation Studio

This report is based on inspected files only. No legal advice.

## 1. Verified

### Project dependencies (from `package.json`)

`package.json` declares project license: **ISC**.

| Package | Version | License (per package metadata) | Status |
|---------|---------|--------------------------------|--------|
| react | ^18.3.1 | MIT | Verified via metadata |
| react-dom | ^18.3.1 | MIT | Verified via metadata |
| react-router-dom | ^6.27.0 | MIT | Verified via metadata |
| @supabase/supabase-js | ^2.120.0 | MIT | Verified via metadata |
| three | ^0.169.0 | MIT | Verified via metadata |
| @react-three/fiber | ^8.17.10 | MIT | Verified via metadata |
| lenis | ^1.3.30 | MIT | Verified via metadata |
| qrcode | ^1.5.4 | MIT | Verified via metadata |
| gsap | ^3.15.1 | GSAP Standard License (free tier) | **Needs review** — not MIT/OFL; confirm commercial terms |
| vite | ^5.4.10 | MIT | Verified via metadata |
| typescript | ^5.6.3 | Apache-2.0 | Verified via metadata |
| rollup (wasm-node) | ^4.24.0 | MIT | Verified via metadata |
| @vitejs/plugin-react | ^4.3.3 | MIT | Verified via metadata |
| @types/* | various | MIT | Verified via metadata |

Note: individual license files were not read. Check `node_modules/<pkg>/LICENSE` to confirm.

### Fonts (from `src/lib/design-system.ts` registry)

| Font | Registry charset | Registry license | Status |
|------|------------------|------------------|--------|
| Cormorant Garamond | latin, latin-ext, cyrillic | OFL | Listed in registry — confirm with source |
| Playfair Display | latin, latin-ext, cyrillic | OFL | Listed in registry — confirm with source |
| Inter | latin, latin-ext, cyrillic | OFL | Listed in registry — confirm with source |
| Lato | latin, latin-ext | OFL | Listed in registry — confirm with source |
| Montserrat | latin, latin-ext, cyrillic | OFL | Listed in registry — confirm with source |
| Open Sans | latin, latin-ext, cyrillic | OFL | Listed in registry — confirm with source |

## 2. Unverified / Needs Manual Review

| Asset category | Finding | Action |
|----------------|---------|--------|
| Template images | 211 templates use image assets. No per-image license record exists. | Register each core image in the rights registry. |
| Video assets | 26 video templates use mapped video files. No license record exists. | Confirm source and license for each video. |
| Poster images | Derived from video frames; confirm source rights. | Same as video source. |
| Music/audio | No audio license record exists in the inspected files. | Add source and license per track. |
| Icons/illustrations | No license record exists in the inspected files. | Confirm source for each icon set. |
| Animations | Built with GSAP; see GSAP license note above. | Confirm GSAP tier. |
| External media URLs | Not verified. | Check each URL and terms. |
| Creator-submitted content | No submissions exist yet; workflow is ready. | Use the submission review flow. |
| User-uploaded media | Governed by upload consent in `asset-ownership.ts`. | Keep consent records. |
| Font files | Fonts load from Google Fonts source in registry. | Confirm hosting terms. |

## 3. Flags to Track

- `unknown_ownership`, `missing_license`, `unclear_commercial`, `expired`, `conflicting_terms`, `unverified` — produced by `auditAssetCompliance`.

## 4. Summary

- Verified (by metadata): dependency package licenses, project license (ISC).
- Needs review: GSAP license, all template-specific image/video/audio assets, icon sets, external URLs.
- No asset was disabled or removed during this audit.
