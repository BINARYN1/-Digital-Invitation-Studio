# Guest Management — Digital Invitation Studio

Date: 2026-12-22
Scope: guest management concepts based on the existing product and data model.

This document is based on the existing invitation types, guest/RSVP model, and event lifecycle docs. It does not assume a fully implemented live multi-user guest platform with verified cloud behavior.

## 1. Purpose

Guest management should help an organizer understand who is invited, who has responded, and who is expected to attend, without collecting unnecessary personal data and without exposing private guest information to other guests.

## 2. What exists today

The current data model supports:

- guests with name, token, group, seats, and timestamps
- personal guest links
- RSVPs with answer, seats, message, and timestamps
- views for visit tracking
- optional check-in status
- optional remote sync identifiers

That is a good base for organizer-facing guest management.

## 3. Organizer dashboard needs

A useful guest dashboard should show:

- total invited
- responded and pending counts
- confirmed and declined counts
- maybe responses
- expected attendees
- guest list
- search and filtering
- response status
- group-based summaries
- export where appropriate

It should avoid pretending to have metrics that are not actually measured.

## 4. Guest list operations

Guest management should support:

- add guests
- edit guests
- remove guests
- group assignment
- seat count
- private notes
- search
- filter by response or group

It should be clear when an action changes the guest list and when it does not.

## 5. Privacy rules

Guest management must protect privacy.

Rules:

- one guest’s personal details should not be visible to another guest
- public invitation pages should not expose the full guest list
- private notes should stay private
- organizer-only data should stay organizer-only
- guest tokens should not carry unnecessary personal data

## 6. RSVP and guests together

Guest management and RSVP should be connected, but not confused.

Good separation:

- guests represent the invited people and their links
- RSVPs represent responses
- views represent visits
- attendance is a separate concept from views

Keeping these separate avoids inflated or misleading summaries.

## 7. Export

Export should be optional and practical.

Useful exports:

- guest list
- RSVP responses
- response summary
- attendance summary if attendance is tracked

Export should not expose private notes or other guests’ private data.

## 8. Guest communication

Guest communication should be optional and honest.

Good behavior:

- copyable share messages
- invitation sharing
- optional reminders where configured
- clear distinction between copying a message and sending it
- no fake delivery confirmation

## 9. Check-in

Check-in is an optional organizer tool.

Good behavior:

- search by guest or token
- verify invitation connection
- mark arrival
- avoid accidental duplicate check-in
- allow reversal where appropriate
- keep attendance separate from RSVP where needed

Check-in should not be treated as a required part of the product.

## 10. Mobile guest management

Guest management should work on mobile.

Good behavior:

- readable lists
- search that works on small screens
- touch-friendly actions
- no horizontal overflow
- no broken layouts

## 11. Practical scope

The most useful guest management work is not to add a large feature set for its own sake, but to make the existing guest, RSVP, and view model usable, honest, and privacy-safe for organizers.

Priority items:

- clearer guest list and response summaries
- clearer privacy boundaries
- optional export
- optional check-in
- honest analytics distinction
