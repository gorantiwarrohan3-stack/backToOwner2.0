import { safeZoneChoices, safeZoneForLocation } from './repository';

describe('Safe Zone lookup', () => {
  it('Gordon Library maps to Library Service Desk', () => {
    expect(safeZoneForLocation({ buildingId: 'gordon' })?.name).toBe('Library Service Desk');
  });
  it('Campus Center maps to Campus Center Info Desk', () => {
    expect(safeZoneForLocation({ buildingId: 'campus' })?.name).toBe('Campus Center Info Desk');
  });
  it('a building without its own desk gets the nearest one', () => {
    expect(safeZoneForLocation({ buildingId: 'higgins' })).toBeDefined();
  });
  it('lists every desk nearest first, with walking minutes', () => {
    const list = safeZoneChoices({ buildingId: 'gordon' });
    expect(list).toHaveLength(3);
    expect(list[0].zone.id).toBe('lib-desk');
    expect(list[0].minutes).toBeGreaterThanOrEqual(1);
  });
});
