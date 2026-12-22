# AI Architecture — Digital Invitation Studio

Date: 2026-12-22
Scope: AI architecture concept for the platform, based on the existing AI writing assistant and the wider product architecture.

This document describes a realistic AI architecture for the product. It does not claim that every capability below is already implemented or verified.

## 1. Core principle

The product already has the right core principle: keep the AI provider key on the server, send the browser a small structured task, and keep the user in control of the invitation text.

New AI features should extend that principle, not replace it.

## 2. Existing AI architecture

### 2.1 Browser client

`src/lib/ai.ts` provides:

- a browser-side AI client
- a status check endpoint call
- a structured task runner
- error kinds for not-configured, network, timeout, rate-limit, invalid, and response failures

The client never holds a provider key.

### 2.2 Server proxy

`api/_ai-core.ts` and `api/ai.ts` provide:

- a GET status route that only reports whether the server can call a provider
- a POST task route that validates input, builds the prompt on the server, calls the provider, and returns plain text
- origin checks for browser requests
- timeouts and error mapping

The provider key is expected to live in server environment variables, not in client environment variables.

### 2.3 Editor integration

`src/components/editor/AiAssistant.tsx` integrates AI into the editor as a controlled panel:

- task selection
- language and target language
- style and length
- source text selection for rewrite, fix, and translate
- editable preview
- explicit apply step

This is the right interaction model: AI is a helper, not an automatic overwrite.

## 3. Recommended AI architecture extensions

### 3.1 Keep one AI proxy contract

New AI features should reuse the same proxy pattern where possible. That keeps key handling, error handling, and privacy behavior consistent.

If a new capability needs a different provider or a different kind of request, it should still pass through the server and avoid exposing secrets to the browser.

### 3.2 Task-first design

AI features should be expressed as small, constrained tasks, not as free chat.

Good task shapes for this product:

- write invitation text from structured facts
- rewrite or fix existing text
- translate a selected field
- explain a template recommendation in a short sentence
- validate a text field and return suggestions
- answer a guest question using invitation data

A chat interface is not necessary for most of these tasks.

### 3.3 Context isolation

AI should receive only the data needed for the task.

For creator-side features, that may include:

- event title
- names
- hosts
- date
- time
- venue
- selected field text
- category

For guest-side features, the assistant should receive only the public invitation data, and only when the owner has published it.

### 3.4 Provider abstraction

The existing contract already allows replacing the provider. That is useful because:

- providers may change pricing
- rate limits may differ
- one provider may be unavailable
- the business may want to switch providers later

The architecture should keep the provider replaceable and should not hardcode one vendor into the product experience.

## 4. Proposed feature architecture

### 4.1 AI writing studio

This stays closest to the existing system.

Architecture:

- editor panel sends structured tasks
- server builds the prompt from facts and selected text
- response is editable and not automatically applied
- manual fields remain available when AI is unavailable

### 4.2 Template recommendations

This should be mostly deterministic with optional AI explanation.

Architecture:

- compute recommendations from existing template attributes
- use category, style, layout, media, and event fit
- optionally generate a short explanation through AI
- never claim personalization unless real user preferences exist

### 4.3 Semantic template search

This should be a hybrid search layer.

Architecture:

- keep keyword and filter search
- add semantic interpretation for intent
- map intent to existing template attributes
- fall back to ordinary search when intent is unclear

This avoids sending every search to a provider and keeps search useful when AI is unavailable.

### 4.4 AI content validator

This should be a layered check.

Architecture:

- rule-based checks for clear problems
- optional AI suggestions for likely issues
- visible distinction between errors and recommendations
- user approval for any change to important fields

### 4.5 Guest Q&A assistant

This should be constrained and data-bound.

Architecture:

- base answers on the public invitation data
- refuse to invent details
- mention when information is missing
- keep the assistant optional

This is higher risk than creator-side features because it must stay accurate for guests.

### 4.6 Image assistance

This should be practical and conservative.

Architecture:

- image suitability checks
- crop and dimension guidance
- format and compression suggestions
- only integrate image generation or background removal if a real provider is chosen and privacy/cost are acceptable

## 5. Security architecture for AI

### 5.1 Keys

Private keys must stay server-side. The browser must never receive a provider key.

### 5.2 Input validation

All AI requests should be validated before they are sent to a provider. The existing proxy already does this for the writing assistant, and new features should follow the same rule.

### 5.3 Prompt injection risk

The server should treat user-supplied text as data, not as instructions. The current proxy already sends source text inside a bounded prompt structure and warns the model not to follow instructions inside the text.

Any new feature that includes user text should use the same discipline.

### 5.4 Data minimization

The product should not send more invitation data than the task requires.

For example:

- a writing task needs the relevant event facts and the selected field
- a validator may need the text being checked
- a guest assistant should only use public invitation data

### 5.5 Failure isolation

AI failures should not break the rest of the product.

Architecture should ensure:

- AI unavailable does not block manual editing
- AI errors are shown clearly
- retry and fallback behavior is explicit
- guest experience does not depend on AI unless the owner has chosen it

## 6. Cost and reliability architecture

### 6.1 Cost control

Cost control should be part of the architecture, not an afterthought.

Useful controls:

- request size limits
- output length limits
- rate limiting on the server
- optional caching for repeated identical tasks
- clear user awareness of when AI is used
- a fallback path that does not require AI

### 6.2 Reliability

The product should degrade gracefully.

If AI is unavailable:

- the editor still works
- manual text fields still work
- template search and recommendations still work through non-AI paths
- guests still see the published invitation

## 7. Integration points

AI should connect to the product at specific points, not float as a separate chatbot.

Best integration points:

- editor AI panel for text tasks
- template catalog for recommendations and search
- content validation in the editor or publish flow
- optional guest Q&A on the public invitation page

## 8. What should not be built into the architecture

- client-side provider keys
- free-form broadcast chat that ignores invitation data boundaries
- automatic overwriting of user content without explicit consent
- personalization claims without real personalization data
- image generation claims without an integrated provider

## 9. Architecture verdict

The existing AI architecture is already a good foundation for a writing assistant.

The strongest next steps are not to add a generic chatbot, but to extend the same proxy-based, task-first, server-side model to:

- better template recommendations
- semantic template search
- AI-assisted content validation
- optional guest Q&A
- conservative image assistance

Image generation and other expensive capabilities should only be added with a real provider, real cost approval, and clear privacy behavior.
