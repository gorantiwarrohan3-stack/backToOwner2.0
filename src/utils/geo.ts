import type { Building, SafeZone } from '@/data/campus';

export interface Coords {
  latitude: number;
  longitude: number;
}

/** Buildings farther than this from the GPS fix are not auto-selected (PRD T1-4). */
export const SNAP_RADIUS_METERS = 150;

const EARTH_RADIUS_M = 6371000;
const toRad = (deg: number) => (deg * Math.PI) / 180;

/** Haversine straight-line distance in meters. */
export function distanceMeters(a: Coords, b: Coords): number {
  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.latitude)) * Math.cos(toRad(b.latitude)) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Nearest building within `maxMeters` of the point, or null when none is close enough. */
export function snapToNearestBuilding(
  point: Coords,
  buildings: readonly Building[],
  maxMeters: number = SNAP_RADIUS_METERS,
): Building | null {
  let best: Building | null = null;
  let bestDistance = Infinity;
  for (const b of buildings) {
    const d = distanceMeters(point, b);
    if (d <= maxMeters && d < bestDistance) {
      best = b;
      bestDistance = d;
    }
  }
  return best;
}

/** Walking speed used for estimates (PRD T2-5): about 80 m per minute. */
export const WALK_METERS_PER_MIN = 80;

/** Whole minutes to walk a straight-line distance, never less than 1. */
export function walkMinutes(meters: number): number {
  return Math.max(1, Math.round(meters / WALK_METERS_PER_MIN));
}

/** The building's own Safe Zone if it has one, otherwise the closest Safe Zone. */
export function nearestSafeZone(
  building: Coords & { safeZoneId?: string },
  safeZones: readonly SafeZone[],
): SafeZone | undefined {
  const own = safeZones.find((z) => z.id === building.safeZoneId);
  if (own) return own;
  return [...safeZones].sort(
    (a, b) => distanceMeters(building, a) - distanceMeters(building, b),
  )[0];
}
