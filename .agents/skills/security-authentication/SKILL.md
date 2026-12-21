---
name: security-authentication
description: Comprehensive security audit for Digital Invitation Studio authentication and data protection.
---

# Security, Authentication & Data Protection

## Purpose

Use this skill to perform a security audit of the Digital Invitation Studio.
Inspect authentication, authorization, Supabase, input validation, file uploads,
secrets, and error handling. Do not claim security certification unless verified.

## When to use

- Performing a security audit.
- Before a production release.
- When a security issue is reported.
- When adding authentication features.
- When modifying Supabase policies.

## Authentication

### Login
- **Method**: Email/password via Supabase Auth.
- **Validation**: Client-side + server-side.
- **Error handling**: Generic messages (no account enumeration).
- **Rate limiting**: Supabase built-in.
- **HTTPS**: Required in production.

### Logout
- **Session cleared**: Local storage and cookies.
- **Redirect**: To login or home page.
- **Token invalidated**: Server-side.

### Session Handling
- **Token storage**: Supabase manages (httpOnly cookie or localStorage).
- **Auto-refresh**: Token refreshed before expiry.
- **Expired sessions**: Redirect to login.
- **Concurrent sessions**: Allowed (multi-device).

### Protected Routes
- **Frontend**: Route guards check auth state.
- **Backend**: RLS enforces ownership.
- **Admin routes**: Role-based access.
- **No frontend-only protection**: Backend always enforces.

### Expired Sessions
- **Detection**: 401/403 from Supabase.
- **Action**: Redirect to login.
- **Message**: "Session expired. Please sign in again."
- **Data preserved**: Draft saved to localStorage.

### Unauthorized Access
- **403 response**: For non-admin accessing admin.
- **404 response**: For private invitations (don't reveal existence).
- **No data leak**: Error messages don't expose internals.

## Authorization

### Row Level Security (RLS)

| Table | Policy | Enforcement |
|-------|--------|-------------|
| profiles | Own profile only | `auth.uid() = id` |
| invitations | Own invitations + public published | `auth.uid() = user_id` OR `published = true` |
| guests | Own invitation guests | `auth.uid() = invitation.user_id` |
| rsvps | Public insert, owner read | `invitation.published = true` for insert |
| invitation_views | Public insert, owner read | `invitation.published = true` for insert |
| templates | Public read, admin write | `archived = false` for read |
| categories | Public read, admin write | `true` for read |

### Ownership Enforcement
- **Client-side**: `user_id` checked in queries.
- **Server-side**: RLS policies enforce ownership.
- **No trust in client**: Backend always validates.
- **Cross-user access**: Prevented by RLS.

## Supabase

### Database Policies
- **RLS enabled**: All tables.
- **Policies documented**: In migrations.
- **No policy bypass**: Service role only for admin operations.
- **Policy testing**: Manual verification required.

### Storage Access
- **Buckets**: `media`, `covers`, `avatars`.
- **Public read**: For published invitations.
- **Authenticated write**: For own uploads.
- **Size limits**: Enforced by Supabase.
- **File type**: Validated by client and server.

### Public and Private Data

| Data Type | Public | Private |
|-----------|--------|---------|
| Published invitation content | Yes | — |
| Draft invitations | No | Owner only |
| Guest lists | No | Owner only |
| RSVP responses | No | Owner only |
| User profiles | No | Owner only |
| Admin data | No | Admin only |
| Templates | Yes | — |
| Media (published) | Yes | — |
| Media (draft) | No | Owner only |

### Environment Variables

| Variable | Frontend | Secret |
|----------|----------|--------|
| `VITE_SUPABASE_URL` | Yes | No |
| `VITE_SUPABASE_ANON_KEY` | Yes | No |
| `VITE_SITE_URL` | Yes | No |
| `SUPABASE_SERVICE_ROLE_KEY` | No | Yes |
| `SUPABASE_DB_PASSWORD` | No | Yes |

- **`.env.example`**: Documents required variables.
- **`.env`**: Gitignored, never committed.
- **No secrets in frontend**: Only anon key.

## Input Validation

### Client-Side
- **Form validation**: Required fields, format, length.
- **File validation**: Type, size, dimensions.
- **URL validation**: Protocol, domain.
- **XSS prevention**: React escapes by default.
- **Sanitization**: For rich text (if applicable).

### Server-Side
- **RLS policies**: Enforce ownership.
- **Check constraints**: Database-level validation.
- **Foreign keys**: Referential integrity.
- **Type validation**: PostgreSQL types.

### Common Invalid Inputs

| Input | Validation | Response |
|-------|------------|----------|
| Empty required field | Client + server | Error message |
| Invalid email | Client + server | Format error |
| Oversized file | Client + server | Size error |
| Wrong file type | Client + server | Type error |
| SQL injection | Server (parameterized) | Safe (no injection) |
| XSS attempt | Client (React) + server | Escaped |
| Path traversal | Server | Blocked |

## File Uploads

### Security Checks

- **File type**: JPEG, PNG, WebP, MP4, WebM.
- **File size**: Max 10MB per file.
- **Dimensions**: Max 4096×4096.
- **Filename**: Sanitized, no path traversal.
- **Storage path**: User-scoped (`{user_id}/{file_id}`).
- **Access control**: RLS on storage buckets.

### Upload Flow
1. Client validates type and size.
2. Client generates unique filename.
3. Upload to Supabase Storage.
4. Server validates and stores.
5. URL returned to client.
6. URL stored in invitation data.

## Secrets

### Never Expose
- **Service role key**: Only in backend/edge functions.
- **Database password**: Only in server config.
- **API keys**: Only in backend.
- **Private keys**: Never in frontend.

### Frontend Keys
- **Anon key**: Safe to expose (RLS protects data).
- **Site URL**: Public information.
- **No secret in `VITE_*`**: Except anon key and URL.

### Git Safety
- **`.env`**: Gitignored.
- **`.env.example`**: Only placeholders.
- **No secrets in commits**: Pre-commit hooks recommended.
- **Secret scanning**: GitHub secret scanning enabled.

## Error Handling

### No Sensitive Information
- **Generic messages**: "Operation failed. Try again."
- **No stack traces**: In production.
- **No SQL errors**: Exposed to users.
- **No internal paths**: In error messages.
- **No database details**: In client errors.

### Error Categories

| Error Type | User Message | Logged |
|------------|--------------|--------|
| Auth failure | "Invalid credentials." | Yes (server) |
| Permission denied | "You don't have permission." | Yes (server) |
| Not found | "Not found." | No |
| Server error | "Something went wrong." | Yes (server) |
| Network error | "Check your connection." | No |

## Testing

### Unauthorized Access Tests

- [ ] Access admin page without login → redirect.
- [ ] Access admin page as non-admin → 403.
- [ ] Access private invitation → 404.
- [ ] Access draft invitation → 404.
- [ ] Modify another user's invitation → blocked by RLS.
- [ ] Delete another user's invitation → blocked by RLS.
- [ ] Submit RSVP to unpublished invitation → blocked.

### Invalid Input Tests

- [ ] Empty required field → validation error.
- [ ] Invalid email format → validation error.
- [ ] Oversized file upload → size error.
- [ ] Wrong file type → type error.
- [ ] SQL injection attempt → safe (parameterized).
- [ ] XSS attempt in text field → escaped.
- [ ] Path traversal in filename → blocked.

### Secret Exposure Tests

- [ ] No service role key in frontend bundle.
- [ ] No secrets in git history.
- [ ] `.env` not committed.
- [ ] Error messages don't expose internals.

## Project Rules

- **Do not claim security certification** unless verified.
- **Do not weaken RLS** to make features work.
- **Do not trust client-side validation** alone.
- **Do not expose secrets** in frontend or commits.
- **Do not expose internal errors** to users.
- **Test unauthorized access** safely.
- **Document security decisions**.

## Important Notes

- Live Supabase testing blocked by missing credentials.
- Security claims limited to code review and architecture analysis.
- Real-world security depends on deployment configuration.
- Penetration testing recommended before production.

## Related Skills

- `supabase-backend-security`: Backend security details.
- `supabase-data-security`: Data model security.
- `admin-dashboard`: Admin access control.
- `production-release-engineering`: Build and deploy.
- `production-product-qa`: Final verification gate.
