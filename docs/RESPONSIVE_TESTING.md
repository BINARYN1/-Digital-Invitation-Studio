# Responsive Testing — Digital Invitation Studio

Date: 2026-12-22
Scope: responsive layout testing across the required viewport widths.

This document is a responsive testing plan. It does not claim that responsive checks have been run in a browser in this environment.

## 1. Goal

Responsive testing should verify that the product remains usable and visually coherent across common mobile, tablet, and desktop widths.

It should catch:

- horizontal overflow
- text clipping
- broken navigation
- incorrect modal positioning
- overlapping elements
- image distortion
- video overflow
- unusable buttons
- form layout problems

## 2. Viewport widths

Tests should cover these widths:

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

These widths cover narrow phones, common phones, tablets, laptops, and desktops.

## 3. What to check on each page

### Homepage

Check:

- main layout holds
- navigation is usable
- primary content is not clipped
- buttons are reachable
- no unintended horizontal scroll

### Template catalog

Check:

- cards are arranged correctly
- categories or filters do not break layout
- images are not distorted
- pagination or loading states are usable

### Template detail

Check:

- the page fits the viewport
- preview and facts are readable
- tabs or panels do not overlap
- actions are reachable

### Editor

Check:

- the editor layout works at narrow widths
- content and design controls are usable
- no essential controls are hidden
- the workspace does not overflow horizontally

### Public invitation page

Check:

- the invitation is readable
- RSVP controls fit
- media does not overflow
- text is not clipped
- the page is usable on narrow screens

### Modals and dialogs

Check:

- dialogs are positioned correctly
- dialogs are not wider than the viewport in a harmful way
- close actions are reachable
- focus is handled reasonably

### Forms

Check:

- inputs are sized correctly
- labels are visible
- buttons are reachable
- long values do not break layout

## 4. Common failure patterns to watch

### Horizontal overflow

A page should not force horizontal scrolling except where that is intentional.

### Text clipping

Text should not be cut off by containers, fixed widths, or overflow settings.

### Overlapping elements

Modals, menus, and media should not cover important controls.

### Image and video distortion

Media should keep intended aspect behavior and should not stretch or overflow in a broken way.

### Unusable buttons

Buttons should be reachable and large enough to use on touch screens.

### Form layout problems

Forms should remain readable and usable at narrow widths.

## 5. Evidence collection

When a responsive check finds a problem, store evidence.

That includes:

- viewport width
- page URL or route
- screenshot of the failure
- description of the issue
- affected element or container
- severity assessment

Screenshots should be stored in an organized report directory.

## 6. Severity guidance

Severity should be grounded.

### Critical

The page is unusable or the main flow is blocked.

Examples:

- navigation broken
- RSVP not reachable
- editor workspace unusable

### High

A major section is broken or hard to use.

Examples:

- catalog cards overflow badly
- a modal blocks the screen incorrectly

### Medium

There is visible breakage that does not fully block the main flow.

Examples:

- clipping on secondary text
- distorted image in a non-critical area

### Low

There is a cosmetic or edge-case issue.

Examples:
- minor spacing problems
- edge-case overflow only on one narrow width

### Informational

A note worth recording, but not a concrete failure.

## 7. Mobile-first caution

Responsive testing should not assume desktop-first behavior is acceptable on mobile.

Narrow phones should be tested first because that is where layout problems are most likely.

## 8. What responsive testing cannot prove

Responsive testing in a browser cannot prove:

- real device behavior
- real touch behavior on every device
- real network behavior
- real performance on every device
- perfect visual result on every screen

It can only prove what it observed at the tested widths.

## 9. Verdict

Responsive testing should verify layout and usability across the required widths, capture evidence for real failures, and report severity honestly.

It should run against the real app where possible, and it should not claim full mobile perfection from a small set of viewport checks.
