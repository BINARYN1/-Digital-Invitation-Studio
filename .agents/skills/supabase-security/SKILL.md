---
name: supabase-security
description: Supabase security for Digital Invitation Studio. Covers authentication, authorization, RLS, and storage permissions.
---

# Supabase Security

## Purpose

Use this skill to understand and maintain Supabase security for Digital Invitation Studio. Covers authentication, authorization, RLS, and storage permissions.

## When to use

- Auditing security.
- Fixing permission issues.
- Reviewing RLS policies.
- Before production release.

## Security System

### Authentication

- Supabase Auth.
- Email/password.
- Session management.

### Authorization

- Role-based (customer, admin).
- Owner-based (invitations).
- RLS policies.

### Row Level Security

- All tables have RLS.
- Owner read/write/delete.
- Public read published.
- Admin full access.

### Storage Permissions

- Bucket: invitation-media.
- Owner-based folders.
- Public read.
- Owner write/delete.

### Security Rules

- Never expose secret keys.
- Never expose private data.
- Validate ownership on backend.
- Do not commit .env secrets.

## Common Mistakes

- Disabling RLS.
- Exposing secret keys.
- Missing ownership validation.
- Overly permissive policies.

## Validation Checklist

- [ ] RLS enabled on all tables.
- [ ] Policies correct.
- [ ] Storage permissions correct.
- [ ] No secret keys exposed.
- [ ] Ownership validated.

## Related Files

- `supabase/migrations/`
- `src/lib/account.ts`
- `src/lib/admin.ts`
- `src/lib/remote.ts`