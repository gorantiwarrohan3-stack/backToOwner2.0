import type { Item } from '@/types';
import { filterMapItems, groupByBuilding, itemsWaitingAt, showSafeZones } from './mapPins';

function item(over: Partial<Item>): Item {
  return {
    id: 'x',
    status: 'found',
    category: 'Electronics',
    title: 't',
    aiTags: [],
    buildingId: 'gordon',
    floor: '1st',
    custody: 'with_finder',
    createdAt: 1,
    ...over,
  };
}

const items = [
  item({ id: 'a', status: 'found', category: 'Electronics', createdAt: 1 }),
  item({ id: 'b', status: 'lost', category: 'Keys', createdAt: 2 }),
  item({ id: 'c', status: 'found', category: 'Keys', buildingId: 'fuller', createdAt: 3 }),
  item({ id: 'd', status: 'found', closed: true }),
];

describe('filterMapItems', () => {
  it('Found + Electronics', () => {
    const r = filterMapItems(items, { status: 'found', category: 'Electronics' });
    expect(r.map((i) => i.id)).toEqual(['a']);
  });
  it('drops closed items and hides items for Safe Zones filter', () => {
    expect(filterMapItems(items, { status: 'all' })).toHaveLength(3);
    expect(filterMapItems(items, { status: 'safezones' })).toHaveLength(0);
  });
});

describe('showSafeZones', () => {
  it('only for All and Safe Zones', () => {
    expect(showSafeZones({ status: 'all' })).toBe(true);
    expect(showSafeZones({ status: 'safezones' })).toBe(true);
    expect(showSafeZones({ status: 'lost' })).toBe(false);
  });
});

describe('groupByBuilding', () => {
  it('groups, sorts newest first, found wins, skips unknown', () => {
    const g = groupByBuilding(
      [...items, item({ id: 'z', buildingId: 'nowhere' })],
      ['gordon', 'fuller'],
    );
    const gordon = g.find((x) => x.id === 'gordon');
    expect(gordon?.items[0].id).toBe('b');
    expect(gordon?.items).toHaveLength(3);
    expect(gordon?.kind).toBe('found');
    expect(g).toHaveLength(2);
  });
  it('lost only gives lost kind', () => {
    const g = groupByBuilding([item({ status: 'lost' })], ['gordon']);
    expect(g[0].kind).toBe('lost');
  });
});

describe('custom pins', () => {
  it('groups a pinned item on its own with no building', () => {
    const pin = { latitude: 1, longitude: 2 };
    const g = groupByBuilding(
      [item({ id: 'p', buildingId: undefined, floor: undefined, pin })],
      ['gordon'],
    );
    expect(g).toHaveLength(1);
    expect(g[0].buildingId).toBeUndefined();
    expect(g[0].pin).toEqual(pin);
  });
});

describe('itemsWaitingAt', () => {
  it('counts open safe-zone items for the zone', () => {
    const list = [
      item({ id: '1', custody: 'safe_zone', safeZoneId: 'lib-desk' }),
      item({ id: '2', custody: 'safe_zone', safeZoneId: 'lib-desk', closed: true }),
      item({ id: '3', custody: 'safe_zone', safeZoneId: 'cc-info' }),
    ];
    expect(itemsWaitingAt(list, 'lib-desk')).toHaveLength(1);
  });
});
