---
name: seo-and-social-sharing
description: Validate and improve SEO and social sharing for Digital Invitation Studio public pages.
---

# SEO, Social Sharing & Public Discovery

## Purpose

Use this skill to verify that public invitation pages have proper metadata, sharing
capabilities, and discoverability. Covers page titles, meta descriptions,
canonical URLs, Open Graph, Twitter cards, sitemap, robots, and structured data.

## When to use

- Adding or changing public page metadata.
- Improving share links or social previews.
- Before a production release.
- When a SEO or sharing bug is reported.
- When adding new public routes.

## SEO Audit

### Page Titles

- **Format**: `{Title} — {Site Name}`.
- **Max length**: 80 characters.
- **Unique per page**: Yes.
- **No keyword stuffing**: Only relevant terms.
- **Language**: Matches page language.

### Meta Descriptions

- **Max length**: 180 characters.
- **Unique per page**: Yes.
- **Relevant content**: Describes page accurately.
- **Call to action**: Where appropriate.
- **No auto-generated junk**: Manual or derived from content.

### Canonical URLs

- **Format**: Absolute URL without query/hash.
- **Self-referencing**: Yes for public pages.
- **No canonical on noindex**: Removed for draft/private.
- **Language variants**: `?lang=` parameter.
- **Stable**: Does not change on content updates.

### Heading Hierarchy

- **H1**: One per page, describes main content.
- **H2-H6**: Proper nesting.
- **No skipped levels**: H1 then H2, not H1 then H3.
- **Semantic**: Headings describe sections.
- **Screen reader friendly**: Logical order.

### Robots Directives

| Page Type | Directive |
|-----------|-----------|
| Public invitation | `index, follow, max-image-preview:large` |
| Draft/private | `noindex, nofollow` |
| Admin | `noindex, nofollow` |
| Editor | `noindex, nofollow` |
| Template gallery | `index, follow` |

### Sitemap

- **Location**: `/sitemap.xml` (if configured).
- **Public routes only**: No admin/editor/private.
- **Updated on publish**: New invitations added.
- **Format**: XML with `<urlset>`.
- **Priority**: Home (1.0), invitations (0.8), templates (0.6).

### Structured Metadata (JSON-LD)

- **Event schema**: For published invitations (Event type).
- **Organization schema**: For site (Organization type).
- **BreadcrumbList**: For navigation.
- **ImageObject**: For cover photos.
- **Place**: For venue information.

## Social Previews

### Open Graph

| Property | Value |
|----------|-------|
| og:title | Page title |
| og:description | Page description |
| og:type | website / article / profile |
| og:url | Canonical URL |
| og:site_name | Taklifnoma Studio |
| og:locale | uz_UZ / ru_RU / en_US |
| og:image | Cover photo URL |
| og:image:width | 1392 |
| og:image:height | 752 |
| og:image:alt | Title text |

### Twitter Card

| Property | Value |
|----------|-------|
| twitter:card | summary_large_image / summary |
| twitter:title | Page title |
| twitter:description | Page description |
| twitter:image | Cover photo URL |

### Preview Images

- **Source**: Invitation cover photo or template cover.
- **Format**: JPEG or WebP.
- **Size**: 1392×752 (16:9).
- **Fallback**: Template cover if no invitation photo.
- **No data URLs**: Only http(s) images.
- **Absolute URL**: Required for social crawlers.

## URL Architecture

### Public Invitation URLs

- **Format**: `/i/{slug}`.
- **Slug**: Unique, stable, human-readable.
- **No query params**: For canonical (except lang).
- **No trailing slash**: Consistent.
- **Case-insensitive**: Lowercase preferred.

### Template URLs

- **Format**: `/shablon/{id}` or `/template/{id}`.
- **ID**: Template identifier.
- **Stable**: Does not change.

### Error Pages

| Scenario | Response |
|----------|----------|
| Missing invitation | 404 page with helpful message |
| Invalid slug | 404 page |
| Unpublished invitation | 404 or "not available" page |
| Private invitation | 404 (do not reveal existence) |
| Server error | 500 page with retry option |

## Performance

### Public Page Loading

- **Code splitting**: Dynamic imports for heavy components.
- **Lazy loading**: Images below fold.
- **Preload**: Cover image and critical CSS.
- **Caching**: Service worker for static assets.
- **Compression**: Gzip/Brotli.

### Rendering

- **SSR/SSG**: Where possible.
- **Hydration**: Minimal JavaScript.
- **Core Web Vitals**: LCP, FID, CLS targets.
- **Mobile-first**: Responsive design.

## Security

### Private Data Protection

- **No admin details**: In public metadata.
- **No guest list**: In public HTML.
- **No RSVP data**: In public metadata.
- **No draft content**: In public cache.
- **No invitation ID**: In public URL (use slug).

### Metadata Safety

- **Text only**: No HTML injection.
- **Escaped values**: JSON.stringify for JSON-LD.
- **No user input in title**: Sanitized.
- **No script injection**: Content treated as text.

## Testing

### Metadata Verification

- [ ] Page title present and correct.
- [ ] Meta description present and correct.
- [ ] Canonical URL correct.
- [ ] Open Graph tags complete.
- [ ] Twitter card tags complete.
- [ ] JSON-LD valid.
- [ ] Robots directive correct.

### Sharing Behavior

- [ ] Facebook debugger shows preview.
- [ ] Twitter card validator shows preview.
- [ ] LinkedIn preview works.
- [ ] Telegram preview works.
- [ ] WhatsApp preview works.
- [ ] Copy link works.
- [ ] Native share works.

### Error Pages

- [ ] 404 for missing invitation.
- [ ] 404 for invalid slug.
- [ ] No data leak on error.
- [ ] Helpful error message.
- [ ] Retry option for server errors.

## Project Rules

- Do not claim private invitations are publicly discoverable.
- Ensure private data is not included in public metadata.
- Use meaningful fallback when invitation data is unavailable.
- Do not create fake custom-domain functionality.
- No HTML injection in metadata.
- Text values only in meta tags.

## Related Skills

- `internationalization`: Multi-language metadata.
- `responsive-quality-assurance`: Mobile SEO.
- `production-product-qa`: Final verification gate.
- `production-release-engineering`: Build and deploy.
