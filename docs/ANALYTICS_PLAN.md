# Analytics Plan — Digital Invitation Studio

Date: 2026-12-22
Scope: privacy-conscious analytics plan for growth, SEO, and conversion understanding.

This document is a plan. It does not claim that analytics are already live in production, and it does not invent traffic, ranking, or conversion numbers.

## 1. Purpose

Analytics should help the product team understand discovery, template selection, editing, publishing, sharing, and RSVP behavior without collecting unnecessary personal data.

The plan should support:

- understanding where visitors drop off
- understanding which templates get selected
- understanding publish and share actions
- understanding guest behavior on public pages
- improving content and conversion without invasive tracking

## 2. Measurement principles

- Measure actions, not people where possible.
- Prefer events over personal identification.
- Keep data minimization in mind.
- Do not track what is not needed.
- Do not claim precision the system cannot provide.
- Separate actual completed actions from button clicks where the difference matters.

## 3. Core event set

### Discovery

- homepage viewed
- catalog viewed
- category viewed
- template previewed
- search used
- filter used

### Creation

- template selected
- editor opened
- content field edited
- design changed
- media added
- music selected
- AI assistant used
- invitation published
- invitation preview opened

### Sharing

- share link copied
- native share attempted
- message template copied

### Guest experience

- public invitation viewed
- opening sequence started/completed
- music toggled
- RSVP opened
- RSVP submitted
- map or directions action
- share from public page

### Organizer

- project list viewed
- project opened
- dashboard viewed where applicable
- export attempted where applicable

These events should be optional and only fire when meaningful.

## 4. Event design rules

Each event should include only what is needed, for example:

- page or route identifier
- template id where relevant
- action result where relevant
- rough device class where relevant
- session-level helper ids where needed for unique counting

The system should avoid:

- IP addresses
- full user-agent strings
- precise location
- cross-site identifiers
- guest names or response details in public analytics

## 5. Unique visitor handling

If unique visitor counting is needed, it should use a session-level random identifier rather than a personal identifier.

The project already has a visitor helper concept in `src/lib/visitor.ts`, which fits this principle.

## 6. Public invitation analytics

Public invitation pages can record views and RSVP-related events where appropriate, but they should do so in a way that:

- does not break the guest experience
- does not expose private data
- works independently of invasive tracking
- keeps view counting distinct from attendance counting

Views and unique visitors are not the same as confirmed attendance.

## 7. Funnel measurement

The main funnel to understand is:

homepage → catalog → template preview → editor → preview → publish

For each stage, the analytics plan should support:

- views of the stage
- entry into the next stage
- drop-off between stages
- template selection events
- publish events

Drop-off should be interpreted carefully. A funnel drop is a hypothesis until it is supported by real data.

## 8. Content analytics

Content pages should be measurable too, especially for growth.

Useful content events:

- article viewed
- internal link clicked
- template link clicked from content
- language switch where relevant

Content measurement should help answer whether content improves understanding and template discovery, not just whether it was loaded.

## 9. Privacy and consent

Analytics should respect privacy and consent.

Good practice:

- do not enable invasive tracking by default
- respect reduced tracking preferences where relevant
- keep analytics data separate from private invitation data
- document what is collected
- allow the product to remain usable if analytics is limited

## 10. Technical fit

Analytics should:

- work with the existing React and Vite architecture
- avoid making public pages slower
- use async event sending where possible
- avoid heavy dependencies where a lighter approach is enough
- fit the existing Supabase-backed view and RSVP model where cloud is available

Where Supabase is configured, view and RSVP events can align with the existing data model. Where it is not configured, analytics should still be possible in a privacy-conscious local or lightweight form.

## 11. What analytics should not do

Analytics should not:

- fabricate visitor numbers
- claim conversion improvements without data
- track guests in ways that expose private invitation data
- turn the guest page into a tracking surface
- collect personal data beyond what is necessary

## 12. Reporting approach

Analytics reports should be honest and clear.

They should distinguish:

- views
- unique visitors
- actions completed
- conversions where measurable
- limits and unknowns

If a number cannot be measured reliably, it should not be presented as fact.

## 13. Implementation priorities

### P1

- define the event set
- implement core product events cleanly
- keep public invitation tracking lightweight and privacy-safe

### P2

- add content and funnel measurement
- improve interpretation of drop-off and selection
- connect analytics to real database-backed metrics where cloud is available

### P3

- improve dashboarding and reporting
- add more detailed product intelligence where useful
- keep everything privacy-conscious

## 14. Verdict

The best analytics plan for this product is a small, privacy-conscious event system that explains discovery, template selection, publishing, sharing, and RSVP behavior, while keeping public pages fast and keeping private invitation data protected.

Analytics should support decisions, not marketing claims.
