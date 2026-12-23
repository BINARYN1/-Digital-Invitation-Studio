# AI Features — Actual Behavior

Date: 2026-12-24. This document describes only what exists in the repository. Real-provider behavior is NOT VERIFIED because no AI key is configured here.

## Existing features (audited, not duplicated)

| Feature | Where | Input | Safety/UX |
|---|---|---|---|
| Invitation text generation | `api/_ai-core.ts` task `message`; `src/components/editor/AiAssistant.tsx` | Task, language (`uz`, `ru`, `en`), style (`formal`, `sincere`, `romantic`, `traditional`), length (`short`, `medium`, `long`), category, host/couple/date/venue context | System prompt requires no invented facts and no bracketed placeholders. Context fields are taken from the draft. |
| Rewrite / formal / warm alternatives | task `rewrite` | Existing text + style + length | Result stays in the assistant panel. The draft changes only after the user presses Apply. |
| Spelling and grammar fix | task `fix` | Existing text | Prompt says keep facts, names, dates and meaning; change only wording. |
| Translate | task `translate` | Existing text + target language | Prompt says keep names, meaning and approximate length; no bracketed transliterations. |
| Category-specific generation | `api/_ai-core.ts` category map | `nikoh`, `fotiha`, `qiz-uzatish`, `sunnat`, `beshik`, `tugilgan-kun`, `yubiley`, `bitiruv`, `nahor-oshi`, `korporativ` | Each category has a short cultural brief. Generic romantic wording is excluded from family and corporate events. |
| Design recommendations | `src/lib/template-recommendation.ts` | Category, style, color, photo/video, 3D/animation, complexity, format filters | Deterministic scoring over real templates; returns human-readable reasons. Not an AI provider call. |
| Template discovery | Template catalog search and filters | Text query, category, style and other filters | Searches real templates only; no fictional templates. |

## Uzbek language quality

Prompts ask for natural Uzbek and forbid literal translations of cultural expressions. Uzbek apostrophes (o‘, g‘) are preserved as normal text. Uzbek Latin, Russian and English are supported by the language list. Uzbek Cyrillic as a separate output language is NOT VERIFIED.

## UX rules already present

- The assistant is a panel in the editor, not a separate chatbot page.
- Generate, rewrite, fix and translate show loading state and a review area.
- Apply is a separate button; original draft text is preserved until then.
- Editor undo/redo and autosave remain active for applied changes.
- Errors are safe; the editor works fully when AI is disabled or fails.
- No gradients were added.

## Not implemented (honest gaps)

- No AI image generation or photo alteration.
- No AI alt-text generation.
- No automatic semantic template search or vector database.
- No AI media quality or music mood analysis.
- No streaming responses.
- No live-provider verification in this environment.
