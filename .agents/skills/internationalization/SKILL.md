---
name: internationalization
description: Validate and improve internationalization support in Digital Invitation Studio.
---

# Internationalization

## Purpose

Use this skill to verify that the platform has a scalable localization architecture
and that translations are consistent across the product.

## When to use

- Adding new translations.
- Before a production release involving new locales.
- When a localization bug is reported.

## Existing language support

| Language | Status |
|----------|--------|
| Uzbek | Implemented (primary UI) |
| English | Implemented |
| Russian | Partially implemented |

## Scalable localization architecture

- Navigation translated.
- Forms translated.
- Validation messages translated.
- Empty states translated.
- Error messages translated.
- Template metadata can support localized names and descriptions.
- Do not translate proper names or user-created invitation content automatically.

## Project rules

- Avoid duplicated hardcoded translations across components.
- Use a single source of truth for each translatable string.
- Template metadata should not be auto-translated without user consent.
- UI and invitation content remain in the original language unless translated.

## Validation checklist

- [ ] Navigation translated.
- [ ] Forms translated.
- [ ] Validation messages translated.
- [ ] Empty states translated.
- [ ] Error messages translated.
- [ ] No duplicated hardcoded translations.
- [ ] Template metadata supports localization.
