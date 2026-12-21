# Advanced Visual System

Date: 2026-12-21
Project: Digital Invitation Studio

## 1. System Overview

The Advanced Visual System governs all visual decisions across 211 templates and 22 creative directions. It ensures consistent principles while allowing distinctive identities per template.

### Core Principles

- **One direction per template**: Each template has exactly one creative direction.
- **Materials support concept**: Every material choice belongs to the template's design concept.
- **Typography is hierarchy**: Names > event title > date/venue.
- **No flat decorations**: Textures and materials have purpose, not decor.
- **Mobile first**: All designs reviewed at 390px before desktop.
- **Accessibility**: Contrast ≥ 4.5:1, reduced motion, screen reader friendly.
- **Uzbek support**: O‘, G‘ and other Latin characters render in all fonts.

### Visual Elements Governed

1. Creative direction (22 options).
2. Color palette per direction.
3. Primary and secondary materials.
4. Typography font pair (Cormorant/Jost).
5. Opening experience (10 options).
6. 3D scene type (book/envelope/none).
7. Video integration (26 video configs).
8. Mobile composition rules.
9. Interaction patterns (micro-experiences).
10. Scroll behavior (enabled/disabled).

## 2. Direction-to-System Mapping

Each creative direction has a system profile that governs all visual decisions.

### System Profile Fields

| Field | Description | Example |
|-------|-------------|---------|
| `direction` | Creative direction name | Royal Botanical |
| `palette` | Allowed color palette | `{primary: ivory, secondary: sage, accent: gold}` |
| `materials` | Primary + secondary materials | `{primary: cotton-paper, secondary: embossed-leaf}` |
| `fonts` | Font IDs for heading + body | `{heading: cormorant, body: jost}` |
| `opening` | Opening experience ID | `floral` |
| `threeD` | 3D scene type | `book` or `none` |
| `video` | Video config present | `true` (for 26 templates) or `false` |
| `mobile` | Mobile composition rules | `{names: 32px, max_line: 45ch}` |
| `interactions` | Micro-interactions allowed | `{envelope_open: true, wax_seal: true}` |
| `scroll` | Scroll behavior | `enabled` or `disabled` |

### Profile Examples

#### Royal Botanical

```
direction: Royal Botanical
palette: {primary: ivory, secondary: sage, accent: gold}
materials: {primary: cotton-paper, secondary: printed-fabric}
fonts: {heading: cormorant, body: jost}
opening: floral
threeD: none (2D fallback)
video: false (image-based mobile)
mobile: {names: 32px, max_line: 45ch, tap_target: 48px}
interactions: {envelope_open: true, floral_bloom: true}
scroll: disabled
```

#### Contemporary Art Deco

```
direction: Contemporary Art Deco
palette: {primary: black, secondary: gold, accent: none}
materials: {primary: smooth-paper, secondary: foil-stamp}
fonts: {heading: cormorant, body: jost}
opening: royal
threeD: envelope (2D fallback)
video: false (image-based mobile)
mobile: {names: 36px, max_line: 35ch, tap_target: 48px}
interactions: {envelope_open: true}
scroll: disabled
```

#### Minimalist Sculpture

```
direction: Minimalist Sculpture
palette: {primary: white, secondary: navy, accent: none}
materials: {primary: crisp-paper, secondary: none}
fonts: {heading: inter, body: inter}
opening: minimal
threeD: none
video: false (image-based mobile)
mobile: {names: 28px, max_line: 50ch, tap_target: 44px}
interactions: {none}
scroll: enabled
```

## 3. Template-to-System Assignment

Each template inherits the system profile of its direction. Assignment logic:

1. Check template `style` property.
2. Match against direction styles (see mapping table in TEMPLATE-SPECIFIC-CREATIVE-DIRECTIONS.md).
3. If `style` is `unknown` (103 templates), assign based on traits, palette, font, layout.
4. If multiple directions possible, choose primary (first in table).
5. Document assignment in template metadata.

### Unknown Style Assignment (103 templates)

For templates with `style: unknown`:

- Analyze `traits` array for keywords (floral, vintage, luxury, etc.).
- Check `palette` name for known patterns (swanGarden, starryNight, etc.).
- Check `font` for Cormorant/Jost usage.
- Check `layout` for composition clues (editorial-split, minimal-type, etc.).
- Assign most likely direction; document rationale in `audit-report.md`.
- Re-verify after first visual inspection.

### Direction Consistency Within Family

- All templates sharing a family seed should share direction.
- Individual template variations (layout, photo) are fine.
- Film family: same direction for all variations of that family.

## 4. Visual System Checks

### For Every Template

- [ ] Direction assigned (no template has `unknown` without assignment).
- [ ] Palette matches implementation (colors in CSS match direction spec).
- [ ] Materials implemented (primary + secondary as specified).
- [ ] Fonts used match direction spec (Cormorant/Jost or per direction).
- [ ] Opening experience matches direction spec.
- [ ] 3D scene matches direction spec (or correct fallback).
- [ ] Video integration matches direction spec (26 templates have video).
- [ ] Mobile composition follows direction mobile rules.
- [ ] Interactions match direction spec.
- [ ] Scroll behavior matches direction spec.
- [ ] Contrast ≥ 4.5:1 for normal text.
- [ ] Uzbek characters (O‘, G‘) render correctly if template uses them.
- [ ] Skip button works.
- [ ] Reduced-motion fallback works.
- [ ] Screenshot matches intended design at 390px and 1440px.

### For Every Direction

- [ ] Palette has 2–3 colors (primary + 1–2 secondary).
- [ ] Materials are CSS-based, not decorative images.
- [ ] Fonts support required glyphs (including O‘, G‘).
- [ ] Opening experience is one of 10 valid IDs.
- [ ] 3D type is valid (book, envelope, none, or fallback).
- [ ] Mobile rules are documented and tested.
- [ ] Interactions are intuitive and accessible.
- [ ] Scroll behavior is appropriate for template content.
- [ ] Direction has at least 1 template assigned (except unused concepts).

## 5. System Updates

### Adding a New Direction

1. Define direction profile (all fields above).
2. Add direction to mapping table in TEMPLATE-SPECIFIC-CREATIVE-DIRECTIONS.md.
3. Assign direction to existing templates or mark as new concept.
4. Update AGENTS.md with new skill if needed.
5. Run template audit scripts to verify assignment.
6. Test at 390px and 1440px.
7. Commit and push.

### Modifying a Direction

1. Change profile fields in documentation.
2. Update template implementations to match.
3. Run audit scripts.
4. Verify no template breaks visual standards.
5. Commit and push.

### Deprecating a Direction

1. Move templates to new direction.
2. Update all template metadata.
3. Remove from active direction list.
4. Keep in historical records (for reference).
5. Commit and push.

## 6. Quality Metrics

| Metric | Target | Measurement |
|--------|--------|-------------|
| Templates with direction assigned | 100% | Audit script count |
| Palettes with 2–3 colors | 100% | CSS color count |
| Textures are CSS not images | 100% | Audit check |
| Fonts support O‘, G‘ | 100% | Character test |
| Openings use valid experience IDs | 100% | Experience count |
| Mobile compositions tested | 100% | Viewport count |
| Contrast ≥ 4.5:1 | 100% | Lighthouse audit |
| Skip button works | 100% | Manual test |
| Reduced motion respected | 100% | Media query test |

## 7. Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | 2026-12-21 | Initial release with 22 directions and system profiles. |

## 8. Governance

- **System owner**: Creative Technology Director.
- **Template assignment**: Done by template seed, verified by QA.
- **Direction modifications**: Proposed by skill, approved by director.
- **New direction**: Proposed by product, approved by director and QA.
- **Documentation**: Updated whenever implementation changes.
- **Versioning**: Minor version for direction additions, major for system overhaul.
