# Python Security — Digital Invitation Studio

Date: 2026-12-22
Scope: security principles for any Python backend, automation, or media processing added to the project.

This document is a security guide. It does not claim a Python backend has been built, tested, or verified.

## 1. Core security principles

Any Python addition should follow the same security posture as the rest of the product:

- keep secrets server-side
- validate all input
- treat user data as untrusted
- minimize what is exposed
- enforce access control on the server
- avoid executing or serving untrusted files
- review dependencies

## 2. Secret management

Secrets must stay out of the frontend and out of repositories.

Rules:

- provider keys, database credentials, and other secrets stay server-side
- never prefix provider secrets with `VITE_`
- never commit `.env` files with secrets
- use separate backend environment configuration
- document required variables without committing values
- rotate or review secrets if exposure is suspected

## 3. Input validation

Python services must validate input strictly.

Rules:

- define schemas for request bodies and parameters
- reject unexpected fields where appropriate
- limit text lengths
- validate identifiers, slugs, and tokens
- validate file metadata before trusting it
- normalize and sanitize paths and names

Validation should happen before any processing or storage.

## 4. Authentication and authorization

If authentication is added, it must be deliberate.

Rules:

- do not invent a weak custom auth model without a clear reason
- respect existing Supabase identity and access rules where they are used
- enforce ownership on the server
- avoid trusting client claims alone
- separate public routes from protected routes clearly

Authorization should be enforced where data ownership matters, especially for invitations, guests, RSVPs, and private media.

## 5. CORS

CORS must be configured explicitly.

Rules:

- allow only the intended frontend origins in production
- do not use broad wildcard policies unless there is a real need
- handle credentials carefully
- verify preflight behavior
- keep API and frontend origins aligned in policy

## 6. File upload security

Media handling is a high-risk area.

Rules:

- validate file type by content where possible
- enforce size limits
- restrict allowed formats
- sanitize filenames and paths
- store files with safe names
- never execute uploaded files
- never trust MIME types alone
- scan or reject suspicious inputs
- limit batch processing exposure

For image and video pipelines, validation should happen before processing and storage.

## 7. Path and command safety

Python automation and media scripts must avoid path traversal and command injection risks.

Rules:

- do not build paths from unchecked user input
- restrict allowed characters in storage keys and filenames
- avoid shell execution of user-controlled strings
- prefer safe libraries over manual command construction
- bound and review any subprocess usage

## 8. Rate limiting and abuse control

Server-side services should be protected from abuse.

Rules:

- consider rate limits on API routes
- limit repeated expensive operations
- cap request sizes
- avoid free unlimited processing endpoints
- monitor for unusual patterns where possible

This is especially important for AI, media processing, and export endpoints.

## 9. Dependency security

Python dependencies should be reviewed periodically.

Rules:

- keep dependencies minimal
- review new packages before adding them
- check for known vulnerabilities when practical
- prefer well-maintained libraries
- avoid unnecessary transitive dependency growth
- document major dependencies and their purpose

## 10. Logging and observability

Logging should be useful without leaking sensitive data.

Rules:

- log operational events, not secrets
- avoid logging full request bodies that may contain personal data
- avoid logging provider responses that may contain sensitive details
- keep logs reviewable
- distinguish normal events from errors

## 11. Data privacy

Python services must respect privacy.

Rules:

- minimize data sent to external providers
- avoid exposing private guest information
- keep invitation and RSVP data access scoped
- respect public versus private boundaries
- do not invent or expose analytics data

## 12. Media-specific security

Media processing has special risks.

Rules:

- validate images before processing
- be careful with video and audio inputs
- avoid processing files that fail validation
- limit resource usage
- isolate processing where practical
- review batch operations before they run

## 13. Testing security assumptions

Security should be tested, not assumed.

Useful tests:

- invalid input rejection
- missing field handling
- unauthorized access attempts
- oversized or unsupported file handling
- malformed identifiers and tokens
- failure-path behavior
- provider and database failure handling

Security tests should cover real implemented behavior.

## 14. What Python security should not do

Python security should not:

- expose secrets in code, logs, or responses
- trust the frontend for sensitive authorization
- process files without validation
- bypass existing Supabase security or RLS assumptions
- introduce weak authentication for important data
- claim safety without review and testing

## 15. Verdict

Python can be added securely to Digital Invitation Studio if it follows strict input validation, secret protection, access control, careful file handling, and conservative dependency use.

Security should be designed into each Python addition from the start, not bolted on later.
