# Scalability Plan — Digital Invitation Studio

Date: 2026-12-22
Scope: how the application can grow to support many templates, media, invitations, languages, and integrations.

These are scalability targets and bottlenecks, not claims about current production performance.

## 1. Scaling targets

The architecture should be able to grow toward:

- 500+ templates
- 1,000+ templates
- many event categories
- large media collections
- many published invitations
- multiple languages
- additional integrations

## 2. What scales well now

### 2.1 Preview resolution

The preview layer is centralized, which helps scaling because catalog, detail, editor preview, and public invitation rendering all read from one place.

### 2.2 Video mapping

Video behavior is explicit and centralized through one resolver. That prevents a class of scaling bugs where duplicate or accidental film behavior appears as templates grow.

### 2.3 Opening experience registry

Opening experiences are resolved through a registry and a resolver, so new templates can inherit a coherent experience without per-template hardcoding everywhere.

### 2.4 Template recipe identity

Templates carry a recipe-based visual identity, which helps them remain distinct as the catalog grows.

## 3. What needs attention to scale

### 3.1 Catalog size and readability

As the catalog grows, the seeds file and registry become harder to scan. A scalable system needs:

- clear registration rules
- validation at registration time
- consistent metadata
- a way to search, filter, and maintain templates without reading every entry manually

### 3.2 Template representation drift

If catalog seeds and `TemplateConfig` are both used and drift apart, scaling becomes risky. The system needs one primary representation or a clearly enforced mapping between them.

### 3.3 Video configuration maintenance

Explicit video configuration must be maintained as new templates are added. If it is forgotten, templates can get the wrong opening behavior.

### 3.4 Opening experience resolution complexity

The resolver already has several layers. As more families and styles are added, it must stay readable and testable.

### 3.5 Editor state and persistence

As invitations, media, and design settings grow, editor state and persistence must remain understandable and not become a tangled store.

### 3.6 Media handling

Images and media are processed client-side. That works, but large media collections and many uploads need:

- clear quotas
- clear error behavior
- clear storage strategy when cloud storage is enabled
- predictable fallback behavior

### 3.7 Cloud scaling depends on backend configuration

Scalability of multi-user behavior depends on Supabase table design, RLS, storage policies, and migrations. None of that was available to verify in this phase.

## 4. Expected bottlenecks

Likely bottlenecks if the product grows are:

- catalog file size and maintenance
- template registration consistency
- preview/video/opening resolution correctness
- editor state complexity
- media upload and storage strategy
- cloud authorization and storage policies
- dependency size and build performance

## 5. What should scale without re-architecting everything

The following should scale through local improvements, not a full rewrite:

- template registration discipline
- validation
- preview consistency
- video mapping discipline
- opening experience rules
- documentation

## 6. What may need a bigger change later

If the product grows much larger, some areas may need more structural work:

- a clearer primary template model
- a better catalog maintenance workflow
- stronger separation between template content and shared infrastructure
- a more explicit published invitation snapshot model
- a clearer cloud storage and RLS verification plan

These are possible future needs, not current defects.

## 7. Scaling principles

1. Keep template ids and published invitation compatibility stable.
2. Keep preview and video resolution centralized and explicit.
3. Validate templates at registration time.
4. Keep template representations aligned.
5. Keep media and storage behavior predictable.
6. Do not invent complexity just because the product might grow.
7. Verify cloud behavior before relying on it at scale.

## 8. Scalability verdict

The architecture has good foundations for scaling: centralized preview, explicit video mapping, a template config schema, and a recipe-based identity layer.

The main scaling risks are catalog maintenance, template representation drift, video configuration upkeep, opening resolver complexity, editor state complexity, media strategy, and unverified cloud configuration.

None of these require a rewrite now, but they should be managed deliberately as the template catalog and media collection grow.
