---
name: supabase-backend-security
description: Audit and improve Supabase authentication, database access, RLS, storage, RSVP persistence and secret handling.
---

# Supabase Backend Security

## Purpose

Use this skill when working with Supabase, RSVP persistence, accounts, admin
screens, storage, migrations or environment variables.

## When to use

- Changing `src/lib/supabase.ts`, `remote.ts`, `account.ts` or `admin.ts`.
- Adding a migration.
- Reviewing RLS or storage policies.
- Preparing a release.

## Project rules

- Use only the publishable/anon key in frontend code.
- Never expose the service-role key.
- Document required variables in `.env.example`.
- Never commit real credentials.
- Public users may read only intended public invitation data.
- Owners may modify only their own invitations.
- RSVP submission must be validated and associated with the correct invitation.
- Do not weaken RLS to make a feature work.
- Do not apply destructive migrations without review.

## Common mistakes

- Putting a service-role key in `VITE_*`.
- Trusting client-provided invitation ownership.
- Allowing cross-invitation RSVP or view records.
- Storing secrets in commits.
- Claiming backend works without live credentials.

## Validation checklist

- [ ] `.env.example` is current.
- [ ] No secret in frontend code.
- [ ] RLS remains enabled.
- [ ] Public access is least-privilege.
- [ ] Live test status is documented.
- [ ] Migration risk is documented.
