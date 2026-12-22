# Event Privacy — Digital Invitation Studio

Date: 2026-12-22
Scope: privacy model for invitations, guests, RSVP, and event updates.

This document is based on the existing types, public invitation flow, and event lifecycle docs. It does not claim a specific cloud privacy implementation is verified without a live backend.

## 1. Privacy model overview

Privacy should be explicit and understandable.

A good event privacy model covers:

- what a public invitation shows
- what an organizer sees
- what a guest sees
- what is never shown publicly
- how updates affect visibility

## 2. Public invitation privacy

The published invitation page should show only what the organizer intends to publish.

Expected public content:

- invitation copy
- event title, date, time, venue where provided
- program or schedule if included
- RSVP entry where the organizer has enabled it
- map or directions where appropriate

Expected non-public content:

- the full guest list
- other guests’ responses
- private notes
- organizer-only contact details beyond what is intentionally shared

## 3. Guest privacy

Guests should not see each other’s private information.

Rules:

- one guest’s name, response, or note should not be shown to another guest unless the organizer has intentionally made that information public
- personal guest links should not reveal unrelated guest data
- RSVP answers should remain between the guest and the organizer unless the organizer has chosen otherwise

## 4. Organizer privacy

Organizer-facing data should stay organizer-facing.

This includes:

- guest list
- RSVP responses
- private notes
- attendance management
- communication drafts

If a cloud backend is used, these should be protected by access control and not exposed through public URLs.

## 5. Guest tokens and links

Personal guest tokens are useful for personalized links and RSVP association.

Privacy requirements:

- tokens should not be guessable in a way that exposes private data
- token-based access should be scoped to what the guest is allowed to see
- token regeneration should not leak historical private data unnecessarily

## 6. RSVP privacy

RSVP data should be handled carefully.

Good practice:

- confirm responses are recorded for the guest
- keep responses connected to the correct guest link where used
- avoid exposing response totals or details publicly unless the organizer has chosen to do so
- distinguish response status from visit counts

## 7. Event updates and privacy

If an organizer updates event information after publishing, privacy should not be reduced by accident.

Good behavior:

- updates should appear on the published invitation where intended
- private information should not become public through an update
- historical information can be preserved appropriately without exposing more than intended

## 8. Location privacy

Location information should be shared only when the organizer has provided it.

Good practice:

- published invitations may show venue and address where provided
- private notes or internal coordinates should not be exposed publicly
- location sharing should be explicit, not automatic beyond the organizer’s input

## 9. Communication privacy

Communication features should respect privacy.

Rules:

- guest messages and reminders should not reveal other guests
- copyable messages should be reviewed by the organizer before sending
- delivery should not be claimed unless it is real
- any reminder or update should be optional and authorized by the organizer

## 10. Visibility options

If the product offers visibility options, they should be understandable.

Possible options:

- public invitation
- unlisted invitation
- guest-specific invitation
- password-protected access where appropriate
- invitation expiration where appropriate

Each option should clearly explain what it does and does not hide.

## 11. Data minimization

Privacy improves when the product collects and exposes only what is needed.

Good practice:

- avoid unnecessary personal data collection
- avoid exposing organizer data beyond what is needed
- avoid exposing guest data beyond what is needed
- keep public pages lean

## 12. Mobile and public page privacy

Privacy should hold on mobile as well as desktop.

Good practice:

- public pages should not leak private tabs, panels, or data through responsive layout
- guest-facing screens should be scoped correctly
- organizer screens should require proper access

## 13. Practical privacy priorities

The most important privacy work for this product is:

- keep the guest list and other guests’ data out of public pages
- keep organizer-only data behind proper access
- make privacy options understandable
- avoid fake delivery or fake attendance claims
- keep RSVP, views, and attendance concepts separate and honest
