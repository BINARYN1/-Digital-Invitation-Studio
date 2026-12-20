# Security Report

Date: 2026-12-21
Project: Digital Invitation Studio

## 1. Frontend Security

- Publishable/anon key only in frontend code (`VITE_SUPABASE_ANON_KEY`).
- Service-role key never reaches browser; app refuses to start with one.
- No secrets committed to repository.
- AI panel disabled by default (AI_API_KEY empty).
- Safe URL filter in `src/lib/safeUrl.ts` prevents SSRF.

## 2. Supabase Security

- VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY required in `.env.example`.
- RLS enabled on all tables: profiles, categories, templates, invitations,
  guests, rsvps, invitation_views.
- Row Level Security policies: 28 total (24 `public`, 4 `storage.objects`).
- `auth.users` → `profiles` → `invitations` → `guests`/`rsvps`/`invitation_views`
  cascade: ON DELETE CASCADE.
- Owners may modify only their own invitations.
- Public users may read only intended public invitation data.
- RSVP submission validated and associated with correct invitation ID.

## 3. Known Gaps (not tested in this pass)

- Live Supabase RLS with two users: not tested (no second account).
- Admin RPCs against real database: not tested (migrations may not be applied).
- OG image endpoint and sitemap on target host: untested.
- Dependency vulnerabilities: not audited with npm audit.

## 4. Documented Risks

- `invitations.template_id` FK not indexed; admin delete may be slow.
- `rsvps(guest_id, invitation_id)` and `invitation_views(guest_id, invitation_id)`
  not mandatorily linked to `guests(id, invitation_id)`.
- Text fields in invitations have no length limits.
- JSON fields have no shape validation.
- `invitation-media` bucket `public = true`; draft uploaded images accessible via URL.

## 5. Validation Checklist

- [ ] `.env.example` is current.
- [ ] No secret in frontend code.
- [ ] RLS remains enabled.
- [ ] Public access is least-privilege.
- [ ] Live test status documented.
- [ ] Migration risk documented.

## 6. Files Related to Security

- `.env.example` documents required variables.
- `src/lib/safeUrl.ts` prevents SSRF.
- `docs/SUPABASE-DB-AUDIT.md` documents database structure and RLS.
- `docs/SUPABASE-SAFE-MIGRATION-PLAN.md` documents migration safety.
