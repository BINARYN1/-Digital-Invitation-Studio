# AI Research — Digital Invitation Studio

Date: 2026-12-22
Scope: AI capabilities considered for the platform, based on the existing product and public AI service models.

This document is research and analysis. It is not a claim that every capability below is integrated or verified.

## 1. What the product already has

The project already includes an AI writing assistant foundation:

- browser client in `src/lib/ai.ts`
- server-side proxy core in `api/_ai-core.ts`
- Vercel-style handler in `api/ai.ts`
- Vite dev/preview middleware wired through `vite.config.ts`
- editor assistant panel in `src/components/editor/AiAssistant.tsx`

The existing AI feature is a structured writing assistant with tasks:

- new message
- rewrite
- fix
- translate

It supports Uzbek Latin, Russian, and English, with style and length controls, and a limited structured context object for event title, names, hosts, date, time, and venue.

This is a strong base. The most valuable AI work for this product is to extend that foundation honestly, not to invent a different system.

## 2. Capabilities considered

### 2.1 Text generation for invitation copy

This is the most realistic capability for the product today.

Useful tasks:

- write a first draft invite from structured event facts
- rewrite existing text into a different tone
- fix spelling and grammar
- translate between uz, ru, en

These map closely to the existing proxy tasks.

### 2.2 Multilingual support

The product already supports Uzbek Latin, Russian, and English in the AI path. This is important because Uzbek content uses Latin script in the product and Cyrillic content may still be relevant for some users or channels.

The main multilingual challenge is not only translation. It is also:

- keeping names, dates, and venues accurate
- keeping event category tone appropriate
- avoiding invented facts
- making sure Uzbek output is natural, not mechanical

### 2.3 Semantic template search

Natural-language search over templates is a useful AI-enhanced feature.

Possible behaviors:

- interpret intent like “minimal wedding invitation”
- map that intent to existing category, style, layout, and media attributes
- keep ordinary keyword search available
- do not claim personalization if the system does not actually use user preferences

This can be done with a hybrid approach: keyword/search filters plus semantic interpretation, without sending every search to a provider.

### 2.4 Template recommendations

Recommendations can be improved with rule-based scoring and optional AI interpretation.

Good recommendation signals:

- event category
- preferred atmosphere
- layout preference
- media preference such as video or photo
- language
- mobile-first or desktop-first intended use

A recommendation should explain why a template is suggested. It should not repeat the same suggestions endlessly and should not pretend to use personal data it does not have.

### 2.5 AI content validation

An AI-assisted validator can help detect likely problems:

- missing date
- missing venue
- time format issues
- inconsistent names
- empty sections
- broken links
- very long text
- possible spelling mistakes
- text overflow risk
- missing RSVP information

Important rule: separate confirmed errors from optional recommendations. Never change important event details without user approval.

This can be partly rule-based and partly AI-assisted. Rule-based checks should handle the clear structural problems first.

### 2.6 AI guest experience assistant

A guest-facing assistant could help answer common questions using the invitation’s actual data.

This must be constrained:

- answer only from information provided by the invitation owner
- say when information is missing
- do not invent venue details, times, or RSVP rules
- keep the assistant optional and optional-only

This is higher risk than creator-side AI because it affects guests and must stay accurate.

### 2.7 Image assistance

Image assistance is useful, but it must be treated carefully.

Realistic image assistance:

- image quality analysis
- dimension recommendations
- smart crop suggestions
- format and compression guidance
- suitability checks for invitation use

More expensive or higher-risk capabilities:

- background removal
- image generation
- image enhancement via external APIs

These should not be claimed unless an actual provider is integrated and privacy and cost are understood.

## 3. Provider model considerations

### 3.1 Server-side proxy is the right foundation

The existing proxy keeps the provider key off the browser and forces a structured task model. That is the correct security and privacy posture for this product.

Any new AI capability should use the same basic rule:

- keep private keys on the server
- avoid sending raw free-form prompts from the browser
- constrain what user data leaves the product
- give clear privacy behavior to the user

### 3.2 Provider choice is a cost and privacy question

Available provider options generally differ by:

- cost per request
- free tier limits
- rate limits
- supported models
- provider trust and terms
- latency
- fallback behavior

No specific provider should be chosen here without real credentials and a real cost decision. The product already defaults to a provider-agnostic OpenAI-compatible contract, which is a good architectural choice because it leaves the provider replaceable.

### 3.3 Free tiers are not the same as free forever

Any free tier or trial must be read carefully. Free trials can:

- expire
- have request limits
- have output limits
- require billing setup
- change over time

A feature should not be declared “free” just because a provider has a free tier.

## 4. Feasibility assessment

### 4.1 Highly feasible now

- AI-assisted text writing, rewrite, fix, translate using the existing proxy
- improved editor AI UI and workflow
- rule-based content validation with optional AI suggestions
- semantic template search as a hybrid feature
- template recommendation improvements using existing template metadata

### 4.2 Feasible with careful design

- guest-facing Q&A assistant constrained to invitation data
- image suitability analysis and crop suggestions
- AI-assisted design suggestions that respect template identity

### 4.3 Higher risk or higher cost

- image generation
- background removal
- heavy image enhancement pipelines
- any feature that creates or modifies images without a real integrated provider
- guest-facing AI that might hallucinate event details
- personalization claims without real personalization data

## 5. Privacy and data principles

Any AI feature should follow these principles:

- private keys stay server-side
- user data sent to a provider should be minimal and intentional
- invitation facts should be used only for the task
- AI should not store or invent guest personal data
- users should know when AI is used and when it is not
- the product should remain usable when AI is unavailable

## 6. What was not researched in depth

This document did not include:

- live provider billing details
- live API keys or endpoints
- real provider testing
- contract terms for a specific selected provider
- integration of image generation or background removal services

Those items require real credentials and a real decision before they can be claimed.

## 7. Conclusion

The most valuable AI direction for this product is to make the existing writing assistant more useful, more understandable, and better integrated into the invitation workflow, while adding careful AI-assisted search, recommendations, validation, and optional guest help.

Image generation and other expensive capabilities should not be added without a real integration and a real privacy and cost decision.
