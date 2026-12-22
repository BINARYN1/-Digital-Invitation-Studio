# FastAPI Integration — Digital Invitation Studio

Date: 2026-12-22
Scope: a practical FastAPI integration plan for the product, if a separate Python backend is justified.

This document is a design plan. It does not claim a FastAPI backend has been built or verified.

## 1. Why FastAPI may fit

FastAPI is a reasonable choice here because it supports:

- typed routing
- request and response validation with Pydantic
- clear API documentation
- async request handling for I/O-bound work
- background tasks for non-interactive processing
- clean error handling

It is a good match for server-side services and contracts, not for replacing the React frontend.

## 2. When to add FastAPI

Add FastAPI only when there is a clear server-side need, such as:

- business logic that should not live in the browser
- shared processing services
- centralized AI orchestration with server-side key protection
- media or template automation that is easier server-side
- analytics or export processing
- a cleaner API boundary for future integrations

If the current architecture already meets the need, do not add FastAPI just to add it.

## 3. Proposed API shape

A practical API could be organized as:

- `/health`
- `/status`
- `/ai/*` for AI-related orchestration if used
- `/templates/*` for template validation or reporting
- `/media/*` for media helpers
- `/analytics/*` for reporting and export
- `/invitations/*` only if server-side invitation logic is added
- `/auth/*` only if authentication is added

Each route should have a clear responsibility and a typed contract.

## 4. Request and response schemas

Use Pydantic models for:

- incoming request bodies
- query parameters where appropriate
- response shapes
- error envelopes

Keep schemas explicit and avoid untyped dicts in important routes.

Example contract principles:

- validate required fields
- bound text lengths
- limit unexpected fields
- return predictable success and error shapes

## 5. Authentication and authorization

If authentication is needed, it should be deliberate and consistent with the rest of the product.

Possible approaches:

- keep Supabase auth as the identity system where it already fits
- use server-side session or token verification for protected routes
- enforce ownership and access rules on the server
- never trust the frontend alone for authorization

If Supabase remains the identity provider, Python should respect existing access rules rather than introduce a separate insecure trust model.

## 6. CORS

CORS should be configured explicitly.

Rules:

- allow only intended origins in production
- do not use wildcard CORS unless there is a real reason
- keep credentials and cookies handled carefully
- verify preflight behavior for the actual frontend origin

## 7. Error handling

Errors should be consistent and safe.

Good practice:

- return clear error shapes
- avoid leaking internal details
- distinguish client errors from server errors
- log appropriately without exposing sensitive data
- keep provider or database errors from revealing secrets

## 8. API documentation

FastAPI can provide automatic documentation.

Use it for:

- route discovery
- request/response shape clarity
- developer onboarding

Do not rely on documentation alone for security or correctness.

## 9. Environment variables

Backend environment should be separated from frontend environment.

Rules:

- never prefix provider secrets with `VITE_`
- keep secrets out of frontend bundles
- use separate `.env` or environment configuration for backend
- document required variables without committing values

## 10. Frontend API client

The frontend should talk to the backend through a small typed client.

Good practice:

- centralize the API client
- keep request construction consistent
- handle errors in one place where possible
- keep the client thin and focused
- avoid duplicating backend business logic in the browser

## 11. Integration boundaries

A clean split could look like this:

- frontend owns the interactive experience and rendering
- backend owns server-side logic, processing, orchestration, and reporting
- Supabase owns shared storage and access control where appropriate
- AI provider keys stay server-side
- media and template automation can live in scripts or backend services

## 12. What FastAPI should not become

FastAPI should not become:

- a dumping ground for unrelated logic
- a duplicate of frontend behavior
- a second database
- a way to bypass existing Supabase security
- a place to expose secrets
- a reason to migrate everything at once

## 13. Recommended first integration steps

If FastAPI is adopted, start small:

1. define the API contract for one real need
2. add a minimal FastAPI app with health and status routes
3. add Pydantic schemas for that need
4. connect one frontend flow to it
5. add error handling and CORS
6. add tests for the contract
7. expand only after the first integration is verified

## 14. Verdict

FastAPI is a sensible backend option for Digital Invitation Studio if server-side logic, automation, AI orchestration, or reporting justifies it.

It should be added as a focused service with clear contracts, careful security, and Supabase alignment, not as a full rewrite of the product.
