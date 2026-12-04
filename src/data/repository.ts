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
import { snapToNearestBuilding, nearestSafeZone, type Coords } from '@/utils/geo';
import { BUILDINGS, SAFE_ZONES, type Building, type SafeZone } from './campus';
import { mockRepository } from './mockRepository';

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
  dismissMatch(id: string, reasons: string[]): Promise<void>;
  submitOwnerCheck(matchId: string, answer: string, extraPhotoUri?: string): Promise<void>;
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

/** Snaps a GPS fix to the nearest campus building within 150 m, or null. */
export function detectBuilding(coords: Coords): Building | null {
  return snapToNearestBuilding(coords, BUILDINGS);
}
