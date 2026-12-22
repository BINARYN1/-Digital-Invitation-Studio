# Event Roadmap — Digital Invitation Studio

Date: 2026-12-22
Scope: prioritized event ecosystem roadmap based on the existing product.

This roadmap is a plan, not a claim that every item is already implemented or verified.

## 1. Priority order

### P1 — Core experience improvements

1. Make the invitation lifecycle and publish/update flow clearer in the UI.
2. Improve response tracking clarity: invited, responded, confirmed, declined, pending, maybe.
3. Strengthen RSVP confirmation feedback for guests.
4. Improve public invitation clarity for guests arriving from a shared link.
5. Improve mobile legibility for invitation, RSVP, and map pages.

### P2 — Useful event features

6. Optional event schedule support that stays consistent with each invitation.
7. Better location presentation and organizer venue verification before publishing.
8. Optional guest communication tools with honest copy-and-send behavior.
9. Optional check-in for organizers with clear privacy and duplicate handling.
10. Clearer guest list and response summaries in the organizer view.

### P3 — Higher-risk or higher-effort features

11. Personalized guest links and optional personalized greetings.
12. Password-protected or otherwise scoped access options where appropriate.
13. Invitation update notifications where authorized.
14. Export and reporting improvements for organizers.

### P4 — Business features

15. Premium event features only if a business decision is made.
16. Payments or subscriptions only with explicit approval.
17. Advanced analytics only when it can be measured honestly.

## 2. P1 detail

P1 should focus on making the existing invitation and RSVP experience clearer and more reliable.

This includes:

- clearer publish and update states
- clearer RSVP confirmation
- clearer public page for guests
- clearer mobile behavior
- honest separation of views, guests, and attendance

## 3. P2 detail

P2 is about optional event tooling that improves organization without forcing complexity.

This includes:

- optional schedule
- better venue handling
- optional communication
- optional check-in
- clearer organizer dashboards

These should remain optional and should not overload the basic invitation experience.

## 4. P3 detail

P3 features should be added carefully because they touch privacy, scope, and multi-user behavior.

This includes:

- personal links
- access control options
- update notifications
- export and reporting

Each should be verified before launch.

## 5. P4 detail

Business features should not be introduced without approval and without honest measurement.

This roadmap does not assume payments, subscriptions, or fabricated business metrics.

## 6. Implementation principles

- Reuse existing working features where possible.
- Keep features optional where appropriate.
- Keep privacy and mobile behavior consistent.
- Keep analytics honest.
- Do not invent metrics.
- Do not break existing invitation or publishing behavior.

## 7. Verification principle

Every implemented event feature should be verified by:

- type checking
- tests where applicable
- production build
- browser inspection of important flows
- mobile layout inspection
- privacy boundary review

No feature should be claimed complete without verification appropriate to it.

## 8. Verdict

The best event roadmap for this product is not a huge expansion, but a steady improvement of the invitation lifecycle, response clarity, location and schedule presentation, communication, privacy, and organizer tooling, built on top of the existing model and verified as it goes.
