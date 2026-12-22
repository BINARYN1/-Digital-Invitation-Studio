# Playwright Tests — Digital Invitation Studio

Date: 2026-12-22
Scope: browser automation and real-behavior testing with Playwright, if the tooling is available.

This document is a test plan. It does not claim Playwright browsers are installed or that browser tests have run in this environment.

## 1. What Playwright should test

Playwright should test real browser behavior, not only component mocks.

The most important targets are:

- homepage
- navigation and internal links
- template catalog
- template preview
- editor where reachable
- public invitation pages
- RSVP forms where reachable
- error pages
- mobile viewport behavior

## 2. Why real browser tests matter

Real browser tests catch problems that static checks miss:

- navigation failures
- broken flows
- rendering breakage under real layout conditions
- interaction regressions
- responsive layout failures
- console errors that affect real users

## 3. Test scope by page

### Homepage

Verify:

- the page loads
- main navigation is reachable
- primary calls to action are present
- the page does not crash on load

### Navigation

Verify:

- internal links resolve
- navigation between major pages works
- the active state or menu behavior is reasonable
- back and forward navigation does not break the app

### Template catalog

Verify:

- the catalog loads
- templates are visible
- filtering or category views work where implemented
- template cards are not blank or broken

### Template preview

Verify:

- the preview page opens
- the invitation preview renders
- media references do not cause crashes
- the detail facts are coherent

### Editor

Verify:

- the editor can open a template invitation
- content fields are editable where expected
- design controls behave as expected
- save and preview flows work where supported
- the editor does not lose essential state during normal use

This page should be tested only where the environment supports it.

### Public invitation pages

Verify:

- the public invitation loads
- event information is visible
- RSVP controls work where supported
- the page does not crash
- basic mobile rendering is acceptable

### RSVP forms

Verify:

- the form is accessible
- valid submissions behave as expected
- invalid submissions are rejected clearly
- repeated submissions are handled clearly
- the form does not expose private organizer data

### Error pages

Verify:

- expected error states are reachable or handled gracefully
- the app does not show raw internal details unnecessarily
- recovery paths are reasonable where they exist

## 4. Mobile testing approach

Mobile testing should use real viewport sizes and realistic interaction.

Viewport sizes to include:

- 320px
- 360px
- 375px
- 390px
- 430px
- 768px
- 1024px
- 1280px
- 1440px
- 1920px

Mobile tests should check:

- horizontal overflow
- text clipping
- broken navigation
- incorrect modal positioning
- overlapping elements
- image distortion
- video overflow
- unusable buttons
- form layout problems

## 5. Interaction journeys to automate

Journey 1 — template selection and preview:

1. open homepage
2. browse templates
3. select a template
4. open its preview
5. verify the preview is coherent

Journey 2 — editor flow:

1. open a template invitation in the editor
2. edit available content fields
3. change design where supported
4. preview the result
5. verify state is preserved during normal use

Journey 3 — public invitation and RSVP:

1. open a public invitation
2. read event information
3. submit an RSVP with valid data
4. verify the result
5. submit invalid data and verify rejection

Journey 4 — edge cases:

1. submit an empty form
2. submit a form with long names
3. submit a form with long event descriptions
4. submit with missing media where relevant
5. simulate a network error where supported
6. submit repeated RSVPs and verify handling

## 6. Test data rules

Browser tests should use isolated test data.

Rules:

- use temporary invitations
- use test users where supported
- use sample templates only for testing
- use controlled media files
- clean up after tests
- never modify real customer invitations during testing

## 7. Screenshot and failure capture

When a test fails, the report should capture evidence.

That includes:

- the page state at failure
- the viewport size
- the steps leading to failure
- the actual error or assertion message
- screenshots of real failures, stored in an organized report directory

Screenshots should be attached to real failures, not invented.

## 8. Stability and performance in browser tests

Browser tests should be stable and affordable.

Rules:

- limit parallel browsers
- avoid excessive screenshot capture in successful runs
- prefer focused assertions over brittle pixel checks
- retry only where retry is meaningful
- keep test runs deterministic where possible

## 9. What Playwright cannot prove here yet

Playwright cannot prove the following until the tooling and environment are verified:

- that browsers are installed
- that the app can be reached in the test environment
- that cloud-backed RSVP behavior works
- that every viewport behaves correctly on real devices
- that every flow is reachable without credentials

These must be verified before browser results are reported as complete.

## 10. Verdict

Playwright tests should form the real-behavior core of the QA lab, with homepage, navigation, catalog, preview, editor, public invitation, RSVP, error page, and mobile tests, supported by isolated test data and clear failure capture.

They should run only when the environment supports them, and they should report only what they actually observed.
