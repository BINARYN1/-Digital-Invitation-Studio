# Advanced Form & Validation Engine

Date: 2026-12-21
Project: Digital Invitation Studio

## 1. Audit

### Existing Forms

| Form | Location | Fields |
|------|----------|--------|
| Login | `src/pages/Login.tsx` | email, password |
| Registration | `src/pages/Login.tsx` | email, password, confirmPassword, fullName |
| Invitation editor | `src/pages/Editor.tsx` | eventTitle, firstName, secondName, dateISO, timeText, venue, address, message, etc. |
| RSVP | `src/pages/InvitationPublic.tsx` | name, phone, answer |
| Profile | `src/pages/Settings.tsx` | fullName, phone, email, avatar |
| Admin | `src/pages/Admin.tsx` | template name, category, etc. |
| Guest management | `src/pages/Guests.tsx` | guest name, phone, group, seats |

### Existing Validation

- `validateInvitation()` in `src/lib/invitation.ts` — invitation-specific validation.
- `validateContent()` in `src/lib/content-validation.ts` — content-specific validation.
- `validateField()` in `src/lib/content-architecture.ts` — field-level validation.

## 2. Validation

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

## 3. UX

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

## 4. Implementation

### Files

- `src/lib/form-validation.ts` — Form validation engine.
- `src/lib/content-validation.ts` — Content-specific validation.
- `src/lib/content-architecture.ts` — Content field configs.

### API

```typescript
// Validate a single value
validateValue(value: unknown, rules: ValidationRule[]): string[]

// Validate a form
validateForm(fields: FieldValidation[], values: Record<string, unknown>): ValidationResult

// Get error summary
getErrorSummary(result: ValidationResult): string

// Common rules
COMMON_RULES.required, COMMON_RULES.email, COMMON_RULES.url, etc.

// Form definitions
FORM_DEFINITIONS.login, FORM_DEFINITIONS.registration, etc.

// Check if form is valid
isFormValid(fields: FieldValidation[], values: Record<string, unknown>): boolean

// Get field error
getFieldError(errors: Record<string, string[]>, field: string): string | undefined

// Preserve values
preserveValues<T extends Record<string, unknown>>(values: T): T
```

## 5. Important Notes

- **Do not allow invalid data to be saved.** Validate before save.
- **Do not clear user input on validation failure.** Preserve values.
- **Do not skip accessibility.** Keyboard navigation and screen reader support.
- **Do not use generic error messages.** Be specific about what's wrong.
- **Do not claim form features work** unless verified.

## 6. Release Checklist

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