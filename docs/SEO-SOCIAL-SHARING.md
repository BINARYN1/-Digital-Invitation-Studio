# SEO, Social Sharing & Public Discovery

Date: 2026-12-21
Project: Digital Invitation Studio

## 1. SEO Audit

### Page Titles
- **Format**: `{Title} — {Site Name}`.
- **Max length**: 80 characters.
- **Unique per page**: Yes.

### Meta Descriptions
- **Max length**: 180 characters.
- **Unique per page**: Yes.
- **Relevant content**: Describes page accurately.

### Canonical URLs
- **Format**: Absolute URL without query/hash.
- **Self-referencing**: Yes for public pages.
- **No canonical on noindex**: Removed for draft/private.

### Heading Hierarchy
- **H1**: One per page.
- **H2-H6**: Proper nesting.
- **No skipped levels**.

### Robots Directives

| Page Type | Directive |
|-----------|-----------|
| Public invitation | `index, follow, max-image-preview:large` |
| Draft/private | `noindex, nofollow` |
| Admin | `noindex, nofollow` |
| Editor | `noindex, nofollow` |

### Sitemap
- **Location**: `/sitemap.xml` (if configured).
- **Public routes only**.

### Structured Metadata (JSON-LD)
- **Event schema**: For published invitations.
- **Organization schema**: For site.
- **BreadcrumbList**: For navigation.

## 2. Social Previews

### Open Graph

| Property | Value |
|----------|-------|
| og:title | Page title |
| og:description | Page description |
| og:type | website / article / profile |
| og:url | Canonical URL |
| og:site_name | Taklifnoma Studio |
| og:locale | uz_UZ / ru_RU / en_US |
| og:image | Cover photo URL (1392×752) |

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

## 3. URL Architecture

### Public Invitation URLs
- **Format**: `/i/{slug}`.
- **Slug**: Unique, stable, human-readable.

### Error Pages

| Scenario | Response |
|----------|----------|
| Missing invitation | 404 page |
| Invalid slug | 404 page |
| Unpublished invitation | 404 or "not available" |
| Private invitation | 404 (do not reveal existence) |
| Server error | 500 page with retry |

## 4. Performance

### Public Page Loading
- **Code splitting**: Dynamic imports.
- **Lazy loading**: Images below fold.
- **Preload**: Cover image and critical CSS.
- **Caching**: Service worker for static assets.

### Rendering
- **Core Web Vitals**: LCP, FID, CLS targets.
- **Mobile-first**: Responsive design.

## 5. Security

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

## 6. Testing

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

## 7. Related Skills

- `internationalization`: Multi-language metadata.
- `responsive-quality-assurance`: Mobile SEO.
- `production-product-qa`: Final verification gate.
- `production-release-engineering`: Build and deploy.
