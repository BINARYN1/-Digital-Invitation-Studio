# Performance Report

Date: 2026-12-21
Project: Digital Invitation Studio

## 1. Build Results

- `npm run typecheck`: 0 errors.
- `npm run build`: success in ~15 seconds.
- Vite stamp: mxwe8z8m-i8jv3, 27 assets.

## 2. Bundle Sizes

| Chunk | Raw | Gzip |
|-------|-----|------|
| Main index | ~733 kB | ~199 kB |
| Three.js | ~816 kB | ~219 kB |
| InvitationPublic | ~31.6 kB | (included in main) |
| Editor | ~97 kB | (included in main) |

Note: Three.js chunk is lazy-loaded via TemplateDetail/InvitationPublic. Warning
pre-existing; could be split further but not done.

## 3. Load Times

- Dev server starts on 127.0.0.1:4173 (or 5174 if 5173 busy).
- Build completes in ~15 seconds.
- Preview server starts immediately after build.

## 4. Performance Optimizations

- Three.js is lazy-loaded (only loads on TemplateDetail/InvitationPublic).
- Video is mapped explicitly; only configured templates request video.
- Posters used for cards and fallbacks.
- Ambient video pauses offscreen.
- Scrub video follows scroll only when visible.
- Reduced motion uses poster, no video request.
- Editor media is lazy-loaded per template.

## 5. Bottlenecks (known, not fixed to avoid complexity)

- Three.js chunk > 500 kB (expected for 8M vertex book scene).
- Main bundle ~733 kB raw (pre-existing, not optimized further).
- No code splitting of platform UI beyond existing chunks.

## 6. Measurement Tools

- `npm run build` captures bundle sizes.
- `npm run typecheck` ensures 0 TypeScript errors.
- Manual browser checks for rendered performance.
- No Lighthouse or web-vitals integration in this pass.

## 7. Notes

- Performance was not the primary focus of this phase.
- Existing lazy loading and code splitting kept from worsening.
- No new dependencies added that would increase bundle size.
