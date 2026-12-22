# Python Testing Guide — Digital Invitation Studio

Date: 2026-12-22
Scope: practical Python testing guidance for a QA automation lab added to the project.

This document is a testing guide. It is written from the real repo, but no Python test infrastructure has been installed yet.

## 1. Testing principles

Python QA should prove behavior, not describe it.

Rules:

- every reported result must come from an executed check
- tests should be repeatable
- tests should be safe and non-destructive
- test data should be isolated
- failures should be clear and actionable
- metadata only matters if the test actually ran

## 2. What Python QA can verify here

With the current project, Python QA is most useful for:

- repository and project structure diagnostics
- template metadata and asset integrity checks
- static configuration and environment reporting
- dependency and configuration auditing
- script-based image and media reports
- API contract tests if a Python backend exists
- report generation and issue triage

It is less useful, at least at first, for:

- full browser automation
- visual regression baselines
- live performance benchmarking
- live AI provider testing
- live Supabase-backed RSVP behavior

## 3. Test categories

### Diagnostics

Project diagnostic scripts should report:

- project structure
- template definitions
- media locations
- configuration files
- environment variables that are safe to report
- test directories
- build scripts

They should never expose secrets.

### Template validation

Template tests should check:

- unique template IDs
- valid categories
- required metadata
- preview image references
- asset references
- language configuration
- required configuration values
- duplicate identifiers
- missing files
- invalid file paths

Output should include both JSON and readable summaries.

### Browser tests

Browser tests should test real behavior when Playwright is available and browsers are installed.

They should cover:

- homepage
- navigation
- template catalog
- template preview
- editor where reachable
- public invitation pages
- RSVP forms where reachable
- error handling pages
- mobile viewport behavior

Browser tests should not rely only on mocks.

### Responsive tests

Responsive tests should check real viewport behavior at the required widths.

They should detect:

- horizontal overflow
- text clipping
- broken navigation
- incorrect modal positioning
- overlapping elements
- image distortion
- video overflow
- unusable buttons
- form layout problems

They should store screenshots of actual failures in an organized report directory.

### Visual regression

Visual regression should compare new screenshots with approved baselines.

Rules:

- do not treat harmless rendering noise as a critical failure
- do not overwrite approved baselines automatically
- require review before accepting major visual changes
- focus on meaningful layout or content changes

### Accessibility

Accessibility checks should combine automated scans with manual review.

Automated checks can find:

- missing accessible names
- missing form labels
- heading structure problems
- focus visibility issues
- dialog issues
- contrast warnings where detectable

They cannot claim full accessibility compliance on their own.

### Performance

Performance tests should measure what they can actually measure.

Examples:

- page loading timing where measurable
- navigation timing where measurable
- large media loading behavior
- template catalog rendering behavior
- bundle information from the build
- API response times if a backend exists
- resource failures

They should not invent Lighthouse scores or other measurements.

### API tests

API tests should only cover real endpoints.

If a Python backend exists, test:

- authentication
- authorization
- request validation
- response schemas
- rate limits
- error handling
- database failures
- invalid data
- file uploads

If no Python backend exists, do not create fake API tests.

### Security diagnostics

Security diagnostics should be non-invasive.

They can check:

- dependency vulnerability clues
- secret detection clues
- unsafe configuration clues
- file upload validation logic
- API security posture
- authentication and authorization boundaries

They should not perform intrusive attacks on external systems and should never print private credentials.

## 4. The QA mutation principle

If QA automation proposes repairs, it must follow a safe process.

For risky changes:

1. create a proposed patch
2. explain the intended change
3. show affected files
4. check impact
5. apply only after review
6. run regression tests

Never automatically rewrite large application areas without review.

## 5. Test data

QA should use isolated test data.

That means:

- temporary records
- test users where supported
- sample invitations
- sample templates
- controlled media files
- cleanup that does not touch production data

## 6. Running tests

Tests should be runnable in modes:

- full QA run
- individual category runs
- lightweight mode for limited hardware
- focused runs for one page or one template set

The command interface should return clear output and appropriate exit codes.

## 7. CI guidance

CI should run the checks that matter most on each relevant change.

A sensible CI flow could include:

- Python environment setup
- Python tests
- frontend type checking
- frontend tests
- production build
- template validation
- selected browser tests

CI should avoid exposing secrets in logs and should avoid expensive runs when they are not needed.

## 8. Reporting

Reports should be unified and honest.

Each issue should include:

- unique issue ID
- category
- severity
- affected file or route
- reproduction steps
- actual error output when available
- screenshot when applicable
- suggested correction
- verification status

Severity should be grounded, not exaggerated.

## 9. Hardware limits

The development environment may have limited RAM.

QA should account for that by:

- limiting parallel browsers
- controlling screenshot storage
- keeping Python dependencies modest
- offering lightweight and full modes
- not assuming every test can run in parallel

## 10. Verification boundary

This guide defines what Python QA should do.

It does not claim that:

- Playwright browsers are installed
- pytest or Playwright are available in this environment
- any browser tests have run
- any visual baselines exist
- any live performance measurements were taken
- any Python backend exists yet

Those things must be verified separately before they are reported as done.

## 11. Verdict

Python QA should become a repeatable lab for this project, with diagnostics, template validation, browser and responsive tests, visual regression, accessibility checks, performance measurement, API tests where a backend exists, and security diagnostics.

It must report only what actually ran, and it must keep humans in control of risky changes.
