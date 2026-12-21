---
name: url-infrastructure
description: Custom domains, smart URL management and invitation link infrastructure for Digital Invitation Studio. Covers slugs, URL changes, redirects, custom domain states, verification, SSL, mapping, link health, QR config, privacy-conscious analytics and SEO metadata.
---

# Custom Domains & Invitation Link Infrastructure

## Purpose

Use this skill to maintain invitation URLs, custom domains, redirects and QR links.

## When to use

- Changing invitation URLs or slugs.
- Working on domain setup.
- Debugging link health or redirects.
- Before production release.

## Existing routes (do not break)

- `/i/:slug`
- `/i/:slug/g/:token`

## Slug rules

- Lowercase `a-z0-9-`, 2..64 chars.
- Normalize Uzbek apostrophes and Cyrillic.
- Block reserved words.
- Collision suffix is random.
- Slugs are not authorization.

## Redirect rules

- No loops. No open redirects. Relative paths only.
- Do not redirect revoked/private invitations to public content.

## Domain states

not_configured, verification_pending, verified, dns_misconfigured, ssl_pending, active, failed, removed.
Active only after verification AND SSL.

## Common Mistakes

- Marking a domain verified on text entry alone.
- QR from a preview URL.
- Claiming QR attribution without a real signal.
- Deleting redirect history.

## Validation Checklist

- [ ] Slug normalization correct.
- [ ] Collision handling works.
- [ ] Reserved slugs blocked.
- [ ] Redirect loop check passes.
- [ ] Safe redirect path check passes.
- [ ] Domain activation blocked until verified + SSL.
- [ ] Mapping owner check enforced.
- [ ] Link health messages localized.
- [ ] QR config rejects preview URLs.
- [ ] SEO robots noindex for private.

## Related Files

- `src/lib/url-infrastructure.ts`
- `src/lib/id.ts`
- `src/lib/qr.ts`
- `docs/URL-INFRASTRUCTURE.md`