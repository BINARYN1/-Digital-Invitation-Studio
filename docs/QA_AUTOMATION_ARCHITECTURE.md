# QA Automation Architecture — Digital Invitation Studio

Date: 2026-12-22
Scope: the architecture for a Python-powered QA and project diagnostics lab.

This document is an architecture plan. It assumes a Python QA layer may be added later; it does not claim that Playwright, pytest, or a full QA platform are already installed and operational in this environment.

## 1. Purpose

The QA layer should protect the product by running real checks and reporting real results.

It should answer three questions:

- what was tested
- what passed
- what still needs attention

It should not invent results, and it should not claim a check ran when it did not.

## 2. Overall shape

The QA architecture should be modular.

The main modules are:

- project diagnostics
- template validation
- browser automation
- responsive tests
- visual regression
- interaction and journey tests
- accessibility checks
- performance measurement
- API tests
- security diagnostics
- report aggregation
- optional repair assistance

Each module should be independently runnable so the lab can run selectively on limited hardware or in CI.

## 3. Layer responsibilities

### Project diagnostics layer

This layer inspects the repository and reports health clues.

Responsibilities:

- enumerate the project structure
- inspect frontend and backend source locations
- inspect template definitions
- inspect media assets
- inspect dependencies and configuration
- inspect environment configuration where safe
- inspect test directories and build scripts

It should not expose secrets.

### Template validation layer

This layer validates the template registry.

Responsibilities:

- discover registered templates
- verify unique IDs
- verify categories and metadata
- verify preview images and asset references
- verify language configuration
- verify required configuration values
- detect duplicates and missing files
- produce JSON and readable reports

It should not modify production template data automatically.

### Browser automation layer

This layer tests real browser behavior when the browser tooling is available.

Responsibilities:

- navigate the site
- verify homepage behavior
- verify template catalog behavior
- verify template preview behavior
- verify editor behavior where reachable
- verify public invitation pages
- verify RSVP forms where reachable
- verify error pages
- verify mobile viewport behavior

It should use real pages, not only mocked components.

### Responsive test layer

This layer checks layout at multiple viewport sizes.

Responsibilities:

- run tests at required widths
- detect overflow, clipping, overlap, and layout breakage
- capture screenshots of actual failures
- organize screenshots by page and viewport

### Visual regression layer

This layer compares screenshots against approved baselines.

Responsibilities:

- create and store baselines for important pages
- compare new screenshots with baselines
- detect meaningful visual changes
- avoid flagging harmless noise as critical
- require review for major changes
- never overwrite approved baselines automatically

### Interaction and journey layer

This layer tests real user journeys.

Responsibilities:

- walk through template selection, customization, and preview
- test empty, invalid, long, and missing-media cases
- test repeated submissions and network error behavior
- use isolated test data
- never modify real customer invitations during testing

### Accessibility layer

This layer assists accessibility review.

Responsibilities:

- run automated accessibility checks where possible
- report missing names, labels, focus issues, heading problems, and contrast warnings where detectable
- combine results with manual review
- avoid claiming full compliance from automated scans alone

### Performance layer

This layer measures what it can actually measure.

Responsibilities:

- page loading and navigation timing where measurable
- large media loading behavior
- template catalog rendering behavior
- build bundle information
- API response times if a backend exists
- resource failures

It should record actual results and compare runs, without inventing scores.

### API test layer

This layer tests real backend endpoints only if they exist.

Responsibilities:

- authentication and authorization
- request validation
- response schemas
- rate limits
- error handling
- database and provider failure behavior
- file upload handling

If no Python backend exists, this layer should not invent tests.

### Security diagnostics layer

This layer performs safe, non-intrusive checks.

Responsibilities:

- dependency vulnerability scanning where possible
- secret detection clues
- unsafe configuration detection
- file upload validation review
- API security review
- authentication and authorization boundary review

It should not attack external systems and should never print private credentials.

### Report aggregation layer

This layer turns module output into one unified report.

Responsibilities:

- assign issue IDs
- classify severity
- record affected files or routes
- record reproduction steps
- record actual error output when available
- attach screenshots when applicable
- record suggested corrections
- record verification status

## 4. Data flow

A typical run looks like this:

1. diagnostics inspect the repo
2. template validation inspects the template registry and assets
3. browser, responsive, and interaction tests run against the live or preview app
4. accessibility and performance modules add their findings
5. API and security modules add findings only if they have real targets
6. the report aggregator combines everything into one issue set and summary

Each module should be able to run alone.

## 5. Output contracts

Every module should produce structured output.

Good contracts:

- machine-readable JSON for tooling
- readable summaries for humans
- stable issue identifiers
- clear severity labels
- explicit “not run” markers when a module could not run

A module that did not run should not appear as if it passed.

## 6. Test data model

QA should use isolated, temporary data.

That includes:

- temporary invitations
- temporary guests or RSVPs where supported
- sample templates used only for testing
- controlled media files
- controlled environment configuration for test runs

Cleanup should be safe and should never delete production data.

## 7. Integration with the existing product

QA should fit around the existing product, not replace it.

Good integration points:

- the existing frontend source and template system
- the existing public invitation page behavior
- the existing media and template asset conventions
- any existing backend or API surface
- any existing Supabase-backed features, tested only where credentials and backends are available

## 8. Resource model

The QA system should assume limited resources.

That means:

- limit parallel browsers
- limit parallel heavy media processing
- control screenshot storage
- keep dependencies modest
- offer lightweight and full modes
- make CI runs tunable

## 9. Safety rules

QA must be safe by default.

Rules:

- no destructive changes without review
- no modification of production data
- no exposure of secrets in reports or logs
- no fake results
- no automatic overwrite of approved baselines
- no automatic large-scale rewrites without review
- no intrusive attacks on external systems

## 10. CI integration

CI should run the checks that matter for the change being made.

A practical CI setup could include:

- Python dependency install
- Python tests
- frontend type checking
- frontend tests
- production build
- template validation
- selected browser tests

CI should avoid exposing secrets and should avoid expensive runs when they are not needed.

## 11. Where this architecture is not yet verified

This architecture is planned, not proven in this environment.

Not verified here:

- whether Playwright browsers are installed
- whether pytest or Playwright are available
- whether any browser tests can run
- whether any baselines exist
- whether any Python backend exists
- whether any live performance measurement was taken

Those must be checked separately before they are reported as working.

## 12. Verdict

The QA automation architecture should be a modular, safe, and honest lab that inspects the project, validates templates, tests real browser behavior where possible, measures what it can, and reports only what actually happened.

It should keep humans in control of risky changes and should never present unrun checks as passed.
