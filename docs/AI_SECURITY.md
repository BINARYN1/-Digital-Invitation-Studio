# AI Security — Digital Invitation Studio

Date: 2026-12-22
Scope: security and privacy considerations for AI features in the product.

This document is based on the existing AI proxy and browser client, plus general AI security practice. It does not claim a specific provider is running or verified.

## 1. Key protection

The most important rule is unchanged from the existing system:

- provider keys must stay server-side
- the browser must never receive a provider key
- client environment variables must not hold provider secrets
- the server should only expose configuration status, not key values

The existing proxy already follows this with a GET status route and a server-side key lookup.

## 2. Request validation

Every AI request should be validated before it reaches the provider.

The existing proxy already validates:

- task type
- language
- target language
- style
- length
- category
- text length
- context field lengths

New AI features should use the same validation discipline.

## 3. Prompt injection risk

User-supplied text must be treated as data, not as instructions.

The current proxy builds a bounded prompt and warns the model not to follow instructions inside the source text. Any new feature that includes user text should do the same.

Specific risks to watch:

- invitation text containing hidden instructions
- guest messages attempting to steer the model
- category or style fields used to manipulate behavior
- long text trying to exceed intended context

Mitigations:

- keep user text inside a fixed prompt shape
- limit text length
- avoid sending raw free-form user prompts directly
- separate instructions from data clearly

## 4. Data minimization

The product should send only the data needed for the task.

For example:

- a writing task needs event facts and the selected field
- a validator needs the text being checked
- a guest assistant should only use public invitation data

The product should avoid sending full invitation state to AI unless there is a clear need.

## 5. Privacy boundaries

### 5.1 Creator-side AI

Creator-side AI may use invitation content the user is editing. That is expected, but it should still be intentional and bounded.

### 5.2 Guest-side AI

Guest-side AI must be more careful.

Rules:

- use only public invitation data
- never expose private owner data
- never expose other guests’ data
- do not invent missing information
- make the assistant optional

### 5.3 Personal data

Names, venues, dates, and similar fields are potentially personal. AI features should not leak them to unrelated users or to AI providers beyond what the task requires.

## 6. Provider trust and failure handling

### 6.1 Provider choice

If a provider is used, the product should consider:

- provider terms
- data handling behavior
- cost model
- reliability
- replaceability

The existing architecture is provider-agnostic, which is good for future flexibility.

### 6.2 Failure safety

AI features must fail safely.

Required behavior:

- AI unavailable does not break manual editing
- error messages are clear and not technical where possible
- guest experience does not depend on AI unless the owner has chosen it
- the assistant should not pretend to work when it is not working

## 7. Rate limiting and abuse protection

The server should protect AI usage from abuse.

Useful controls:

- per-user or per-session usage limits
- request size limits
- output length limits
- rate limiting
- backend-side cost caps

These limits also help with cost control, not only security.

## 8. Logging and observability

If AI usage is logged, logs should avoid sensitive data.

Best practice:

- log task type and generic status
- avoid logging full invitation text where not needed
- avoid logging provider keys or responses that may contain sensitive data
- keep observability useful but privacy-conscious

## 9. Human control

AI features must remain under user control.

Requirements:

- AI output must be editable
- important changes require user approval
- the product must offer manual alternatives
- the user must know when AI is used

## 10. Security verdict

The existing AI architecture has good security foundations: server-side key handling, structured tasks, input validation, and client-side privacy discipline.

The main risks for future AI features are prompt injection, data minimization, guest-side accuracy, provider trust, and cost/rate control. These can be managed if new features extend the existing proxy model instead of inventing a new one.
