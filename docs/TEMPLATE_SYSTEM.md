# Template System — Digital Invitation Studio

Date: 2026-12-22
Scope: how templates are registered, modeled, previewed, validated, and scaled.

## 1. Purpose

This document describes the template engine as it exists and as it should be understood for future growth. The goal is a system that can support many templates without becoming a maintenance problem.

A scalable template system here does not mean forcing every template into one generic visual layout. It means separating:

- template identity
- template metadata
- template visual recipe
- template content and sections
- template media and video mapping
- opening experience
- preview resolution
- validation
- persistence and compatibility

## 2. Template identity

Each template has a unique identifier. That identifier matters because invitations are tied to it and published invitations must remain compatible.

In the current code, template identity is handled by:

- a catalog of templates with id, name, category, layout, palette, font, photo, description, traits, and other fields
- a recipe layer in `src/lib/templates/identity.ts` that derives visual identity from the template

The recipe layer says that a template is not only a layout id. It also carries:

- layout
- variant
- typography treatment
- photo placement
- ornament family and placement
- opening kind
- reading order shift
- pattern layer

That separation is good. It lets templates differ visually without creating entirely separate rendering code for each one.

## 3. Template metadata and config schema

The project already has a template configuration schema in `src/lib/templates/config.ts`.

It separates:

- `TemplateIdentity` — id, name, category, createdAt
- `TemplateMetadata` — description, traits, featured, archived, style
- `TemplateLayout` — layout and optional sections
- `TemplateVisualTheme` — palette, font, ornament, art direction
- `TemplateMediaConfig` — photo key, video support, video template id, poster path
- `TemplateAnimationConfig` — opening, motion level, reduced motion fallback
- `TemplateInteractionConfig` — threeD, interactive, interactive features

It also includes `validateTemplateConfig`, which can report errors and warnings.

This is the right shape for a scalable system. The main risk is that the catalog seeds and the config schema can drift from each other if they are not kept aligned.

## 4. Two template representations

There are currently two ways template data is handled:

- catalog/template seeds used by the catalog and preview layer
- `TemplateConfig` used by the validation and config conversion layer

The code includes converters `configToTemplate` and `templateToConfig`.

That is useful, but it also creates a risk: if one representation is edited and the other is not, the template system can become inconsistent.

A better long-term approach is to decide which representation is the primary source of truth and keep the other derived from it with clear rules.

## 5. Preview resolution

The preview layer is centralized in `src/lib/templates/preview.ts`.

It provides:

- `openingMeta` — opening kind and experience for a preview
- `previewOpening` — same, derived from a template
- `previewVisual` — cover poster, film sources, family, and family poster flag

This centralization is one of the strongest parts of the architecture. It means the catalog, template detail, editor preview, and public invitation page can share one preview truth instead of building separate assumptions.

The main scalability concern is that preview logic should stay stable as new templates and new video configurations are added. Any change here should be checked in one place, not duplicated across views.

## 6. Video mapping

Video is handled through an explicit mapping system.

Key points:

- `resolveInvitationVideo` in `src/lib/designs.ts` is the single video resolver for the app
- `VIDEO_TEMPLATE_CONFIGS` lists templates that have explicit video configuration
- templates not listed are image-based
- a host-provided film can override the template film in the hero
- a separate bottom `ScrollFilm` is only used when the template explicitly requests it and the hero has no film

This is a strong design for scalability because it keeps video behavior predictable and prevents accidental duplicate film mounting.

The scalability risk is that the explicit video configuration list must be maintained as new templates are added. If it becomes too easy to forget a template here, the app can silently give a template the wrong opening behavior.

## 7. Opening experience resolution

Opening experience is resolved in `src/lib/opening-experiences.ts`.

The resolver uses:

- explicit video configuration when present
- template style
- custom opening choice
- template id pattern for some special families
- recipe fallback
- palette fallback

This gives each template a coherent experience without hardcoding every invitation’s experience manually.

The scalability concern is that the resolver is already somewhat layered. As more template families are added, the resolver should stay readable and testable. It should not turn into a chain of special cases that no one can maintain.

## 8. Registration strategy

For a scalable system, template registration should be clear and explicit.

The current catalog approach already uses an explicit list of template seeds, which is good.

For future growth, the registration model should answer:

- what fields are mandatory
- what fields are optional
- what happens when a template is archived rather than removed
- how preview metadata is derived
- how video configuration is linked
- how validation is run during registration
- how existing invitations remain compatible when a template changes

Archived templates are especially important. A scalable system should be able to hide a template from the catalog without breaking existing invitations that already reference it.

## 9. Versioning and compatibility

Published invitations must remain compatible with their template identity.

That means:

- template ids should not be removed casually
- published invitation snapshots must keep enough information to render correctly
- preview and public rendering must not depend on mutable template data in a way that silently changes an existing invitation

The project already has this principle in places, especially around stable template ids and published invitation compatibility. The engineering risk is that future template changes could accidentally change how an old invitation renders if the snapshot or rendering rules are not careful.

## 10. Template-specific settings

Templates should be able to carry their own settings without turning the whole app into a generic parameter machine.

Good examples of template-specific settings already exist:

- layout
- palette
- font
- photo key
- opening kind
- video mapping
- opening experience
- threeD mode

What the system should avoid is inventing a large generic settings object that every template shares. The current design already leans toward template-specific identity, which is the right direction.

## 11. Responsive behavior

Template rendering and preview must remain responsive.

In the current system, templates use layout-based composition, and the preview layer exposes desktop and mobile sources for templates that use film.

Scalability concerns:

- responsive behavior should be part of the template model, not an afterthought added for some templates
- the preview and public rendering should remain consistent across sizes
- video composition, poster, and fallback behavior should stay predictable

## 12. Validation

The existing `validateTemplateConfig` function is a useful foundation.

A scalable template system should run validation as part of template registration, not only during manual review.

Validation should cover:

- identity
- layout
- palette
- font
- media
- animation
- interaction
- metadata completeness
- video configuration consistency

It should also distinguish real errors from warnings, so a template can be registered without forcing every optional field.

## 13. Scalability assessment

The template system can scale well if it keeps the current separations:

- identity and metadata separate from rendering
- preview resolution centralized
- video mapping explicit
- opening experience resolved by clear rules
- validation enforced at registration time
- published invitation snapshots stable

The main bottlenecks are likely to be:

- catalog size and readability
- drift between template representations
- video configuration maintenance
- preview and rendering complexity as new layouts and families are added

## 14. Migration plan

If the template system is improved, the migration should preserve existing template ids and existing published invitation compatibility.

A safe migration plan should:

- choose one primary template representation
- keep existing ids unchanged
- keep published invitation behavior unchanged
- align catalog seeds and config schema
- run validation before and after migration
- verify catalog, template detail, editor preview, and public invitation rendering

No destructive template migration should be done without that plan, because template ids are persisted.

## 15. What this system does well now

- explicit template identity
- visual recipe per template
- centralized preview resolution
- explicit video mapping
- opening experience registry
- config schema with validation
- archive ability without deletion

## 16. What still needs care

- keeping catalog seeds and config schema aligned
- maintaining the explicit video list
- keeping opening experience resolution readable
- preventing drift between template representations
- protecting existing invitations from unintended rendering changes
- documenting template registration rules clearly
