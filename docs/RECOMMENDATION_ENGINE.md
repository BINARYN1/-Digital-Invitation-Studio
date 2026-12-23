# Recommendation Engine

The recommendation engine is a transparent rule-based scorer. It uses template metadata only.

## Goals

- Help a user find suitable templates from a small set of preferences.
- Explain why each template is shown.
- Return a safe fallback when preferences are missing or nothing matches.
- Avoid pretend personalization. There is no stored user history available for this calculation.

## Inputs

Filters accepted by `recommend_templates()` and the CLI:

| Filter | CLI flag | Match rule | Weight |
|---|---|---|---:|
| Event category | `--category` | Exact `template.category` | 30 |
| Design style | `--style` | Exact `template.style` | 20 |
| Video preference | `--video yes\|no` | `template.video` boolean | 15 |
| 3D opening | `--three-d envelope\|book\|none` | Exact `template.threeD` | 15 |
| Photo style | `--photo cover\|portrait\|secondary` | Exact `template.photo` | 10 |
| Featured | catalog flag | `template.featured` is true | 10 |
| Color | `--color` | Case-insensitive text match in palette display name | 10 |
| Complexity | `--complexity simple\|moderate\|complex` | Exact `complexity` | 10 |

Archived templates are excluded.

## Weights and tie-breaks

Weights match `src/lib/template-recommendation.ts`:

`category 30, style 20, video 15, threeD 15, photo 10, featured 10, color 10, complexity 10`.

Sort order: highest score first, then featured templates, then name alphabetically. Default limit is 10; the CLI allows 1 to 50.

## Complexity rule

Same as TypeScript `getComplexity()`:

```
score = len(traits)
if threeD != "none": score += 3
if video: score += 2
score <= 4  -> simple
score <= 7  -> moderate
else        -> complex
```

Real catalog distribution: 106 simple, 88 moderate, 17 complex.

## Eligible matches and fallback

Filters are optional.

- With filters: a template is a candidate only when it has at least one matching filter. It may match partially, for example category only. A featured flag alone does not count as a match.
- No filters supplied: fallback. Show featured templates first and say "No preferences supplied."
- Filters supplied but no template has a match: fallback. Show featured templates and say "No template matches all selected preferences."
- Every fallback result includes a reason of type `fallback` with weight 0.
- `alternatives` lists up to 5 next matched IDs when a normal result is truncated.

## Explanation format

Each recommendation has `score` and `reasons`. A reason has `type`, `message`, and `weight`. Example:

```
lux-editorial-1 (Luxury Editorial: Oqshom) score=55
  Matches the selected event category (nikoh). [30]
  Uses video opening. [15]
  Curated featured template. [10]
```

## Real catalog example

`python tools/data_intel.py report` runs a real example with `category=nikoh`, limit 5. Current top result IDs each score 40 (category 30 + featured 10):

- `story-a-journey-together`
- `hand-painted-architectural`
- `shapes-asymmetric-editorial`
- `typo-asymmetric-typography`
- `season-autumn-leaves`

Ties are ordered by featured flag, then name.

## Real catalog facts that affect recommendations

- 211 templates; 26 video, 185 image-based; 98 featured.
- 3D modes: envelope 59, book 34, none 118.
- 103 templates have no `style` value. A style filter therefore cannot match them.
- 11 categories: nikoh 126, fotiha 28, qiz-uzatish 9, sunnat 9, nahor-oshi 7, yubiley 7, bitiruv 6, korporativ 6, tugilgan-kun 5, beshik 4, boshqa 4.
- 80 palettes.

## Limits

- Language preference is not used: templates have no language field. The interface language does not change template suitability.
- Color matches palette display name text, not actual images. It does not measure visual color similarity.
- Previously selected templates are not used. The server does not store template selection history for a user here.
- Search and filter click history is not part of scoring. That data is unavailable on the server.
- Template selection popularity is not yet a ranking signal, because no real selection counts exist in this environment.
- No collaborative filtering or machine learning is used. Such methods need enough real interaction data and an evaluation method; neither exists now.

## Verification

Recommendation tests cover category/video scoring, color/style/photo/complexity, archived exclusion, no-match fallback, empty preferences, limit handling, and real catalog filtering. See `docs/DATA_TEST_REPORT.md`.
