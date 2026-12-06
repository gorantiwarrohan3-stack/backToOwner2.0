import type { Category, Item, ItemStatus } from '@/types';

export type MapStatusFilter = 'all' | ItemStatus | 'safezones';

export interface MapFilter {
  status: MapStatusFilter;
  category?: Category;
}

export interface BuildingGroup {
  /** Building id, or `pin:<itemId>` for an item with a custom pin. */
  id: string;
  /** Absent for custom pins: they have no building. */
  buildingId?: string;
  pin?: { latitude: number; longitude: number };
  /** Found wins when a building has both, so the pin shows the check shape. */
  kind: ItemStatus;
  items: Item[];
}

/** Items that pass the status and category filter (Safe Zones filter shows no items). */
export function filterMapItems(items: readonly Item[], filter: MapFilter): Item[] {
  if (filter.status === 'safezones') return [];
  return items.filter(
    (i) =>
      !i.closed &&
      (filter.status === 'all' || i.status === filter.status) &&
      (!filter.category || i.category === filter.category),
  );
}

/** Lost and Found filters hide Safe Zone pins. */
export function showSafeZones(filter: MapFilter): boolean {
  return filter.status === 'all' || filter.status === 'safezones';
}

/**
 * One group per building, newest item first. A custom-pin item is its own group at its pin.
 * Items with an unknown building and no pin are skipped.
 */
export function groupByBuilding(
  items: readonly Item[],
  knownBuildingIds: readonly string[],
): BuildingGroup[] {
  const map = new Map<string, Item[]>();
  const groups: BuildingGroup[] = [];
  for (const item of items) {
    if (item.pin && !item.buildingId) {
      groups.push({ id: `pin:${item.id}`, pin: item.pin, kind: item.status, items: [item] });
    } else if (item.buildingId && knownBuildingIds.includes(item.buildingId)) {
      map.set(item.buildingId, [...(map.get(item.buildingId) ?? []), item]);
    }
  }
  for (const [buildingId, list] of map.entries()) {
    const sorted = [...list].sort((x, y) => y.createdAt - x.createdAt);
    groups.push({
      id: buildingId,
      buildingId,
      items: sorted,
      kind: sorted.some((i) => i.status === 'found') ? 'found' : 'lost',
    });
  }
  return groups;
}

/** Open items handed to a Safe Zone and waiting for their owner. */
export function itemsWaitingAt(items: readonly Item[], safeZoneId: string): Item[] {
  return items.filter((i) => !i.closed && i.custody === 'safe_zone' && i.safeZoneId === safeZoneId);
}
