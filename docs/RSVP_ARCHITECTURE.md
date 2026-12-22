# RSVP Architecture — Digital Invitation Studio

Date: 2026-12-22
Scope: RSVP design, data model, and organizer experience based on the existing product.

This document is based on the existing types, invitation library, and event lifecycle docs. It does not assume a fully implemented live cloud RSVP system with verified multi-device behavior.

## 1. RSVP model

The domain model already includes:

- `Rsvp` with id, invitationId, guestId, name, answer, seats, message, createdAt
- `Guest` with id, name, token, group, seats, createdAt, and optional check-in and remoteId
- `ViewRecord` for visit tracking
- personal guest token generation
- answer types yes, no, maybe

That is a solid base for a real RSVP system.

## 2. What RSVP should support

A useful RSVP system should allow:

- attendance confirmation
- number of accompanying guests
- optional message
- optional dietary preferences where relevant
- response editing
- duplicate submission prevention
- submission timestamp
- clear confirmation feedback

It should not force unnecessary personal data collection.

## 3. Configurable fields

RSVP fields should be configurable by the invitation owner where appropriate.

For example:

- require name or not
- require accompanying guests count or not
- require message or not
- enable dietary preferences only for relevant event types
- allow editing or not

Configuration should be optional and event-appropriate.

## 4. Duplicate handling

Duplicate prevention should be explicit.

Good behavior:

- detect repeat submissions from the same guest link where practical
- give a clear message instead of silently swallowing the second attempt
- allow editing where appropriate instead of rejecting everything

The existing types already associate RSVPs with an invitation and an optional guest id, which supports this model.

## 5. Confirmation feedback

Guests should see a clear confirmation after submitting an RSVP.

Good behavior:

- show what was submitted
- show whether the response is recorded
- avoid false certainty about delivery if the system is not actually sending anything
- keep confirmation simple and readable

## 6. Organizer view

Organizers should be able to understand responses at a glance.

Useful summaries:

- total invited
- confirmed
- declined
- pending
- maybe
- expected attendee count
- response status per guest

Important distinction:

- invitation views are not the same as unique visitors
- views are not the same as confirmed attendance
- analytics should not inflate these numbers

## 7. Guest list and notes

Organizer-facing guest management should support:

- guest list
- group labeling
- search and filtering
- private notes
- RSVP status
- export where appropriate

Private notes must stay private. Public invitation pages must not expose another guest’s details.

## 8. Data integrity

RSVP architecture should preserve:

- ownership of the invitation
- relationship between guests and RSVPs
- timestamps
- response history
- optional guest token stability

If a cloud backend is used, these relationships should be enforced server-side, not only in the browser.

## 9. Event updates and RSVP

If event information changes after publishing, RSVP behavior should remain understandable.

Good behavior:

- updated event details should appear on the published invitation where appropriate
- RSVP history should not be destroyed by an update
- guests should not be misled about venue or time changes

## 10. Privacy in RSVP

RSVP data must be handled carefully.

Rules:

- private guest lists should not be exposed through public URLs
- public invitation pages should not reveal other guests’ responses
- organizer-only data should stay organizer-only
- guest tokens should not leak private information

## 11. Mobile RSVP

RSVP must work well on mobile.

Good behavior:

- short forms
- readable questions
- comfortable inputs
- clear confirmation
- no broken layouts

## 12. Practical implementation note

The strongest RSVP improvements are likely to be:

- clearer field configuration
- clearer validation and duplicate handling
- clearer organizer summaries
- honest distinction between views, guests, and attendance
- privacy-safe public pages

These should be implemented only when they can be completed and verified.
