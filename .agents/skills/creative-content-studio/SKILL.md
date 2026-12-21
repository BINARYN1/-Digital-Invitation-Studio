---
name: creative-content-studio
description: Creative invitation content studio for Digital Invitation Studio. Covers content architecture, Uzbek presets, typography, composition, validation, and quality.
---

# Creative Invitation Content Studio

## Purpose

Use this skill to verify and improve the content creation environment for Digital Invitation Studio. Covers content architecture, Uzbek-language presets, typography system, visual composition, smart validation, and content quality.

## When to use

- Improving invitation content features.
- Before a production release.
- When a bug is reported about content rendering.
- When adding new content presets or compositions.
- When reviewing typography or validation.

## Content Architecture

### Field Groups

| Group | Fields | Description |
|-------|--------|-------------|
| Main title | `eventTitle` | Invitation main event title |
| Names | `firstName`, `secondName` | Primary and secondary names |
| Event description | `message` | Main invitation message |
| Family info | `firstParents`, `secondParents` | Parents shown in smaller block |
| Date | `dateISO` | ISO format date (YYYY-MM-DD) |
| Time | `timeText` | Event time (HH:mm) |
| Venue | `venue` | Main venue name |
| Address | `address` | Street address and location |
| Additional message | `additionalMessage` | Optional extra message |
| RSVP text | `rsvpText` | RSVP invitation text |
| Closing | `closing` | Closing words |

### Compatibility

All fields are optional except where required. Existing invitation data remains compatible. No breaking changes to `InvitationContent`.

## Content Presets

### Uzbek-Language Presets (10 Categories)

| Category | Event Title | Tone |
|----------|-------------|------|
| Nikoh | Nikoh toyi | Warm, formal |
| Fotiha | Fotiha toyi | Respectful, traditional |
| Qiz uzatish | Qiz uzatish | Emotional, family |
| Sunnat | Sunnat toyi | Religious, celebratory |
| Beshik toyi | Beshik toyi | Joyful, welcoming |
| Nahor oshi | Nahor oshi | Hospitable, traditional |
| Tug'ilgan kun | Tug'ilgan kun | Personal, joyful |
| Yubiley | Yubiley toyi | Celebratory, formal |
| Bitiruv | Bitiruv kechasi | Proud, forward-looking |
| Korporativ | Korporativ kecha | Professional, appreciative |

### Preset Rules

- Every category has contextually appropriate wording.
- Avoid repeating the same generic invitation text.
- Use natural Uzbek, not machine-translated phrases.
- Correct spelling, punctuation, and tone per event type.

## Typography Studio

### Supported Properties

| Property | Type | Range | Default |
|----------|------|-------|---------|
| Heading font | FontFamily | cormorant, jost, inter, serif, sans-serif | cormorant |
| Body font | FontFamily | Same as above | jost |
| Names font | FontFamily | Same as above | cormorant |
| Heading size | TextScale | compact, base, large | base |
| Body size | TextScale | Same as above | base |
| Names size | TextScale | Same as above | base |
| Heading weight | FontWeight | 300-700 | 600 |
| Body weight | FontWeight | Same as above | 400 |
| Names weight | FontWeight | Same as above | 500 |
| Letter spacing | number | -0.05 to 0.2 | 0 |
| Line height | number | 1.0 to 2.0 | 1.5 |
| Text align | TextAlign | left, center, right | center |
| Text transform | string | none, uppercase, capitalize | none |

### Typography Presets (8 Styles)

| Style | Characteristics |
|-------|-----------------|
| Editorial | Magazine-style, left-aligned, refined |
| Minimal | Clean, uppercase, wide letter spacing |
| Traditional | Classic, centered, prominent ornaments |
| Luxury | Elegant, uppercase, wide letter spacing |
| Cinematic | Full-bleed, centered, moderate spacing |
| Botanical | Nature-inspired, centered, airy |
| Architectural | Structured, left-aligned, tight spacing |
| Vintage | Classic retro, centered, moderate spacing |

### Uzbek Character Rendering

- Validate text contains valid Uzbek characters.
- Check for Uzbek apostrophe (ʻ) usage.
- Ensure proper rendering of Uzbek-specific letters (oʻ, gʻ, sh, ch).

### Safety

- Clamp typography values to safe ranges.
- Prevent arbitrary settings from destroying layout.
- Default typography for each composition style.

## Visual Content Composition

### 8 Composition Styles

| Style | Title | Names | Date | Message | Alignment | Spacing | Ornament |
|-------|-------|-------|------|---------|-----------|---------|----------|
| Editorial | Top | Center | Bottom | Bottom | Left | Normal | Subtle |
| Minimal | Center | Center | Center | Center | Center | Airy | None |
| Traditional | Top | Center | Center | Bottom | Center | Normal | Prominent |
| Luxury | Top | Center | Center | Bottom | Center | Airy | Subtle |
| Cinematic | Bottom | Center | Bottom | Bottom | Center | Normal | None |
| Botanical | Top | Center | Center | Bottom | Center | Airy | Prominent |
| Architectural | Top | Top | Center | Bottom | Left | Tight | None |
| Vintage | Top | Center | Center | Bottom | Center | Normal | Prominent |

### Composition Rules

- Composition must follow each template's visual identity.
- Default composition is determined by template category.
- Composition affects layout, not content.

## Smart Content Validation

### Detected Issues

| Issue | Detection | Suggestion |
|-------|-----------|------------|
| Empty required fields | Field is empty | Prompt user to fill |
| Excessively long titles | > 100 chars | Suggest shortening |
| Invalid dates | Not YYYY-MM-DD format | Show correct format |
| Missing event location | Venue or address empty | Prompt for location |
| Text overflow | > 50 chars title, > 500 chars message | Suggest shortening |
| Unsupported characters | Non-Uzbek characters | Show warning |

### Validation Rules

- Provide understandable suggestions.
- Do not change user content automatically.
- Show issues per field, not just overall.
- Validate on blur and on submit.

## Live Preview

### Requirements

- Content updates appear correctly in editor and public invitation.
- Text overflow checked across mobile and desktop.
- Preview uses the same rendering as public invitation.
- No layout shift on content changes.

### Testing

- Mobile (360px, 375px, 390px, 430px).
- Tablet (768px, 1024px).
- Desktop (1280px, 1440px, 1920px).

## Content Quality

### Review Criteria

- Natural Uzbek language.
- Correct spelling.
- Appropriate tone per event type.
- Correct event context.
- Consistent punctuation.

### Anti-Patterns

- Do not use unnatural machine-translated phrases.
- Do not repeat the same generic text across categories.
- Do not use overly formal or overly casual language.
- Do not mix languages without reason.

## Related Skills

- `advanced-invitation-editor`: Editor features.
- `invitation-content-design`: Content design principles.
- `responsive-quality-assurance`: Mobile preview testing.
- `production-product-qa`: Content quality verification.
- `production-release-engineering`: Content deployment.

## Important Notes

- **Do not change user content automatically.** Validation only suggests.
- **Do not allow arbitrary settings to destroy layout.** Clamp values.
- **Do not use machine-translated phrases.** Use natural Uzbek.
- **Do not claim content features work** unless verified with real data.

## Release Checklist

- [ ] Content architecture documented.
- [ ] 10 Uzbek content presets created.
- [ ] Typography system implemented.
- [ ] 8 composition styles defined.
- [ ] Smart validation implemented.
- [ ] Live preview verified.
- [ ] Content quality reviewed.
- [ ] Mobile and desktop preview tested.
- [ ] Uzbek character rendering verified.
- [ ] No layout destruction from user settings.