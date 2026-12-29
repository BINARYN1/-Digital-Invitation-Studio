# Visual Regression — Digital Invitation Studio

Date: 2026-12-22
Scope: visual regression testing approach for important pages and components.

This document is a visual regression plan. It does not claim that baselines exist or that visual comparisons have been run in this environment.

## 1. What visual regression should do

Visual regression should detect meaningful visual changes between runs.

It should help answer:

- did the page layout change
- did a component move or resize
- did text or image placement change
- did a visual regression introduce a real problem

It should not chase every pixel difference, because some differences are harmless.

## 2. What to baseline

Baselines should cover the most visible and important surfaces.

Good candidates:

- homepage
- template catalog
- template detail
- editor main workspace
- public invitation page
- key modals and dialogs
- important reusable components

Baselines should be created deliberately, not as a side effect of every run.

## 3. Comparison approach

Comparison should focus on meaningful change.

That means:

- compare the same page, same viewport, and same state
- prefer stable rendering conditions
- prefer controlled theme and content where possible
- distinguish real layout or content changes from minor rendering noise

A visual diff should be treated as a signal, not as an automatic verdict.

## 4. Tolerance and noise

Some differences are expected and harmless.

Examples of likely harmless differences:

- tiny anti-aliasing differences
- tiny sub-pixel shifts
- image decoding differences
- minor timing differences in animated elements when the page is captured in a different state

The system should avoid treating such differences as critical failures unless they indicate a real layout or content problem.

## 5. Review workflow

Visual changes should be reviewed before they are accepted.

Recommended workflow:

1. detect a visual diff
2. attach the before and after images
3. classify the change as harmless, minor, or major
4. require review for major changes
5. do not overwrite approved baselines automatically
6. update baselines only after review

## 6. When not to trust a comparison

Visual comparison can be misleading in some cases.

Be careful when:

- the page has animations or motion that are not stable between runs
- content is loaded asynchronously
- media loads at different times
- the capture timing differs
- the viewport or device differs
- fonts or rendering differ between environments

In those cases, the test should control conditions or be interpreted carefully.

## 7. Failures and evidence

When visual regression flags a meaningful change, store evidence.

That includes:

- the page or component name
- the viewport size
- the before image
- the after image
- the diff image if available
- a description of the suspected change
- severity assessment

Evidence should support a human review.

## 8. Scope limits

Visual regression is useful, but it is not enough on its own.

It should be combined with:

- functional browser tests
- responsive checks
- accessibility checks
- manual review where needed

A page can pass a pixel comparison and still be broken in behavior, or fail a pixel comparison for a harmless reason.

## 9. What visual regression should not claim

Visual regression should not:

- claim a page is perfect because it matched a baseline
- claim a change is fine without review
- overwrite baselines automatically
- treat harmless noise as a release blocker by default
- replace human judgment for significant visual changes

## 10. Verdict

Visual regression should be a controlled comparison system for important pages, with deliberate baselines, tolerant comparison, clear evidence capture, and mandatory review for major changes.

It should support the QA lab, not replace it.
