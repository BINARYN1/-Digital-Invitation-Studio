---
name: editorial-ux-polish
description: Audit and polish hero legibility, header controls, template detail metadata coherence and Uzbek/Russian/English microcopy quality across Digital Invitation Studio. Catches low-contrast hero text over media, oversized global form controls in nav bars, duplicated stat prefixes, contradictory fact notes and literal/broken translations.
license: MIT
metadata:
  author: taklifnoma-studio
  version: "1.0"
---

# Editorial UX Polish

Premium luxury design breaks instantly when one header control looks clunky, a stat repeats `"3D 3D"`, hero copy disappears on a bright photo, or Uzbek copy reads like a bad machine translation.

## When to use

- Editing `src/pages/Home.tsx`, `src/styles/home.css`, `src/components/Layout.tsx`, `src/styles/app.css`.
- Editing `src/pages/TemplateDetail.tsx` or fact sheets / metadata blocks.
- Adding or reviewing strings in `src/lib/i18n-pages.ts` or `src/lib/i18n.ts`.
- Performing a final visual/copy QA pass before presenting work.

## Concrete quality checks

### 1. Hero legibility over bright photo/video
- Bright sunlit dresses, sky haze and white flowers destroy pale ivory text.
- Use a flat translucent veil (`rgba(12, 9, 7, 0.42)`) plus deep top/bottom inset shadows or flat scrims so kicker, `<h1>`, body copy, CTAs and bottom stats all stay clearly legible on BOTH desktop (`1440px`) and portrait mobile (`390px`).
- Never leave spaces missing across `<br />` inside headings: `{tr('homeHeroTitleA')}{' '}<br />` so DOM text, screen readers and SEO extract clean words.

### 2. Header & global control discipline
- Global `.select` rules (`design-system.css`) set `min-height: 46px; padding: 12px 36px 12px 14px;`.
- Any compact header select (`.nav__lang .select`) MUST override `min-height`, `height`, `width: auto`, and render a crisp CSS chevron (`::after`) so it matches icon buttons and CTA height cleanly.

### 3. Stat & badge duplication check
- Whenever JSX wraps a `<strong>` prefix around `tr(...)` (e.g. `<strong>3D</strong> {tr('homeStat3d')}`), verify the translated string in all 3 languages (`uz`, `ru`, `en`) does NOT repeat that prefix (`konvert va kitob`, not `3D konvert va kitob`).

### 4. Metadata coherence on Template Detail
- Never concatenate two unrelated fields with an em-dash.
- `opening.note` describes the physical scene (`OpeningKind`: `plain`, `book`, `envelope`, `curtain`, `floral`, `garden`).
- `opening.experienceNote` describes the layered experience (`OpeningExperienceId`).
- Display `{opening.note} · {opening.experienceLabel}: {opening.experienceNote}` so a `plain` scene never falsely claims to be `"Gulli ochilish — Qo‘shimcha sahna yo‘q"`.

### 5. Natural Uzbek / Russian / English microcopy audit
Check every visible string in `src/lib/i18n-pages.ts` for literal/wrong words:
- Watch out for false friends (`Bosim` means blood pressure — use `Muhimlik` for Priority; `Sarf` means expense — use `Baho` for Rating).
- Prefer natural Uzbek UI words (`Murojaat`, `Holat`, `Kategoriya bo‘yicha`, `O‘rtacha` with typographic `‘`).
- Check line endings (CRLF vs LF) before batch-replacing `i18n-pages.ts`.

## Verification

1. Run `npm run typecheck`, `npm run lint`, and `npm run build`.
2. Capture screenshots of `/` and `/shablon/<id>` at `1440x900` and `390x844`.
3. Inspect the actual rendered pixels to verify hero contrast, nav alignment, clean `UZ` selector and coherent fact labels.
