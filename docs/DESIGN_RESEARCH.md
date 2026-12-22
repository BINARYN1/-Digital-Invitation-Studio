# Design Research — Digital Invitation Studio

Date: 2026-12-22
Scope: external design reference research and how it informed the current product work.

## 1. What was researched

The research used public web pages and published analyses. No proprietary source code or assets were copied.

References studied:

- Lando Norris: strong identity, one clear idea per screen, motion that supports hierarchy, performance budget.
- Wedvite royal wedding example: envelope metaphor, names and date as hero, countdown, details grid, RSVP call to action.
- Dropbox Brand / CSS Design Awards: hierarchy over decoration, clear rules, restraint.
- Awwwards and CSS Design Awards winner analyses: editorial typography, motion-driven storytelling, micro-interactions.
- Real invitation platforms: Dear Delilah, VowInvites, Exat, Terminal Industries: theme systems, editorial layout, mobile-first, RSVP simplicity.

## 2. Design principles observed

- One clear idea per screen.
- Hierarchy first, decoration second.
- Motion supports meaning, not decoration.
- Performance budget matters; large 3D scenes must not block interaction.
- Template IDs and public URLs must stay stable.
- Localization must cover UI chrome, not only template content.

## 3. Changes applied to the product

- The editor title now follows the invitation names and event title unless the title is edited by hand.
- The first publish of a draft now builds the public slug from the current first name, second name, and event title (or template name), instead of the template sample slug.
- Already published slugs are kept.
- The Vintage TV experience now follows the selected language for labels, date text, music, share, RSVP, and closing text.
- The MediaLibrary main UI and dialogs now use localized strings instead of mixed Uzbek literals.
- New translation keys were added for the media library and Vintage TV labels.

## 4. What was not changed

No gradients were added or removed beyond the existing code. No template IDs or public URLs were changed. The 13 near-twin layout/palette pairs and the Uzbek layout/palette labels in the editor/catalog were left as they are; they are documented as remaining gaps.

## 5. Evidence and limits

The research was based on public pages and published analyses. It did not include visitor data, analytics, or live device testing.
