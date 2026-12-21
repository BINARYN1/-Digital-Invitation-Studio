---
name: internationalization
description: Validate and improve internationalization support in Digital Invitation Studio.
---

# Internationalization & Multilingual Platform

## Purpose

Use this skill to verify that the platform has a scalable localization architecture
and that translations are consistent across the product. Support Uzbek, English, and Russian.

## When to use

- Adding new translations.
- Before a production release involving new locales.
- When a localization bug is reported.
- When adding new translatable strings.

## Supported Languages

| Language | Code | Locale | Status |
|----------|------|--------|--------|
| Uzbek | uz | uz-UZ | Primary (source) |
| English | en | en-GB | Implemented |
| Russian | ru | ru-RU | Implemented |

## Translation Architecture

### Centralized System

- **Single source of truth**: `src/lib/i18n.ts` for guest-facing labels.
- **Page translations**: `src/lib/i18n-pages.ts` for page-level strings.
- **Category translations**: `categoryName()`, `categoryDescription()` in i18n.ts.
- **Template metadata**: Not auto-translated; host content preserved.
- **Language persistence**: `localStorage` with key `taklifnoma.language`.
- **External store**: `useSyncExternalStore` for reactive language updates.

### Do Not Scatter Hardcoded Text

- All UI text must use `t(key)` or `tr(key)`.
- No hardcoded Uzbek/Russian/English strings in components.
- Template metadata (name, description) stays in original language.
- User-entered content (names, messages) never auto-translated.

## Translation Requirements

### Translated Areas

| Area | Status | Location |
|------|--------|----------|
| Navigation | Translated | i18n.ts + i18n-pages.ts |
| Homepage | Translated | i18n.ts + i18n-pages.ts |
| Template categories | Translated | categoryName(), categoryDescKey() |
| Editor | Translated | i18n.ts + i18n-pages.ts |
| Forms | Translated | i18n.ts + i18n-pages.ts |
| Buttons | Translated | i18n.ts + i18n-pages.ts |
| Error messages | Translated | i18n.ts + i18n-pages.ts |
| Success messages | Translated | i18n.ts + i18n-pages.ts |
| Public invitations | Translated | i18n.ts (invitation labels) |
| Admin interface | Translated | i18n.ts + i18n-pages.ts |

### User Content (Not Translated)

- Names (firstName, secondName, parents).
- Personal messages (message, messageRu, messageEn).
- Venue names and addresses.
- Guest names.
- Program items.
- Gift information.
- RSVP responses (translated labels only).

### Date and Time Formatting

- Use locale-aware formatting.
- `UZ_MONTHS`, `UZ_WEEKDAYS` for Uzbek.
- `Intl.DateTimeFormat` for Russian and English.
- ISO date format stored, localized on display.

## Typography

### Cyrillic Support
- Russian text uses standard fonts with Cyrillic support.
- Cormorant and Jost include Cyrillic glyphs.
- No font substitution needed.

### Uzbek Character Support
- O‘ (O with comma above, U+02CB).
- G‘ (G with comma above, U+02CB).
- Sh, Ch, Ng digraphs.
- Both Cormorant and Jost support Uzbek Latin.
- Test all templates with Uzbek text.

### Font Fallback Chain
```
font-family: var(--xp-display), 'Cormorant Fell', serif;
font-family: var(--xp-sans), Jost, system-ui, sans-serif;
```

## Language Persistence

- **Storage**: `localStorage` key `taklifnoma.language`.
- **Default**: Uzbek (uz) if no preference.
- **Detection**: `detectLanguage()` reads from storage.
- **Change**: `setLanguage(code)` updates storage and notifies listeners.
- **Reactive**: `useSyncExternalStore` ensures UI updates on change.

## QA Checklist

### Route Testing (All Languages)

For each route (/, /shablon, /editor, /i/:slug, /admin):
- [ ] Renders correctly in Uzbek.
- [ ] Renders correctly in English.
- [ ] Renders correctly in Russian.
- [ ] No missing translations (no empty labels).
- [ ] No hardcoded text visible.
- [ ] Date/time formatted correctly.
- [ ] Error messages translated.
- [ ] Success messages translated.

### Typography Testing

- [ ] Cyrillic renders correctly in all components.
- [ ] Uzbek characters (O‘, G‘) render correctly.
- [ ] No font fallback issues.
- [ ] Text truncation doesn't break words.
- [ ] Line height appropriate for all languages.

### Language Persistence Testing

- [ ] Language selection persists across page reload.
- [ ] Language selection persists across navigation.
- [ ] Default language is Uzbek.
- [ ] Language switch updates UI immediately.
- [ ] No flash of wrong language on load.

### User Content Testing

- [ ] Names not auto-translated.
- [ ] Messages not auto-translated.
- [ ] Venue not auto-translated.
- [ ] RSVP labels translated (but user input not).
- [ ] Date format localized (but date value not).

## Project Rules

- Avoid duplicated hardcoded translations across components.
- Use a single source of truth for each translatable string.
- Template metadata should not be auto-translated without user consent.
- UI and invitation content remain in the original language unless translated.
- Host-written text (names, message, venue) is never translated.
- Only studio labels (buttons, navigation, errors) are translated.

## Related Skills

- `advanced-typography`: Typography hierarchy and Uzbek characters.
- `invitation-content-design`: Content quality.
- `product-ux-engineering`: User journey and UX consistency.
- `production-product-qa`: Final verification gate.
