# Security Testing — Digital Invitation Studio

Date: 2026-12-22
Scope: safe, non-intrusive security diagnostics and testing for the project.

This document is a security testing guide. It does not claim that security tests have been run, and it does not recommend intrusive attacks against external systems.

## 1. Security testing principles

Security testing should be safe, targeted, and honest.

Rules:

- use non-destructive tests
- do not attack external systems
- do not print private credentials
- do not expose secrets in reports or logs
- test the actual implementation, not only assumptions
- distinguish real findings from theoretical possibilities

## 2. Dependency scanning

Dependency checks should look for known vulnerability signals where possible.

That includes:

- installed Python dependencies
- Node dependencies where applicable
- known vulnerability databases or tools available in the environment

Findings should be reported with:

- the affected package
- the nature of the concern
- whether the package is used in a sensitive path
- recommended action where practical

## 3. Secret detection

Secret detection should look for credentials that may have been committed or exposed.

That includes:

- patterns that resemble keys or tokens in the repository
- environment files that should not be committed
- accidental secret exposure in code or docs

Findings should be reported without printing private values.

## 4. Unsafe configuration detection

Configuration checks should look for unsafe settings.

Examples:

- overly broad CORS settings
- missing input validation assumptions
- unsafe file handling settings
- overly permissive access assumptions
- public exposure of sensitive data models

These checks should be based on the real configuration and implementation.

## 5. File upload validation tests

File upload tests should verify that the system handles uploads safely.

That includes:

- allowed file types
- file size limits
- filename sanitization
- path safety
- content validation where available
- safe storage naming
- rejection of unsupported or dangerous inputs

Tests should never execute uploaded files.

## 6. API security tests

API security tests should cover authentication, authorization, and input handling only where real endpoints exist.

That includes:

- whether protected routes are actually protected
- whether authorization is enforced
- whether invalid input is rejected
- whether error responses leak sensitive details
- whether rate limits or other abuse controls exist

If no Python backend exists, do not invent API security tests.

## 7. Authentication and authorization boundaries

Security tests should verify boundaries.

That includes:

- public versus protected routes
- owner-only access to private data
- guest access limits
- invitation and RSVP access rules where relevant
- whether client-side checks are backed by server-side checks

The goal is to confirm that sensitive data is not reachable through the wrong path.

## 8. Safe test cases

Useful safe test cases include:

- request with missing fields
- request with invalid identifiers
- request with oversized input
- request with unsupported file types
- request with malformed paths or names
- request with wrong authentication where supported
- request for private data from an unauthorized context

These should not be used to attack external systems.

## 9. Reporting security findings

Security findings should be clear and careful.

Each finding should include:

- the area tested
- the concern
- the evidence or observation
- the potential impact
- a recommended action
- verification status

Severity should be grounded.

## 10. What security testing should not do

Security testing should not:

- perform intrusive attacks on external services
- expose or print credentials
- modify production data
- claim a system is secure on the basis of a single automated scan
- treat theoretical issues as confirmed findings without evidence

## 11. Verdict

Security testing should be a safe, non-destructive layer that scans dependencies, checks for exposed secrets and unsafe configuration, validates file upload handling, and verifies authentication and authorization boundaries where real endpoints exist.

It should report only real findings and never print private credentials.
