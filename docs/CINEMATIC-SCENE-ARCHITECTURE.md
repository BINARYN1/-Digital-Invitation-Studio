# Cinematic Scene Architecture

Date: 2026-12-21
Project: Digital Invitation Studio

## 1. Scene System Overview

Each invitation may contain multiple scenes, each with a specific purpose.

### Available Scene Types

| Scene Kind | Description | Templates Using |
|------------|-------------|-----------------|
| `book` | 3D book opening, page reveal | `video-wedding-1-garden`, `video-wedding-1-arch` |
| `envelope` | Envelope opening, card reveal | `video-wedding-2-overlay`, `video-wedding-2-letterpress`, royal-palace, wax-stationery |
| `curtain` | Curtain reveal, theatrical | dark-romance, editorial, cinematic |
| `floral` | Floral composition reveal | four-seasons, hand-painted, pressed-flowers |
| `garden` | Garden/landscape reveal | specific botanical templates |
| `plain` | Simple transition, minimal | minimal, some editorial |
| `grain` | Textured surface transition | some luxury styles |

### Scene Rules

- Not every template uses all scenes.
- Each scene has one primary purpose.
- Scenes transition in a meaningful order.
- Mobile scenes are simplified.
- No scene hides critical event information.

## 2. Scene Transitions

### Transition Principles

- **Layered reveals**: Later content emerges after earlier content.
- **Mask transitions**: Content shape reveals next scene.
- **Typography choreography**: Type enters in visual hierarchy order.
- **Image movement**: Photos move to new position/orientation.
- **Controlled parallax**: Layers move at different speeds.
- **Background transitions**: Color or texture shifts between scenes.

### Transition Types Already Implemented

| Type | Description | Used In |
|------|-------------|---------|
| Curtain reveal | Vertical curtains part to reveal | dark-romance, royal-palace |
| Envelope open | Flap opens, card emerges | envelope family, wax-stationery |
| 3D book page | Book opens, first page visible | video-wedding families |
| Floral bloom | Flowers part, typography center | four-seasons, pressed-flowers |
| Editorial slide | Type slides in on grid | editorial, shapes-editorial |
| Minimal shift | Simple translate + resize | minimal, plain |

## 3. Introductory Scene

### Purpose

First scene guest sees after clicking invitation link.

### Components

- Opening experience (envelope, book, curtain, etc.).
- Initial video poster if template uses video.
- Primary visual anchor (photography, illustration, or solid color).
- Call-to-action to proceed (implicit: wait for opening).

### Templates with Introductory Scene

| Template Family | Scene Type | Notes |
|-----------------|------------|-------|
| luxury-packaging | envelope | full open, then card |
| uzbek-heritage | envelope | cultural motif during open |
| dark-romance | curtain | theatrical reveal |
| four-seasons | floral | bloom animation |
| hand-painted | floral | artistic stroke |
| shapes-editorial | editorial | grid entry |
| typography-first | minimal | type-only |
| wax-stationery | envelope | wax seal reveal |
| royal-palace | envelope | ceremonial |
| pressed-flowers | floral | arch reveal |
| other | varies | base experience |

### Mobile Simplification

- Skip complex 3D on mobile.
- Use 2D curtain or minimal shift.
- Preserve key visual anchor.
- Touch target for "skip" button.

## 4. Opening Scene

### Purpose

Scene after introductory reveal, shows main invitation content.

### Components

- Main photography or illustration.
- Names and event title (typography choreography).
- Primary video if template uses video opening.
- Key design elements (ornaments, borders, accents).

### Templates with Opening Scene

| Template Family | Content Type | Video? |
|-----------------|--------------|---------|
| luxury-packaging | layered card | no (static) |
| uzbek-heritage | cultural layout | no |
| dark-romance | cinematic | 1 video |
| four-seasons | botanical imagery | no |
| hand-painted | artistic | no |
| shapes-editorial | editorial layout | no |
| typography-first | type-focused | no |
| wax-stationery | envelope interior | no |
| royal-palace | royal imagery | no |
| pressed-flowers | flower arrangement | no |
| other | varies | varies |

### Mobile Simplification

- Single column layout.
- Larger touch targets.
- Scroll-based content reveal if needed.
- Reduced animations.

## 5. Main Invitation Scene

### Purpose

Primary content scene, core event information.

### Components

- All event details (names, date, time, venue).
- RSVP form (if enabled).
- Music player (if configured).
- Gallery section (if configured).

### Mobile Considerations

- Collapsible sections.
- Vertical scroll only.
- Tap to expand/collapse.
- Priority: names > date > venue > RSVP > music > gallery.

## 6. Event Information Scene

### Purpose

Secondary scene showing venue, accommodation, or additional details.

### Components

- Map or address.
- Accommodation information.
- Dress code (if any).
- Registry information.
- Photo gallery.

### Mobile Simplification

- Full address on tap.
- Map link opens external app.
- Collapsible sections.
- Priority order: address > dress code > registry > gallery.

## 7. Gallery Scene

### Purpose

Guest messages, photos, or memories gallery.

### Components

- Guest messages with avatars.
- Photo uploads or gallery.
- RSVP responses visualization.

### Mobile Handling

- Card view, 1–2 columns.
- Swipe to navigate.
- Tap to view full message.
- Empty state: "No messages yet."

## 8. Closing Scene

### Purpose

Final scene, thank you or next steps.

### Components

- Thank you message.
- Social sharing links.
- Related events.
- Contact information.

### Mobile

- Bottom tap area.
- Large touch targets.
- Share sheet activation.

## 9. Scene Transition Rules

### Always Provide

- Visual feedback when scene changes.
- "Skip" button after ~800ms delay.
- Accessible path to skip all animation.
- Content visible without waiting for animation.

### Per Scene Pair

| From → To | Transition Type | Mobile |
|-----------|----------------|--------|
| introductory → opening | experience-specific | simplified |
| opening → event | content shift | collapsible |
| event → gallery | overlay or dismiss | dismiss |
| gallery → closing | fade or slide | slide |
| any → skipped | instant | instant |

### Skip Behavior

- `.sequence-skip` appears after opening start.
- Repeated clicks advance through scenes.
- `.opener__skip` for 3D openers.
- `.reveal__skip` for 2D reveals.
- Skip is persistent (remembered across reload).

## 10. Video Scene Integration

### When Template Uses Video

- Video becomes part of opening scene.
- Poster frame shown before playback.
- Video pauses after reading phase (not auto-loop).
- Video never appears at bottom as separate section.
- Video cropping respects template composition.

### Video-Only Templates

26 templates with explicit video configs:

| Family | Video Role | Scene | Poster |
|--------|-----------|-------|--------|
| Swann Garden (1) | background/atmosphere | opening hero | first frame |
| Starry Night (2) | celestial backdrop | opening hero | first frame |
| Ivory Botanical (3) | subtle motion | minimal-type | first frame |
| Other families | varies | varies | varies |

### Rules

- Every video has assigned template.
- Every video has defined role.
- Every video has correct scene.
- Every video has suitable poster.
- Correct cropping for template.
- Correct layering (not bottom duplicate).
- Correct responsive behavior.
- No unrelated footage.
- No duplicate playback.

## 11. Mobile Scene Design

### General Rules

- Portrait composition only.
- Simplify 3D to 2D equivalents.
- Hide expensive effects (particles, complex shaders).
- Provide fallback for every animated element.
- Keep all important information readable.

### Scene Order on Mobile

1. Simplified intro (2D only).
2. Main content, single column.
3. Event details, collapsible.
4. Gallery, card view.
5. Closing, large tap targets.

### Touch Interactions

- Tap to skip animation.
- Swipe to dismiss gallery.
- Pinch to zoom images (if applicable).
- No hover-only interactions.

### Performance

- Lazy load scenes not immediately visible.
- Limit DOM nodes per scene (< 50).
- Use CSS instead of canvas where possible.
- Respect `prefers-reduced-motion`.

## 12. Quality Control per Scene

For every scene in every template:

- [ ] Scene renders on first open.
- [ ] Transition completes without error.
- [ ] Skip button works.
- [ ] Content visible without waiting.
- [ ] Mobile layout correct.
- [ ] Reduced-motion fallback works.
- [ ] No layout shift after scene.
- [ ] Text readable at all sizes.
- [ ] Video (if applicable) plays and pauses correctly.
- [ ] Screenshot matches intended design at 390px and 1440px.
