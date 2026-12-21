---
name: template-recommendation
description: Intelligent template recommendation engine for Digital Invitation Studio. Rule-based, transparent, uses actual template metadata.
---

# Intelligent Template Recommendation Engine

## Purpose

Use this skill to verify and improve the template recommendation system for Digital Invitation Studio. The system uses transparent rule-based logic (not AI) based on actual template metadata.

## When to use

- Improving template discovery and recommendation features.
- Before a production release.
- When a bug is reported about recommendations.
- When adding new filter criteria.
- When reviewing recommendation relevance.

## Discovery Criteria

Templates can be discovered based on:

| Criterion | Source | Description |
|-----------|--------|-------------|
| Event category | `template.category` | nikoh, fotiha, sunnat, beshik, etc. |
| Visual style | `template.style` | luxury, minimal, traditional, etc. |
| Preferred colors | `template.palette.name` | Color palette name matching |
| Video availability | `template.id`, `template.traits` | Video vs image templates |
| Animation style | `template.threeD` | envelope, book, none |
| Photography requirements | `template.photo` | cover, portrait, secondary |
| Design complexity | Derived from traits + features | simple, moderate, complex |

## Recommendation Logic

### Transparent Rules (NOT AI)

| Rule | Weight | Description |
|------|--------|-------------|
| Category match | 30 | Template category matches user preference |
| Style match | 20 | Template style matches user preference |
| Video availability match | 15 | Video required/not required matches template |
| 3D animation match | 15 | 3D mode matches user preference |
| Photo requirement match | 10 | Photo type matches user preference |
| Featured bonus | 10 | Template is marked as featured |
| Color preference match | 10 | Palette name contains preferred color |
| Complexity match | 10 | Complexity level matches user preference |

### Scoring

- Each matching criterion adds its weight to the template's score.
- Templates are sorted by score (descending), then by featured status, then by name.
- Only templates with score > 0 are recommended (when filters are applied).
- Maximum 10 recommendations returned by default.

### Similar Templates

- Based on shared traits and same category.
- Falls back to other categories with shared traits if needed.
- Maximum 3 similar templates per recommendation.

## Recommendation Interface

### Display Elements

| Element | Description |
|---------|-------------|
| Recommended templates | Top-scoring templates with scores |
| Matching reasons | List of why each template was recommended |
| Alternative styles | Templates that didn't make top list but have some score |
| Similar templates | Templates with shared traits |

### User Preferences

- Users can change any filter and refresh recommendations.
- Filter options are derived from actual template metadata.
- No hardcoded filter values.

## Quality Rules

### Never Recommend

- Archived templates (`archived: true`).
- Templates with missing or invalid data.
- Templates that don't match any filter (when filters applied).

### Performance

- Filtering is O(n) where n = number of templates.
- Scoring is O(n × m) where m = number of filter criteria.
- Similar template search is O(n × t) where t = number of traits.
- All operations are synchronous and fast for 211 templates.

## Testing

### Test Cases

1. **Category filter only**: Returns templates matching that category.
2. **Style filter only**: Returns templates matching that style.
3. **Video required**: Returns only video templates.
4. **Video not required**: Returns only image templates.
5. **3D envelope**: Returns only envelope 3D templates.
6. **3D book**: Returns only book 3D templates.
7. **No 3D**: Returns only non-3D templates.
8. **Color preference**: Returns templates with matching palette.
9. **Complexity simple**: Returns simple templates.
10. **Multiple filters**: Returns templates matching all criteria.
11. **No filters**: Returns all templates sorted by featured + name.
12. **Empty result**: Returns empty array when no matches.

### Verification Checklist

- [ ] Recommendations are relevant to filters.
- [ ] Matching reasons are accurate.
- [ ] Similar templates share traits.
- [ ] No archived templates recommended.
- [ ] No invalid templates recommended.
- [ ] Filter options derived from actual data.
- [ ] Performance is acceptable (< 100ms for 211 templates).
- [ ] Empty state handled gracefully.

## Implementation Files

- `src/lib/template-recommendation.ts` — Recommendation engine.

## Important Notes

- **Do not pretend to use AI.** The system is rule-based and transparent.
- **Do not recommend missing/unpublished/invalid templates.** Filter by `archived` flag.
- **Do not use hardcoded filter values.** Derive from actual template metadata.
- **Do not claim recommendations are AI-powered.** Be transparent about rule-based logic.

## Release Checklist

- [ ] Recommendation engine implemented.
- [ ] All filter criteria working.
- [ ] Matching reasons displayed.
- [ ] Similar templates found.
- [ ] Alternatives provided.
- [ ] No archived templates recommended.
- [ ] Performance verified.
- [ ] Filter options derived from actual data.
- [ ] Empty state handled.
- [ ] Documentation complete.