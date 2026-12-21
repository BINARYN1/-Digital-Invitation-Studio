# Interactive Maps & Location Experience

Date: 2026-12-21
Project: Digital Invitation Studio

## 1. Location Architecture

### Existing System

- `EventVenue` type in `src/lib/types.ts`.
- `venueMapUrl()` and `venueDirectionsUrl()` in `src/lib/event-timeline.ts`.
- `safeUrl()` in `src/lib/safeUrl.ts` for URL validation.

### New Module

- `src/lib/location-map.ts` — Location & map experience engine.

## 2. Venue Configuration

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

## 3. Guest Experience

### Available Actions

| Action | Description |
|--------|-------------|
| View location | Open map view of venue |
| Open in maps | Open in native maps app |
| Copy address | Copy address to clipboard |
| Navigation link | Turn-by-turn directions |

## 4. Map Providers

### Supported Providers

| Provider | Name | No API Key Required |
|----------|------|-------------------|
| google | Google Maps | Yes (URL-based) |
| openstreetmap | OpenStreetMap | Yes (URL-based) |
| apple | Apple Maps | Yes (URL-based) |

## 5. Privacy

### Rules

- Do not expose private location information from unpublished invitations.
- Only published invitations show full location details.
- Unpublished invitations show only name and address (no coordinates, no notes).

## 6. Responsive Layout

### Mobile

- No horizontal overflow.
- Stacked layout for location sections.
- Touch-friendly buttons.
- Full-width map embeds.

### Desktop

- Side-by-side layout where appropriate.
- Embedded map with reasonable size.

## 7. Failure States

### Invalid Coordinates

- Latitude must be -90 to 90.
- Longitude must be -180 to 180.
- NaN values rejected.
- Missing coordinates fall back to address search.

### Unavailable Map Services

- If map URL is invalid, fall back to address search.
- If no address, show error message.
- Clear error messages for users.

## 8. Implementation

### Files

- `src/lib/location-map.ts` — Location & map experience engine.

### API

```typescript
// Create venue config
createVenueConfig(venue: EventVenue, provider?: MapProvider): VenueConfig

// Validate coordinates
validateCoordinates(lat?: number, lng?: number): CoordinateValidation

// Validate map URL
validateMapUrl(url?: string): { valid: boolean; safeUrl: string | null }

// Get location view URL
getLocationViewUrl(venue: EventVenue, provider?: MapProvider): string | null

// Get open in maps URL
getOpenInMapsUrl(venue: EventVenue, provider?: MapProvider): string | null

// Get navigation URL
getNavigationUrl(venue: EventVenue, provider?: MapProvider): string | null

// Get map embed URL
getMapEmbedUrl(venue: EventVenue, provider?: MapProvider): string | null

// Get copyable address
getCopyableAddress(venue: EventVenue): string

// Detect best provider
detectMapProvider(): MapProvider

// Check if location should be exposed
shouldExposeLocation(isPublished: boolean): boolean

// Sanitize venue for public
sanitizeVenueForPublic(venue: EventVenue, isPublished: boolean): EventVenue

// Get location failure state
getLocationFailureState(venue: EventVenue): LocationFailureState

// Verify URL
verifyUrl(url: string | null): { valid: boolean; url: string | null }

// Get all location URLs
getAllLocationUrls(venue: EventVenue, provider?: MapProvider): { view, openInMaps, navigation, embed, copyableAddress }
```

## 9. Important Notes

- **Do not invent API keys.** Use URL-based providers.
- **Do not expose private location info.** Only published invitations.
- **Do not claim map features work** unless verified.
- **Do not use providers requiring authentication.**

## 10. Release Checklist

- [ ] Location module implemented.
- [ ] Venue configuration works.
- [ ] All guest actions work.
- [ ] All providers work.
- [ ] Privacy enforced.
- [ ] Responsive layout works.
- [ ] Failure states handled.
- [ ] All URLs verified.