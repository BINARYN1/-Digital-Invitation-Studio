# Usability Audit — Digital Invitation Studio

Date: 2026-12-22
Scope: heuristic and journey-based usability review of the real application.

This audit is based on inspection of the running app on the homepage, one public template detail page, and the template catalog. It also uses the simulated personas from the user journey map. It is not based on real user testing.

## 1. Visibility of system status

Strengths:
- Live preview updates while editing.
- Publish state and draft state exist in the product.
- Console on the public template page showed only normal dev messages.

Weaknesses:
- Saving and publishing feedback could be clearer for first-time users.
- A visitor may not immediately know whether an action succeeded.

Correction:
- Keep feedback visible and understandable.
- Keep publish consequences clear.

## 2. Match between interface and real-world language

Strengths:
- Event categories and invitation content use recognizable event terms.
- Public template page exposes category, style, layout, opening, and palette.

Weaknesses:
- Some template traits and descriptions read as mixed in tone.
- Some metadata labels are still mostly Uzbek even when the UI is English or Russian.

Correction:
- Keep wording consistent and plain where it matters.
- Continue label cleanup as a separate task.

## 3. User control and freedom

Strengths:
- Templates, favorites, filters, and sorting give users control over discovery.
- Recent work improved editor title sync and first-publish slug behavior.

Weaknesses:
- First-time users may not know how to recover from a wrong choice.
- The boundary between template, draft, and published invitation can be unclear.

Correction:
- Make draft and published states clearer.
- Make undo/redo and saving behavior easy to understand.

## 4. Consistency

Strengths:
- Main navigation is consistent across pages.
- Platform uses a consistent token base.
- Template detail pages expose similar metadata structure.

Weaknesses:
- Catalog uses several sections and filter groups that can feel heavy.
- Some labels and casing are not fully uniform across the catalog.

Correction:
- Keep the catalog consistent and scannable.
- Keep label rhythm and casing uniform.

## 5. Error prevention

Strengths:
- Editor validation exists.
- Sample text is used so users do not start from a blank page.

Weaknesses:
- If a user chooses the wrong template, the cost of changing course should be low.
- Public sample slug handling should not depend on old sample slugs from earlier work.

Correction:
- Keep the path from sample to real invitation short.
- Validate sample URLs from the current build, not from memory.

## 6. Recognition over memorization

Strengths:
- Categories and filters reduce reliance on memory.
- Featured, new, popular, and recently viewed sections help recognition.

Weaknesses:
- Too many choices can make recognition harder.
- Some visitors may not immediately recognize which template fits their event.

Correction:
- Improve scannability and selection clarity.
- Keep variety, but make meaningful differences easier to see.

## 7. Efficiency

Strengths:
- Several paths reduce steps for repeated users.
- The catalog has search, filters, sorting, and favorites.

Weaknesses:
- First-time users may need more steps before they understand the product.
- Mobile density can slow scanning.

Correction:
- Keep the primary path short for new users.
- Keep mobile dense areas easier to scan.

## 8. Minimalism

Strengths:
- The platform avoids gradients.
- It avoids decorative clutter in many places.

Weaknesses:
- Some pages carry too many sections, numbers, and labels.
- Some marketing copy is long for its space.

Correction:
- Keep one main idea per screen where possible.
- Trim unnecessary repetition.

## 9. Error recovery

Strengths:
- Undo/redo, auto-save, and draft behavior reduce the cost of mistakes.
- Public template page offers choose/start actions.

Weaknesses:
- Recovery paths should be obvious to a first-time user.
- If a sample link is wrong, the recovery path should be calm and clear.

Correction:
- Keep recovery paths visible.
- Keep “not found” states helpful and not alarming.

## 10. Help and documentation

Strengths:
- FAQ section exists.
- Template metadata helps users understand a template before choosing.

Weaknesses:
- A first-time user may still need clearer guidance at the point of action.
- Some UI labels are not fully self-explanatory.

Correction:
- Improve in-context clarity near key actions.
- Keep labels plain.

## 11. Mobile usability

Strengths:
- The product is responsive.
- Adaptive 3D quality and reduced motion are supported.

Weaknesses:
- Mobile filters and cards may be dense.
- Some touch targets and layouts may be less comfortable on small screens.

Correction:
- Test real mobile interaction, not only responsive layout.
- Keep touch targets comfortable.

## 12. Guest usability

Strengths:
- The public template page shows the invitation clearly.
- The guest journey can begin directly from a shared link.

Weaknesses:
- The guest page must be self-explanatory without homepage context.
- Animation should not hide the actual invitation content.

Correction:
- Make the invitation page readable and complete on its own.
- Keep the invitation content accessible even if media loads later.

## 13. Most important usability weaknesses

P1:
- Catalog can feel overwhelming for a new user.
- Draft and published states need clearer explanation.
- Publish and sharing outcomes need clearer reassurance.

P2:
- Mobile catalog density.
- Template wording and metadata consistency.
- Public sample URL handling must not rely on old slugs.

P3:
- Some UI labels and casing.
- Occasional repetition in marketing sections.

P4:
- Minor visual refinements that do not affect task completion.

## 14. Usability verdict

The product already has strong foundations: real templates, live preview, and a clear invitation-centered experience. Usability weaknesses are mostly about clarity for first-time users, catalog density, and consistency of wording and labels. These are real problems worth fixing, but they are not fatal.

## 15. What was not verified

- Real user testing.
- Real analytics.
- Real mobile device testing.
- Cloud publish and guest link behavior without credentials.
- Animation and audio observation through the preview tab.
