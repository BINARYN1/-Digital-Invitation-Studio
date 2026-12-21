---
name: email-communication
description: Email invitation and communication templates for Digital Invitation Studio. Covers templates, design, content, sending architecture, security, delivery, testing, and GitHub integration.
---

# Email Invitation & Communication Templates

## Purpose

Use this skill to verify and improve the email communication system for Digital Invitation Studio. Covers email templates, design, content, sending architecture, security, delivery, testing, and GitHub integration.

## When to use

- Improving email features or templates.
- Before a production release.
- When a bug is reported about email behavior.
- When reviewing sending architecture.
- When testing email functionality.

## Email Templates

### Supported Types

| Type | Description | Languages |
|------|-------------|-----------|
| invitation-share | Invitation sharing | Uzbek, Russian, English |
| rsvp-confirmation | RSVP confirmation | Uzbek, Russian, English |
| invitation-published | Invitation publication | Uzbek, Russian, English |
| account-welcome | Account welcome | Uzbek, Russian, English |
| account-notification | Account notification | Uzbek, Russian, English |
| password-reset | Password reset | Uzbek, Russian, English |
| rsvp-reminder | RSVP reminder | Uzbek, Russian, English |

### Template Rules

- Always support all 3 languages: uz, ru, en.
- Use natural wording for each language.
- HTML layouts: responsive, table-free, inline styles.
- Text versions: plain text, brief.
- Variables: `{{name}}`, `{{url}}`, `{{answer}}`, etc.

## Design

### Responsive Email Layouts

| Rule | Description |
|------|-------------|
| Inline styles | All CSS inline (no external stylesheets). |
| Table-based | Use `<table>` for layout (email client compatibility). |
| Max width | 600px maximum width. |
| Font stack | Cormorant Garamond for headings, Inter for body. |
| Avoid | `display: flex`, `position: absolute`, `@media queries`. |

### Uzbek Text Support

- Cyrillic/Latin/Uyghur characters.
- Proper spacing and punctuation.
- Formal and informal registers.

### English Text Support

- Standard business English.
- Clear calls to action.
- Simple sentence structure.

### Russian Text Support

- Cyrillic characters.
- Formal/polite forms.
- Proper encoding.

## Content

### Language Support

- Uzbek, English, Russian.
- Natural wording per language.
- Common phrases for each template type.

### Variable Substitution

| Variable | Description |
|----------|-------------|
| `{{name}}` | Recipient name. |
| `{{invitationUrl}}` | Invitation viewing URL. |
| `{{answer}}` | RSVP answer (yes/no/maybe). |
| `{{answerFull}}` | Full RSVP answer. |
| `{{hostName}}` | Host/hostess name. |
| `{{resetUrl}}` | Password reset URL. |
| `{{notificationTitle}}` | Notification title. |
| `{{notificationBody}}` | Notification body text. |
| `{{subject}}` | Email subject. |

## Sending Architecture

### Provider Status

- **No provider configured.** The project uses `VITE_EMAIL_PROVIDER=none` by default.
- Do not pretend emails are sent when no provider is configured.
- Sandbox mode available for testing.
- Future integration: Resend, SendGrid, Mailgun, SMTP.

### Send Function

```typescript
const result = await sendEmail(
  { email: 'user@example.com', name: 'User Name' },
  { type: 'invitation-share', language: 'uz', subject: '', html: '', text: '' },
  { provider: 'resend', apiKey: 'sk_...', fromEmail: 'no-reply@...', fromName: 'Taklifnoma', sandbox: false }
);
```

### Send Result

| Status | Description |
|--------|-------------|
| success | Email sent (or sandbox recorded). |
| error | Sending failed; return error message. |
| provider | Provider name used (none, resend, etc.). |

## Security

### Credential Protection

- API keys from environment variables only (`VITE_EMAIL_API_KEY`).
- Never hardcode keys in source code.
- Keys not committed to repository.
- Environment variables loaded at runtime only.

### Recipient Validation

- Validate email format before sending.
- Reject empty or invalid emails.
- Sanitize all content (remove scripts, javascript:).
- Mask email for display: `u***@example.com`.

### Do Not

- Store API keys in code.
- Send emails to invalid addresses.
- Include raw user input in HTML without sanitization.
- Claim emails are sent without provider configured.

## Delivery

### Provider Errors

- `provider === 'none'` → return error: "Email provayderi sozlanmagan."
- `provider === 'resend'` → return error from Resend API.
- `provider === 'sendgrid'` → return error from SendGrid API.
- `provider === 'mailgun'` → return error from Mailgun API.
- `provider === 'smtp'` → return error from SMTP server.

### Sandbox Mode

- Logs email to console (not real sending).
- Returns success: true, messageId: sandbox-{timestamp}.
- Used for testing and development.

### Delivery Record

- Create record with `createDeliveryRecord()`.
- Track status: pending → sent → delivered/failed/bounced.
- Store error messages on failure.

## Testing

### Test Cases

1. **Template rendering**: All languages produce valid HTML + text.
2. **Variable substitution**: Placeholders replaced with actual values.
3. **Email validation**: Invalid emails rejected.
4. **Recipient validation**: Empty fields rejected.
5. **Provider not configured**: Returns proper error.
6. **Sandbox mode**: Logs email, returns success.
7. **Security**: Scripts stripped, javascript: removed.
8. **Content**: Uzbek/Russian/English text correct.

### Preview

- Use `previewEmail()` function.
- Check HTML renders in email client simulators.
- Check text version is readable.

## Implementation Files

- `src/lib/email-communication.ts` — Email communication engine.
- `src/lib/notifications.ts` — Existing notification system (email not configured).

## Related Skills

- `form-validation-engine`: Email validation rules.
- `responsive-quality-assurance`: Email responsive design.
- `production-product-qa`: Email verification gate.
- `production-release-engineering`: Email deployment.

## Important Notes

- **Do not pretend emails are sent** when no provider configured.
- **Do not store API keys** in source code.
- **Do not skip recipient validation**.
- **Do not use external stylesheets** in email HTML.
- **Do not claim email features work** unless verified.

## Release Checklist

- [ ] All 7 template types created.
- [ ] All 3 languages supported per template.
- [ ] Responsive design verified.
- [ ] Provider not configured → proper error.
- [ ] Sandbox mode works.
- [ ] Security checks pass.
- [ ] Delivery records work.
- [ ] All test cases pass.