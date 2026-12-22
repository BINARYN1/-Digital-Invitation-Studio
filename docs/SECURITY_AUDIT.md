# Security Audit — Digital Invitation Studio

Date: 2026-12-22
Scope: security review of the real code, with honest separation of verified behavior and unverified cloud behavior.

## 1. How this audit was done

This audit is based on reading the relevant source modules and the existing project docs. It is not based on live credentials, a live authenticated backend, or a penetration test.

Where a behavior depends on Supabase credentials, migrations, or a live backend, it is listed as not verified rather than assumed.

## 2. Verified strengths

### 2.1 No API key is sent to the browser as a service-role secret

The Supabase client in `src/lib/supabase.ts` is created only when the environment is configured, and the project instructions expect only the publishable/anon key in the browser.

The client code also includes an explicit check that refuses a key that appears to contain a `service_role` claim. That is a good defense against accidentally using a service-role key in the frontend.

### 2.2 Public invitation access is limited in the code

`fetchPublicInvitation` in `src/lib/remote.ts` selects only published invitations and filters by slug. If the backend and RLS are configured correctly, this should limit public access to published rows only.

### 2.3 URL input is guarded

`src/lib/safeUrl.ts` provides an allow-list for link, image, and video URLs. It rejects `javascript:`, `data:text/html`, control characters, and other unsafe schemes. It also validates hostname, username, password, and protocol for HTTP/HTTPS URLs.

That reduces the risk of storing and rendering unsafe user-typed URLs.

### 2.4 Media uploads are sanitized in the app

`src/lib/image.ts` validates images by sniffing real bytes, not only by MIME type or file name. It checks:

- accepted image types
- file size
- dimensions and pixel count
- canvas decode ability

It also re-encodes images through a canvas, which strips embedded EXIF/GPS metadata and other metadata blocks. The app never writes a raw data URL into storage for upload.

### 2.5 Storage key naming is constrained

Upload helpers constrain storage object paths and names:

- slashes, `..`, and control characters are removed or replaced
- names are capped in length
- uploads go through `invitation-media` bucket paths like `userId/safeName`

That reduces the chance of path injection and unexpected storage keys.

### 2.6 Errors are reported through a structured error layer

The remote module uses `AppError`, `reportError`, and `supabaseError` instead of leaking raw database messages to users in many cases.

For example, a duplicate RSVP is handled as a user-facing conflict message rather than exposing the raw constraint details by default.

## 3. Security concerns and risks

### 3.1 Cloud security depends on unverified backend configuration

The app assumes RLS protects invitations, guests, RSVP, views, and storage. That assumption is sound in principle, but it cannot be verified in this environment because no live credentials or migrations were available.

If RLS policies, table permissions, or storage policies are not configured correctly, then:

- published invitation access could be too broad
- owner-only operations could be exposed
- storage writes or deletes could be mis-scoped

This is the single biggest security dependency in the project.

### 3.2 Guest tokens and personal links must remain scoped

The code uses personal guest tokens and a `guest_by_token` RPC-style lookup. That is a reasonable design, but its safety depends on:

- how tokens are generated
- how they are stored
- how the RPC or equivalent policy limits access
- whether the token space is large enough and not predictable in a harmful way

Token generation and token policy were not fully verified here.

### 3.3 Storage access must be owner-scoped

Upload and delete helpers rely on bucket access rules and owner-only RLS. If bucket policies are too permissive, one user could read or remove another user’s media.

The app path is designed to store under a user path, which is good, but it does not replace correct bucket policies.

### 3.4 Public cache and offline behavior must not leak private data

The app uses a local public cache for published invitations. That is reasonable, but the cache must be scoped to public data only. Private invitation data should not be cached or readable by other users on the same device if they should not see it.

### 3.5 User input validation is present but not exhaustive

Safe URL handling and image validation exist. However, free-text fields, event details, and other user content can still introduce issues such as:

- overly long input
- unexpected characters
- rendering edge cases

Validation should be reviewed for each user-facing field, not only for URLs and images.

### 3.6 Dependency risk should be checked regularly

The project uses third-party packages including React, React Router, Three.js, React Three Fiber, Supabase JS, GSAP, Lenis, and QRCode.

These should be checked for known vulnerabilities and unnecessary transitive dependencies over time. The audit was not executed in this environment, so no live vulnerability verdict is claimed here.

## 4. Environment and secrets

### 4.1 Secrets should stay out of commits

The project uses `.env` for Supabase and other settings. Secrets must not be committed.

### 4.2 Environment variables must be treated carefully

Any variable exposed to the browser should be reviewed before use. In particular:

- `VITE_*` variables are shipped to the client
- only the publishable key should be exposed there
- service-role keys must not be placed in client environment variables

The current Supabase client code already reflects this discipline.

## 5. Authentication and authorization assumptions

### 5.1 Authentication is optional in the local-first product

The app works without authentication for local use. That is a product choice, not a security failure by itself.

### 5.2 Authorization depends on RLS and owner checks

Owner-only operations such as removing invitations, removing guests, and some media operations should be protected by RLS and owner checks.

That is the expected design. It must be verified on a live backend to be trusted.

## 6. Public invitation behavior

Public invitation pages should:

- expose only published content
- not reveal private fields
- not allow modification through the public route
- not reveal owner or guest identity except where intentionally shared

The current code is designed around that model. Whether it holds in practice depends on the backend and cache behavior.

## 7. What was not verified

The following were not verified in this audit:

- live Supabase credentials
- RLS policies
- storage bucket policies
- migrations
- token generation quality
- real authenticated flows
- real storage upload and delete behavior
- production analytics or event exposure
- live dependency vulnerability scan

## 8. Recommended security priorities

1. Verify RLS and storage policies on a live backend before trusting multi-user behavior.
2. Confirm token generation is robust and guest links are properly scoped.
3. Keep secrets out of commits and out of client environment variables.
4. Run dependency vulnerability checks periodically.
5. Keep URL and image validation in place and extend field-level validation where needed.
6. Ensure public cache only stores public data.
7. Review error messages so they do not leak sensitive internal details.

## 9. Security verdict

The code shows good security discipline in several important areas: publishable-key-only client creation, a service-role key guard, safe URL handling, image byte validation and metadata stripping, and constrained storage paths.

The main remaining risk is that the cloud security model depends on backend configuration that was not available for verification. Until that is checked on a live backend, the cloud authorization and storage behavior should be treated as designed but not verified.
