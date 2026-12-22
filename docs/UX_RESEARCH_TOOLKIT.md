# UX Research Toolkit — Digital Invitation Studio

Date: 2026-12-22
Scope: tools and skills available for UX research, usability testing, and customer-journey work.

## 1. Purpose

This document records the research environment used for the UX lab work. It lists discovered tools, available capabilities, and known limits. It does not claim tools that were not available.

## 2. Skills available in the workspace

The enabled skill set included:

- `visual-product-auditor`
- `website-research-browser-expert`
- `video-reference-analyst`
- `qa-performance-engineer`
- `fullstack-supabase-expert`
- `premium-ui-ux-designer`
- `threejs-3d-web-expert`
- `react-typescript-expert`
- `seo-structured-data`
- `product-manager-saas`
- `github-repository-research`

## 3. Skills used for UX-related work

The following skills were used as qualitative guidance for UX work:

- `product-manager-saas` — product framing, scope, priorities, and honest reporting of what is verified.
- `premium-ui-ux-designer` — design constraints: no gradients, premium feel, intentional hierarchy, no random redesign.
- `qa-performance-engineer` — testing discipline: separate verified behavior from code-only claims, honest limits.
- `react-typescript-expert` — safe changes to the application if implementation is needed.
- `seo-structured-data` — page meta review, which affects visitor understanding and sharing.
- `github-repository-research` — change management discipline for verified work.

Skills that were available but not used as direct UX execution tools in this stage:

- `visual-product-auditor`
- `website-research-browser-expert`
- `video-reference-analyst`
- `fullstack-supabase-expert`
- `threejs-3d-web-expert`

## 4. Available research capabilities

### 4.1 Direct manual inspection

The project can be run locally and opened in a local browser preview. This allows:

- page-by-page inspection
- navigation testing
- console error review
- state checks in the running app

This is the strongest available verification method in this environment.

### 4.2 Browser preview

A local Chromium preview tab can be used to view the running app and take snapshots of pages. In this session, the preview tab reported `document.hidden: true`, which limited observation of animation and audio behavior.

### 4.3 Existing product analytics concepts

The repository already discusses analytics concepts in existing docs, including:

- visit and RSVP tracking
- personal link tracking
- guest statistics
- CSV export of guest and RSVP data

These concepts are not verified as live production analytics in this session. They are treated as planned capabilities, not as observed data.

## 5. Not available

The following were not available for this UX work:

- live Supabase credentials
- real production analytics
- real device or mobile network testing
- a preview tab that exposes animation or audio visibility
- access to a UX testing platform or analytics dashboard
- browser automation beyond manual preview use

## 6. How UX work was done

UX work was done through:

- reading the real project source and existing docs
- inspecting the running app manually
- using simulated personas where real user research was unavailable
- separating hypotheses from verified observations
- recording limits clearly in every report

## 7. Limits recorded for later reports

- Persona work is simulated.
- Real user interviews were not conducted.
- Real analytics were not available.
- Mobile behavior is assessed from responsive inspection, not from real devices.
- Animation and audio behavior are not fully observable in this environment.

These limits are carried into the journey map, usability audit, and implementation report.
