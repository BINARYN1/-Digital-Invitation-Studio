---
name: supabase-data-security
description: Validate Supabase data model, security and permissions in Digital Invitation Studio.
---

# Supabase Data Security

## Purpose

Use this skill to verify that the Supabase data model, RLS policies, and
permissions are correct and secure.

## When to use

- Changing database schema or RLS policies.
- Before a production release.
- When a security issue is reported.

## Data model

| Table | Purpose |
|-------|---------|
| profiles | User profile data |
| categories | Template categories |
| templates | Template metadata |
| invitations | User invitations |
| guests | Guest lists |
| rsvps | RSVP responses |
| invitation_views | View tracking |

## Security rules

- Use only publishable/anon key in frontend code.
- Never expose service-role key.
- Enforce RLS on all tables.
- Owners may modify only their own invitations.
- Public users may read only intended public data.
- Do not weaken security to make features easier.
- Document required environment variables.

## Validation checklist

- [ ] RLS enabled on all tables.
- [ ] Ownership checks enforced.
- [ ] No service-role key in frontend.
- [ ] Environment variables documented.
- [ ] No cross-user data access.
- [ ] Admin routes protected.
- [ ] Upload validation works.
