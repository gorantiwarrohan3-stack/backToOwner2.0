import type {
  AiTag,
  Category,
  ChatMessage,
  ChatThread,
  Item,
  ItemDraft,
  ItemFilter,
  Match,
  MatchCheckResult,
} from '@/types';
import { placeLabel } from '@/utils/place';
import {
  distanceMeters,
  snapToNearestBuilding,
  nearestSafeZone,
  walkMinutes,
  type Coords,
} from '@/utils/geo';
import { BUILDINGS, DEFAULT_REGION, SAFE_ZONES, type Building, type SafeZone } from './campus';
import { mockRepository } from './mockRepository';
import { HERO_MATCH_ID } from './seed';

/** The hero demo match behind the Home banner, the bell and the lock-screen alert. */
export const DEMO_MATCH_ID = HERO_MATCH_ID;

/**
 * The only way screens read or write data. Swap the implementation at the bottom of this
 * file to move from in-memory mocks to a real backend; no screen should need to change.
 */
export interface Repository {
  listItems(filter?: ItemFilter): Promise<Item[]>;
  getItem(id: string): Promise<Item | undefined>;
  createItem(draft: ItemDraft): Promise<Item>;
  closeItem(id: string): Promise<void>;

  listMatches(): Promise<Match[]>;
  getMatch(id: string): Promise<Match | undefined>;
  /** new -> verifying. No-op from any other status. */
  beginVerification(id: string): Promise<void>;
  /** new | verifying -> dismissed. No-op from any other status. */
  dismissMatch(id: string, reasons: string[]): Promise<void>;
  /** new | verifying -> chatting, and seeds the thread (questions first). No-op otherwise. */
  submitOwnerCheck(
    matchId: string,
    answer: string,
    extraPhotoUri?: string,
    questions?: string[],
    dontRemember?: boolean,
  ): Promise<void>;
  setPickup(matchId: string, safeZoneId: string, timeISO: string): Promise<Match>;
  closeMatch(matchId: string): Promise<void>;

  listThreads(): Promise<ChatThread[]>;
  listMessages(matchId: string): Promise<ChatMessage[]>;
  sendMessage(matchId: string, text: string): Promise<ChatMessage>;
  markThreadRead(matchId: string): Promise<void>;

  /** Mock AI. */
  suggestTags(photoUri: string | undefined, category?: Category): Promise<AiTag[]>;
  runMatchCheck(newItem: Item): Promise<MatchCheckResult>;

  resetDemo(): Promise<void>;

  /** Notifies when any data changes. Returns an unsubscribe function. */
  subscribe(listener: () => void): () => void;
}

// TODO(backend): replace `mockRepository` with an API-backed Repository implementation.
export const repository: Repository = mockRepository;

/** Display helper so screens never import campus data directly. */
export function buildingName(id: string): string {
  return BUILDINGS.find((b) => b.id === id)?.name ?? '';
}

export type { Building, SafeZone };

export function listBuildings(): readonly Building[] {
  return BUILDINGS;
}

export function listSafeZones(): readonly SafeZone[] {
  return SAFE_ZONES;
}

export { DEFAULT_REGION };

export function getBuilding(id: string | undefined): Building | undefined {
  return BUILDINGS.find((b) => b.id === id);
}

export function getSafeZone(id: string | undefined): SafeZone | undefined {
  return SAFE_ZONES.find((z) => z.id === id);
}

/** Safe Zone offered for a building: its own desk, else the closest one. */
export function safeZoneForBuilding(buildingId: string | undefined): SafeZone | undefined {
  const b = getBuilding(buildingId);
  return b ? nearestSafeZone(b, SAFE_ZONES) : undefined;
}

/** Safe Zone for a building, or the closest one to a custom pin. */
export function safeZoneForLocation(loc: {
  buildingId?: string;
  pin?: Coords;
}): SafeZone | undefined {
  if (loc.buildingId) return safeZoneForBuilding(loc.buildingId);
  return loc.pin ? nearestSafeZone(loc.pin, SAFE_ZONES) : undefined;
}

export interface SafeZoneChoice {
  zone: SafeZone;
  /** Approximate walk from the building or pin, from straight-line distance. */
  minutes: number;
}

/** Whole walking minutes to a desk: from the user's location when known, else the static value. */
export function safeZoneWalkMinutes(zone: SafeZone, user?: Coords | null): number {
  return user ? walkMinutes(distanceMeters(user, zone)) : zone.staticWalkMin;
}

/** All Safe Zones, nearest first, with walking minutes from the given location. */
export function safeZoneChoices(loc: { buildingId?: string; pin?: Coords }): SafeZoneChoice[] {
  const from = getBuilding(loc.buildingId) ?? loc.pin;
  const list = SAFE_ZONES.map((zone) => ({
    zone,
    meters: from ? distanceMeters(from, zone) : 0,
  }));
  return list
    .sort((a, b) => a.meters - b.meters)
    .map(({ zone, meters }) => ({ zone, minutes: walkMinutes(meters) }));
}

/** "Gordon Library · 2nd fl", or "Pinned location" for a custom pin (no building name). */
export function itemPlaceLabel(loc: { buildingId?: string; floor?: string; pin?: Coords }): string {
  const name = buildingName(loc.buildingId ?? '');
  if (name) return placeLabel(name, loc.floor);
  return loc.pin ? PINNED_LOCATION : '';
}

export const PINNED_LOCATION = 'Pinned location';

/** Snaps a GPS fix to the nearest campus building within 150 m, or null. */
export function detectBuilding(coords: Coords): Building | null {
  return snapToNearestBuilding(coords, BUILDINGS);
}
