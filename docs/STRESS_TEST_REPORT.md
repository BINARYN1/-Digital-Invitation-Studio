# Stress Test and Failure Report

Date: 2026-12-23. Baseline: `a5bfb59`. Environment: Windows, Chromium via Playwright, local preview build, no live Supabase/Vercel.

## Bug found and fixed

**BUG-01 — P1: malformed saved invitation crashes main pages**
- Affected: `src/lib/storage.ts`, `src/components/SystemNotices.tsx`.
- Reproduction: put `{"invitations":[null,{"id":"broken"}]}` into `localStorage['taklifnoma-studio.v1']`, then open `/boshqaruv` or `/shablonlar`.
- Expected: readable invitations load; unreadable records are skipped with a clear warning.
- Actual before fix: both pages rendered the global error page ("Nimadir noto‘g‘ri ketdi").
- Root cause: `loadState()` accepted any array as `invitations` without checking record structure.
- Fix: `sanitizeInvitation()` validates each record, filters invalid guests/RSVPs/views, normalizes seats and version arrays, and keeps valid projects. A user-facing warning reports the number of skipped records.
- Verification: new Chromium test `e2e/corrupt-storage.spec.ts` covers mixed valid/broken records and broken-only records. Both pages open and the warning is shown.
- Regression test: `e2e/corrupt-storage.spec.ts`.

## Checks run

- Typecheck: pass.
- Lint: pass (0 errors, existing hook warnings).
- Production build: pass.
- Unit tests: pass.
- Chromium device + regression suite: pass.

## Not verified in this pass

- Firefox and WebKit (missing host dependencies).
- Live Supabase authentication, RLS, cloud sync conflicts, storage upload failures.
- Real network interruption with a hosted backend.
- Two-tab editing conflict with remote persistence.
- Lighthouse/performance metrics, memory profiling, physical low-RAM devices.
- Screenshot visual regression comparison.
- Full screen-reader testing.
