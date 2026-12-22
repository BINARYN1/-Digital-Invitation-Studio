# AI Feature Roadmap — Digital Invitation Studio

Date: 2026-12-22
Scope: prioritized AI feature roadmap based on value, risk, cost, and realism.

This roadmap assumes the product already has a server-side AI writing proxy. It does not assume new providers are approved.

## 1. Roadmap priority order

### P1 — Low risk, high value, already aligned with the product

1. Improve the existing AI writing assistant in the editor.
2. Make AI editing clearer, more editable, and more recoverable.
3. Add better Uzbek-focused prompts and category tone handling.
4. Add AI-assisted validation suggestions in the editor.
5. Improve template recommendations using existing template metadata.
6. Add hybrid semantic template search on top of keyword and filter search.

### P2 — Useful, but needs careful design

7. Guest-facing Q&A assistant constrained to invitation data.
8. Image suitability and crop suggestions without a heavy external image pipeline.
9. AI explanation for why a template was recommended.
10. Better fallback and error messaging for AI failures.

### P3 — Only if a provider and privacy model are approved

11. Background removal or image enhancement through a real provider.
12. Image generation for placeholder or sample use, if appropriate and approved.
13. Richer multilingual support beyond uz, ru, en with real verification.

## 2. P1 feature details

### 2.1 Better AI writing assistant

Goal:
- Make the editor AI panel easier to understand and use.

Key behaviors:
- keep task-first design
- keep editable preview
- keep manual apply step
- keep manual fields available when AI is unavailable
- explain missing context clearly

Why first:
- This improves the feature that already exists.
- It has the lowest architectural risk.
- It solves a real editing problem.

### 2.2 Uzbek tone and category quality

Goal:
- Improve invitation output for Uzbek users and category tone.

Key behaviors:
- use better category guidance in the server prompt
- keep names, dates, and venues accurate
- avoid invented facts
- keep style consistent with the event type

Why important:
- Uzbek invitation text is central to the product.
- Generic AI wording would damage trust.

### 2.3 AI-assisted validation

Goal:
- Help users notice likely problems before publishing.

Key behaviors:
- separate errors from suggestions
- check missing date, venue, time format, long text, empty sections, and possible text overflow risks
- do not change important fields automatically
- let the user approve changes

Why useful:
- Validation improves publish quality.
- AI can add nuance beyond pure rules for some text issues.

### 2.4 Template recommendations

Goal:
- Help users choose a template without overwhelming them.

Key behaviors:
- recommend from existing attributes
- explain why a template fits
- avoid repeating the same suggestions
- do not claim personalization unless real preference data exists

Why useful:
- Template discovery is a core product moment.
- Good recommendations reduce decision fatigue.

### 2.5 Hybrid semantic search

Goal:
- Let users search in natural language without breaking keyword search.

Key behaviors:
- interpret intent like “minimal wedding invitation”
- map intent to category, style, layout, and media attributes
- keep ordinary search available
- fall back when intent is unclear

Why useful:
- Natural search improves discoverability.
- Hybrid search is safer than sending every query to an AI provider.

## 3. P2 feature details

### 3.1 Guest Q&A assistant

Goal:
- Help guests understand the invitation without inventing details.

Key behaviors:
- answer only from public invitation data
- say when information is missing
- keep it optional
- never hallucinate venue, time, or RSVP rules

Why careful:
- Guests trust the invitation page.
- Inaccurate AI answers would be harmful.

### 3.2 Image suitability assistance

Goal:
- Help users choose and place images better.

Key behaviors:
- suggest crop framing
- suggest image size fit
- warn about unsuitable images where possible
- keep manual control over image choices

Why careful:
- Image tooling can become expensive and privacy-sensitive.
- Suggestions should not force changes.

## 4. P3 feature details

### 4.1 Background removal and image enhancement

Goal:
- Provide more advanced image help if a provider is approved.

Constraints:
- only integrate a real provider
- review cost and privacy
- keep user images private and consent-based
- do not claim the feature before it is real

### 4.2 Image generation

Goal:
- Possibly support sample or placeholder visuals, if appropriate.

Constraints:
- do not add this for marketing alone
- require provider approval
- address copyright and privacy
- avoid fake claims about generated imagery

## 5. What is not on the roadmap

The following are not included as commitments in this roadmap:

- a generic floating chatbot with no clear task
- automatic overwriting of invitation content
- fake personalization claims
- image generation without a real provider
- expensive AI features without approval

## 6. Delivery principle

Each feature should be delivered only when it is useful, reliable, and verifiable.

If a feature cannot be verified with available tools or credentials, it should be documented as planned, not as complete.
