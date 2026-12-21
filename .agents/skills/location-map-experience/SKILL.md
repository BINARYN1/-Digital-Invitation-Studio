---
name: location-map-experience
description: Interactive maps and location experience for Digital Invitation Studio. Covers location architecture, venue configuration, guest experience, map providers, privacy, responsive layout, failure states, and testing.
---

# Interactive Maps & Location Experience

## Purpose

Use this skill to verify and improve the location and map experience for Digital Invitation Studio. Covers venue configuration, guest experience, map providers, privacy, responsive layout, failure states, and testing.

## When to use

- Improving location or map features.
- Before a production release.
- When a bug is reported about maps.
- When adding new map providers.
- When reviewing privacy or responsive design.

## Location Architecture

### Existing System

- `EventVenue` type in `src/lib/types.ts`.
- `venueMapUrl()` and `venueDirectionsUrl()` in `src/lib/event-timeline.ts`.
- `safeUrl()` in `src/lib/safeUrl.ts` for URL validation.

### New Module

- `src/lib/location-map.ts` — Location & map experience engine.

## Venue Configuration

### Supported Fields

| Field | Type | Description |
|-------|------|-------------|
| name | string | Venue name |
| address | string | Full address |
| lat | number | Latitude (-90 to 90) |
| lng | number | Longitude (-180 to 180) |
| mapUrl | string | Safe https map URL override |
| directions | string | Additional directions/notes |
| provider | MapProvider | google, openstreetmap, apple |

## Guest Experience

### Available Actions

| Action | Description |
|--------|-------------|
| View location | Open map view of venue |
| Open in maps | Open in native maps app |
| Copy address | Copy address to clipboard |
| Navigation link | Turn-by-turn directions |

## Map Providers

### Supported Providers

| Provider | Name | No API Key Required |
|----------|------|-------------------|
| google | Google Maps | Yes (URL-based) |
| openstreetmap | OpenStreetMap | Yes (URL-based) |
| apple | Apple Maps | Yes (URL-based) |

### Do Not

- Invent API keys.
- Use providers requiring authentication.
- Embed maps without proper attribution.

## Privacy

### Rules

- Do not expose private location information from unpublished invitations.
- Only published invitations show full location details.
- Unpublished invitations show only name and address (no coordinates, no notes).

## Responsive Layout

### Mobile

- No horizontal overflow.
- Stacked layout for location sections.
- Touch-friendly buttons.
- Full-width map embeds.

### Desktop

- Side-by-side layout where appropriate.
- Embedded map with reasonable size.

## Failure States

### Invalid Coordinates

- Latitude must be -90 to 90.
- Longitude must be -180 to 180.
- NaN values rejected.
- Missing coordinates fall back to address search.

### Unavailable Map Services

- If map URL is invalid, fall back to address search.
- If no address, show error message.
- Clear error messages for users.

## Testing

### Test Cases

1. **Valid coordinates**: All URLs generated correctly.
2. **Invalid latitude**: Error returned.
3. **Invalid longitude**: Error returned.
4. **NaN coordinates**: Error returned.
5. **Missing coordinates**: Fall back to address.
6. **Valid map URL**: URL returned.
7. **Invalid map URL**: Null returned.
8. **No address**: Error message shown.
9. **Copy address**: Address string returned.
10. **Embed URL**: Generated when coordinates available.
11. **Privacy**: Unpublished venues sanitized.
12. **Provider detection**: Correct provider for platform.

### Verification Checklist

- [ ] Venue configuration works.
- [ ] View location URL generated.
- [ ] Open in maps URL generated.
- [ ] Navigation URL generated.
- [ ] Copy address works.
- [ ] Map embed works.
- [ ] Invalid coordinates handled.
- [ ] Invalid map URL handled.
- [ ] No address handled.
- [ ] Privacy enforced.
- [ ] Responsive layout works.
- [ ] All providers work.
- [ ] All URLs verified.

## Implementation Files

- `src/lib/location-map.ts` — Location & map experience engine.
- `src/lib/event-timeline.ts` — Venue map URL functions.
- `src/lib/safeUrl.ts` — URL validation.

## Related Skills

- `event-timeline-schedule`: Venue integration.
- `responsive-quality-assurance`: Location responsive design.
- `production-product-qa`: Location verification gate.
- `production-release-engineering`: Location deployment.

## Important Notes

- **Do not invent API keys.** Use URL-based providers.
- **Do not expose private location info.** Only published invitations.
- **Do not claim map features work** unless verified.
- **Do not use providers requiring authentication.**

## Release Checklist

- [ ] Location module implemented.
- [ ] Venue configuration works.
- [ ] All guest actions work.
- [ ] All providers work.
- [ ] Privacy enforced.
- [ ] Responsive layout works.
- [ ] Failure states handled.
- [ ] All URLs verified.