---
name: form-validation-engine
description: Advanced form and validation engine for Digital Invitation Studio. Covers form architecture, validation rules, UX, data integrity, accessibility, and testing.
---

# Advanced Form & Validation Engine

## Purpose

Use this skill to verify and improve the form architecture for Digital Invitation Studio. Covers reusable validation rules, form UX, data integrity, accessibility, and testing.

## When to use

- Improving form features or validation.
- Before a production release.
- When a bug is reported about form behavior.
- When adding new forms or validation rules.
- When reviewing accessibility.

## Existing Forms

| Form | Location | Fields |
|------|----------|--------|
| Login | `src/pages/Login.tsx` | email, password |
| Registration | `src/pages/Login.tsx` | email, password, confirmPassword, fullName |
| Invitation editor | `src/pages/Editor.tsx` | eventTitle, firstName, secondName, dateISO, timeText, venue, address, message, etc. |
| RSVP | `src/pages/InvitationPublic.tsx` | name, phone, answer |
| Profile | `src/pages/Settings.tsx` | fullName, phone, email, avatar |
| Admin | `src/pages/Admin.tsx` | template name, category, etc. |
| Guest management | `src/pages/Guests.tsx` | guest name, phone, group, seats |

## Validation Rules

### Reusable Rules

| Rule | Type | Description |
|------|------|-------------|
| Required | `required` | Field must not be empty |
| Email | `email` | Valid email format |
| URL | `url` | Valid URL format |
| Date | `date` | YYYY-MM-DD format |
| Time | `time` | HH:mm format |
| Name | `name` | Uzbek/Latin/Cyrillic letters, min 2 chars |
| Min length | `minLength` | Minimum character count |
| Max length | `maxLength` | Maximum character count |
| File type | `fileType` | Allowed MIME types |
| File size | `fileSize` | Maximum file size in bytes |
| Pattern | `pattern` | Custom regex pattern |
| Custom | `custom` | Custom validator function |

### Common Form Definitions

| Form | Fields | Rules |
|------|--------|-------|
| Login | email, password | required, email; required, minLength(6) |
| Registration | email, password, confirmPassword, fullName | required, email; required, minLength(6); required; required, name |
| RSVP | name, phone, answer | required, name; required; required |
| Profile | fullName, phone, email | required, name, maxLength(120); maxLength(40); required, email |
| Invitation | eventTitle, firstName, dateISO, timeText, venue, address | required, maxLength(100); required, name, maxLength(50); required, date; required, time; required, minLength(2), maxLength(100); required, maxLength(200) |
| File upload | file | required, fileType, fileSize(5MB) |

## Form UX

### Required Elements

| Element | Description |
|---------|-------------|
| Clear labels | Every field has a visible label |
| Helpful placeholders | Placeholder text shows expected format |
| Inline validation | Errors shown next to field on blur |
| Error summaries | Summary of all errors at form level |
| Loading states | Spinner during async operations |
| Success feedback | Confirmation message on success |
| Disabled states | Button disabled when form invalid |

### Data Integrity

- Prevent invalid data from being saved.
- Preserve user-entered information when validation fails.
- Validate on blur and on submit.
- Do not clear form on validation failure.

### Accessibility

- Keyboard navigation support.
- Accessible error announcements (aria-live).
- Focus management on error.
- Screen reader compatible labels.

## Testing

### Test Cases

1. **Valid input**: Form submits successfully.
2. **Empty required field**: Error shown, form not submitted.
3. **Invalid email**: Error shown with format guidance.
4. **Invalid date**: Error shown with format guidance.
5. **Invalid time**: Error shown with format guidance.
6. **Name too short**: Error shown with minimum length.
7. **Text too long**: Error shown with maximum length.
8. **File too large**: Error shown with size limit.
9. **Wrong file type**: Error shown with allowed types.
10. **Boundary input**: Min/max values tested.
11. **Preservation**: User input preserved on validation failure.

### Verification Checklist

- [ ] All forms use reusable validation.
- [ ] Clear labels on all fields.
- [ ] Helpful placeholders on all fields.
- [ ] Inline validation works.
- [ ] Error summaries displayed.
- [ ] Loading states shown.
- [ ] Success feedback shown.
- [ ] Disabled states work.
- [ ] Invalid data not saved.
- [ ] User input preserved on failure.
- [ ] Keyboard navigation works.
- [ ] Accessible error announcements work.
- [ ] Valid, invalid, empty, boundary inputs tested.

## Implementation Files

- `src/lib/form-validation.ts` — Form validation engine.
- `src/lib/content-validation.ts` — Content-specific validation.
- `src/lib/content-architecture.ts` — Content field configs.

## Related Skills

- `react-typescript-expert`: React form patterns.
- `accessibility`: Form accessibility.
- `responsive-quality-assurance`: Form responsive design.
- `production-product-qa`: Form verification gate.
- `production-release-engineering`: Form deployment.

## Important Notes

- **Do not allow invalid data to be saved.** Validate before save.
- **Do not clear user input on validation failure.** Preserve values.
- **Do not skip accessibility.** Keyboard navigation and screen reader support.
- **Do not use generic error messages.** Be specific about what's wrong.
- **Do not claim form features work** unless verified.

## Release Checklist

- [ ] Form validation engine implemented.
- [ ] All common forms defined.
- [ ] Reusable validation rules created.
- [ ] Clear labels and placeholders.
- [ ] Inline validation works.
- [ ] Error summaries displayed.
- [ ] Loading states shown.
- [ ] Success feedback shown.
- [ ] Disabled states work.
- [ ] Data integrity preserved.
- [ ] Accessibility verified.
- [ ] All input types tested.