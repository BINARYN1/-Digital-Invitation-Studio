---
name: seo-social-sharing
description: SEO and social sharing for Digital Invitation Studio. Covers meta tags, structured data, sitemap, and social previews.
---

# SEO & Social Sharing

## Purpose

Use this skill to understand and maintain SEO and social sharing for Digital Invitation Studio. Covers meta tags, structured data, sitemap, and social previews.

## When to use

- Improving SEO.
- Adding social previews.
- Fixing metadata issues.
- Before production release.

## SEO System

### Meta Tags

- Title.
- Description.
- Canonical URL.
- Open Graph.
- Twitter/X cards.

### Structured Data

- JSON-LD.
- Event schema.
- Organization schema.
- BreadcrumbList.

### Sitemap

- `api/sitemap.ts`.
- Dynamic generation.
- Public routes only.

### Robots

- `public/robots.txt`.
- No index for private routes.

### Social Previews

- Invitation-specific previews.
- OG image generation.
- Twitter card support.

## Common Mistakes

- Client-side only metadata.
- Missing OG images.
- Indexing private routes.
- Broken canonical URLs.

## Validation Checklist

- [ ] Meta tags present.
- [ ] Structured data valid.
- [ ] Sitemap generated.
- [ ] Robots configured.
- [ ] Social previews work.

## Related Files

- `src/components/Seo.tsx`
- `api/og.ts`
- `api/sitemap.ts`
- `public/robots.txt`
- `vercel.json`