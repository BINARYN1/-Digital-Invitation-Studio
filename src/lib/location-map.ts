/**
 * Interactive Maps & Location Experience for Digital Invitation Studio.
 *
 * Provides:
 * - Venue configuration (name, address, coordinates, directions, map provider link).
 * - Guest experience: view location, open in maps, copy address, navigation link.
 * - Map providers: Google Maps, OpenStreetMap (no invented API keys).
 * - Privacy: no private location exposure from unpublished invitations.
 * - Responsive layout: works on mobile without horizontal overflow.
 * - Failure states: invalid coordinates, unavailable map services.
 */

import type { EventVenue } from './types';
import { safeUrl } from './safeUrl';

// ---------- Map Provider Types ----------

export type MapProvider = 'google' | 'openstreetmap' | 'apple';

export interface MapProviderConfig {
  name: string;
  baseUrl: string;
  searchUrl: (query: string) => string;
  directionsUrl: (lat: number, lng: number) => string;
  embedUrl?: (lat: number, lng: number) => string;
}

export const MAP_PROVIDERS: Record<MapProvider, MapProviderConfig> = {
  google: {
    name: 'Google Maps',
    baseUrl: 'https://www.google.com/maps',
    searchUrl: (query: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`,
    directionsUrl: (lat: number, lng: number) => `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`,
    embedUrl: (lat: number, lng: number) => `https://www.google.com/maps?q=${lat},${lng}&z=15&output=embed`,
  },
  openstreetmap: {
    name: 'OpenStreetMap',
    baseUrl: 'https://www.openstreetmap.org',
    searchUrl: (query: string) => `https://www.openstreetmap.org/search?query=${encodeURIComponent(query)}`,
    directionsUrl: (lat: number, lng: number) => `https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=;${lat},${lng}`,
    embedUrl: (lat: number, lng: number) => `https://www.openstreetmap.org/export/embed.html?bbox=${lng - 0.01},${lat - 0.01},${lng + 0.01},${lat + 0.01}&layer=mapnik&marker=${lat},${lng}`,
  },
  apple: {
    name: 'Apple Maps',
    baseUrl: 'https://maps.apple.com',
    searchUrl: (query: string) => `https://maps.apple.com/?q=${encodeURIComponent(query)}`,
    directionsUrl: (lat: number, lng: number) => `https://maps.apple.com/?daddr=${lat},${lng}`,
  },
};

// ---------- Venue Configuration ----------

export interface VenueConfig {
  name: string;
  address: string;
  lat?: number;
  lng?: number;
  mapUrl?: string;
  directions?: string;
  provider: MapProvider;
}

/**
 * Create a venue configuration from EventVenue.
 */
export function createVenueConfig(venue: EventVenue, provider: MapProvider = 'google'): VenueConfig {
  return {
    name: venue.name || '',
    address: venue.address || '',
    lat: venue.lat,
    lng: venue.lng,
    mapUrl: venue.mapUrl,
    directions: venue.notes,
    provider,
  };
}

// ---------- Validation ----------

export interface CoordinateValidation {
  valid: boolean;
  errors: string[];
}

/**
 * Validate coordinates.
 */
export function validateCoordinates(lat?: number, lng?: number): CoordinateValidation {
  const errors: string[] = [];

  if (lat === undefined && lng === undefined) {
    // No coordinates — that's OK, we can use address
    return { valid: true, errors: [] };
  }

  if (lat === undefined || lng === undefined) {
    errors.push('Ikkala koordinata (lat, lng) kerak');
    return { valid: false, errors };
  }

  if (typeof lat !== 'number' || typeof lng !== 'number') {
    errors.push('Koordinatalar raqam bo\'lishi kerak');
    return { valid: false, errors };
  }

  if (isNaN(lat) || isNaN(lng)) {
    errors.push('Koordinatalar noto\'g\'ri (NaN)');
    return { valid: false, errors };
  }

  if (lat < -90 || lat > 90) {
    errors.push('Latitude -90 dan 90 gacha bo\'lishi kerak');
  }

  if (lng < -180 || lng > 180) {
    errors.push('Longitude -180 dan 180 gacha bo\'lishi kerak');
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Validate a map URL.
 */
export function validateMapUrl(url?: string): { valid: boolean; safeUrl: string | null } {
  if (!url) return { valid: true, safeUrl: null };
  const safe = safeUrl(url, 'link');
  return { valid: safe !== null, safeUrl: safe };
}

// ---------- Guest Experience URLs ----------

/**
 * Get the "view location" URL for a venue.
 */
export function getLocationViewUrl(venue: EventVenue, provider: MapProvider = 'google'): string | null {
  // Prefer explicit map URL
  if (venue.mapUrl) {
    const safe = safeUrl(venue.mapUrl, 'link');
    if (safe) return safe;
  }

  const config = MAP_PROVIDERS[provider];

  // Use coordinates if available
  if (typeof venue.lat === 'number' && typeof venue.lng === 'number') {
    const coordValidation = validateCoordinates(venue.lat, venue.lng);
    if (coordValidation.valid) {
      return config.searchUrl(`${venue.lat},${venue.lng}`);
    }
  }

  // Fall back to address search
  const query = [venue.name, venue.address].filter(Boolean).join(' ').trim();
  if (query) {
    return config.searchUrl(query);
  }

  return null;
}

/**
 * Get the "open in maps" URL (opens native maps app on mobile).
 */
export function getOpenInMapsUrl(venue: EventVenue, provider: MapProvider = 'google'): string | null {
  const config = MAP_PROVIDERS[provider];

  if (typeof venue.lat === 'number' && typeof venue.lng === 'number') {
    const coordValidation = validateCoordinates(venue.lat, venue.lng);
    if (coordValidation.valid) {
      return config.directionsUrl(venue.lat, venue.lng);
    }
  }

  // Fall back to address
  const query = [venue.name, venue.address].filter(Boolean).join(' ').trim();
  if (query) {
    return config.searchUrl(query);
  }

  return null;
}

/**
 * Get the "navigation" URL (turn-by-turn directions).
 */
export function getNavigationUrl(venue: EventVenue, provider: MapProvider = 'google'): string | null {
  const config = MAP_PROVIDERS[provider];

  if (typeof venue.lat === 'number' && typeof venue.lng === 'number') {
    const coordValidation = validateCoordinates(venue.lat, venue.lng);
    if (coordValidation.valid) {
      return config.directionsUrl(venue.lat, venue.lng);
    }
  }

  // Fall back to address search
  const query = [venue.name, venue.address].filter(Boolean).join(' ').trim();
  if (query) {
    return config.searchUrl(query);
  }

  return null;
}

/**
 * Get the embed URL for an inline map.
 */
export function getMapEmbedUrl(venue: EventVenue, provider: MapProvider = 'google'): string | null {
  const config = MAP_PROVIDERS[provider];

  if (!config.embedUrl) return null;

  if (typeof venue.lat === 'number' && typeof venue.lng === 'number') {
    const coordValidation = validateCoordinates(venue.lat, venue.lng);
    if (coordValidation.valid) {
      return config.embedUrl(venue.lat, venue.lng);
    }
  }

  return null;
}

/**
 * Get a copyable address string.
 */
export function getCopyableAddress(venue: EventVenue): string {
  const parts = [venue.name, venue.address, venue.notes].filter(Boolean);
  return parts.join(', ');
}

/**
 * Detect the best map provider for the user's platform.
 */
export function detectMapProvider(): MapProvider {
  if (typeof navigator === 'undefined') return 'google';

  const ua = navigator.userAgent.toLowerCase();

  // iOS → Apple Maps
  if (/iphone|ipad|ipod/.test(ua)) return 'apple';

  // Android → Google Maps
  if (/android/.test(ua)) return 'google';

  // Default → Google Maps
  return 'google';
}

// ---------- Privacy ----------

/**
 * Check if location information should be exposed.
 * Only published invitations should show location.
 */
export function shouldExposeLocation(isPublished: boolean): boolean {
  return isPublished;
}

/**
 * Sanitize venue data for public display.
 * Removes private notes if not published.
 */
export function sanitizeVenueForPublic(venue: EventVenue, isPublished: boolean): EventVenue {
  if (isPublished) return venue;

  // For unpublished, only show name and address (no coordinates, no notes)
  return {
    id: venue.id,
    name: venue.name,
    address: venue.address,
  };
}

// ---------- Failure States ----------

export interface LocationFailureState {
  hasValidCoordinates: boolean;
  hasValidMapUrl: boolean;
  hasAddress: boolean;
  canShowMap: boolean;
  canOpenInMaps: boolean;
  canCopyAddress: boolean;
  errorMessage?: string;
}

/**
 * Determine the failure state for a venue location.
 */
export function getLocationFailureState(venue: EventVenue): LocationFailureState {
  const coordValidation = validateCoordinates(venue.lat, venue.lng);
  const mapUrlValidation = validateMapUrl(venue.mapUrl);

  const hasValidCoordinates = coordValidation.valid && venue.lat !== undefined && venue.lng !== undefined;
  const hasValidMapUrl = mapUrlValidation.valid && mapUrlValidation.safeUrl !== null;
  const hasAddress = !!(venue.name || venue.address);

  const canShowMap = hasValidCoordinates || hasValidMapUrl;
  const canOpenInMaps = hasValidCoordinates || hasValidMapUrl || hasAddress;
  const canCopyAddress = hasAddress;

  let errorMessage: string | undefined;
  if (!canOpenInMaps) {
    errorMessage = 'Manzil ma\'lumotlari mavjud emas';
  } else if (!hasValidCoordinates && !hasValidMapUrl) {
    errorMessage = 'Koordinatalar mavjud emas, manzil bo\'yicha qidiriladi';
  }

  return {
    hasValidCoordinates,
    hasValidMapUrl,
    hasAddress,
    canShowMap,
    canOpenInMaps,
    canCopyAddress,
    errorMessage,
  };
}

// ---------- URL Verification ----------

/**
 * Verify that a generated URL is valid.
 */
export function verifyUrl(url: string | null): { valid: boolean; url: string | null } {
  if (!url) return { valid: false, url: null };

  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return { valid: false, url: null };
    }
    return { valid: true, url };
  } catch {
    return { valid: false, url: null };
  }
}

/**
 * Get all location URLs for a venue (for testing).
 */
export function getAllLocationUrls(venue: EventVenue, provider: MapProvider = 'google'): {
  view: string | null;
  openInMaps: string | null;
  navigation: string | null;
  embed: string | null;
  copyableAddress: string;
} {
  return {
    view: getLocationViewUrl(venue, provider),
    openInMaps: getOpenInMapsUrl(venue, provider),
    navigation: getNavigationUrl(venue, provider),
    embed: getMapEmbedUrl(venue, provider),
    copyableAddress: getCopyableAddress(venue),
  };
}
