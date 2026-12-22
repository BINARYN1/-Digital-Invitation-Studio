# SEO Audit — Digital Invitation Studio

Date: 2026-12-22
Scope: on-page SEO, metadata, social sharing, and indexability based on the real project code and docs.

This audit is based on the Seo component, the sitemap generation script, the public invitation page, and the existing SEO/social docs in the project. It does not claim live search rankings, live crawler behavior, or live analytics.

## 1. Title and description handling

The Seo component already supports:

- clamped page title with site suffix
- clamped meta description
- canonical URL
- locale setting
- noindex for draft/private screens

Strengths:

- titles and descriptions are managed per route
- canonical behavior is explicit
- noindex is applied to editor, admin, and non-published invitation pages

Problems to watch:

- some routes may still reuse similar descriptions if they are not given unique copy
- template pages need meaningful per-template descriptions, not only generated labels
- multilingual pages need metadata that matches the active language

## 2. Canonical and alternate links

The Seo component sets a canonical URL and also renders alternate links for `uz`, `ru`, and `en` based on the current locale.

This is a reasonable pattern, but it depends on:

- whether the routes truly have language variants
- whether the alternate links point to real localized pages
- whether query-based language switching is intended to be indexed

If alternate links are mostly virtual, they should be treated carefully so search engines do not index duplicate or low-value variants.

## 3. Indexing rules

Good behavior in the current design:

- draft and private invitation pages can be marked noindex
- editor and admin screens are intended to stay out of search
- public invitation pages can be indexed when published

This separation is important. The main risk is accidental indexing of non-public or low-value pages.

## 4. Sitemap

The sitemap script generates `public/sitemap.xml` from `src/lib/templates/sitemap-paths.json` and includes:

- homepage
- catalog
- category pages
- template pages
- privacy and terms pages

For a hosted deployment, the project also references a server-side sitemap route that can include published invitations.

This is a solid base because template pages and catalog pages are included, and published invitation URLs can be added through the hosting route.

Needs:

- the sitemap must be regenerated when templates change
- the hosted sitemap route depends on Supabase being configured
- sitemap entries should only include pages that are genuinely useful to index

## 5. Robots handling

The Seo component sets robots directives:

- public pages can be indexed and followed
- noindex pages use noindex, nofollow

This is the right direction. The main task is to keep the rule consistent across all routes and to avoid accidental indexing of editor/admin/draft states.

## 6. Social metadata

The Seo component sets:

- Open Graph title, description, type, url, site name, locale, image, and image metadata
- Twitter card meta tags
- a managed JSON-LD block

Strengths:

- public invitation pages can include structured metadata
- images are handled through absolute URL resolution
- JSON-LD is rendered with escaping

Watch-outs:

- social preview images must be real and accessible
- OG image metadata should match what is actually available
- public invitation pages must not expose private guest information in metadata

## 7. Structured data

The public invitation page builds an `Event` JSON-LD block including:

- name
- start date
- description
- url
- image
- event status
- organizer
- location

This is useful and appropriate for published invitations.

Needs:

- the Event schema should only be used when the invitation really has the required fields
- the organizer and location data should be accurate
- structured data should not be emitted for drafts or private pages

## 8. Internal links and heading hierarchy

The app uses React Router for internal navigation and renders structured headings in its pages.

Good practice:

- keep navigation consistent
- keep one clear H1 per page
- keep heading hierarchy sensible
- use semantic elements where appropriate

The audit cannot fully verify every route’s heading order from the source alone, so this should be checked at render time for the most important pages.

## 9. Image alt text and media

Images in public pages should have meaningful context. The public invitation page uses cover-derived social images and template photos.

Needs:

- meaningful alt text where images convey content
- real accessible images for social previews
- avoid broken image references and data URLs in social metadata unless they are intentionally used there

## 10. Multilingual metadata

The project supports Uzbek, Russian, and English in the Seo component and in the UI.

Good practice:

- set `html lang` based on the active locale
- keep metadata language-consistent
- avoid mixing languages on one page

The main risk is that some content may still be mostly Uzbek even when the UI is switched, which weakens multilingual SEO.

## 11. Public invitation privacy in metadata

The public invitation page sets noindex in certain cases and uses public view helpers for published content.

This is important. Metadata must be built from published content only, and it must not reveal guest names, guest lists, or private organizer details.

## 12. Performance-related SEO

SEO also depends on performance and crawlability.

Known project strengths:

- route-level code splitting
- Three.js chunk separation
- lazy image loading in places

Known limits:

- some chunks are large
- public pages depend on media, fonts, and optional 3D
- social preview scrapers may not execute JavaScript the same way a browser does

The practical SEO focus should be on making the most important public pages fast and crawlable, not on claiming Lighthouse numbers.

## 13. What was verified

Verified from the source and docs:

- Seo component metadata handling
- sitemap generation approach
- public invitation JSON-LD and social metadata approach
- noindex handling for non-public pages
- existing analytics and SEO docs in the project

Not verified here:

- live crawler behavior
- live search rankings
- live social preview scrapes
- live sitemap delivery on the production host
- real page-level performance measurements

## 14. Top SEO priorities

1. Make every important public page have a unique title and description.
2. Keep canonical and noindex rules consistent.
3. Keep template pages meaningful and not nearly identical.
4. Keep social preview images real and accessible.
5. Keep structured data accurate for published invitations only.
6. Keep multilingual metadata accurate where real localized content exists.
7. Keep public pages fast and crawlable where possible.
