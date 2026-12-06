import type { Building } from '@/data/campus';
import { distanceMeters, snapToNearestBuilding, walkMinutes } from './geo';

const base = { floors: ['1st'] };
const A: Building = { ...base, id: 'a', name: 'A', latitude: 42.2745, longitude: -71.8065 };
const B: Building = { ...base, id: 'b', name: 'B', latitude: 42.2748, longitude: -71.8083 };
const BUILDINGS: Building[] = [A, B];

// 0.001 degrees of latitude is about 111 m.
const northOf = (b: Building, deg: number) => ({
  latitude: b.latitude + deg,
  longitude: b.longitude,
});

describe('distanceMeters', () => {
  it('is zero for identical points', () => {
    expect(distanceMeters(A, A)).toBe(0);
  });

  it('measures roughly 111 m per 0.001 degrees of latitude', () => {
    expect(distanceMeters(A, northOf(A, 0.001))).toBeGreaterThan(105);
    expect(distanceMeters(A, northOf(A, 0.001))).toBeLessThan(117);
  });
});

describe('snapToNearestBuilding', () => {
  it('snaps a point exactly on a building to it', () => {
    expect(snapToNearestBuilding(A, BUILDINGS)).toBe(A);
  });

  it('snaps a point about 100 m away', () => {
    expect(snapToNearestBuilding(northOf(A, 0.0009), BUILDINGS)).toBe(A);
  });

  it('returns null just beyond 150 m', () => {
    expect(snapToNearestBuilding(northOf(A, 0.0016), BUILDINGS)).toBeNull();
  });

  it('picks the closer of two buildings in range', () => {
    const nearB = { latitude: B.latitude, longitude: B.longitude + 0.0002 };
    expect(snapToNearestBuilding(nearB, BUILDINGS, 500)).toBe(B);
  });

  it('returns null for an empty list or a faraway point', () => {
    expect(snapToNearestBuilding(A, [])).toBeNull();
    expect(snapToNearestBuilding({ latitude: 0, longitude: 0 }, BUILDINGS)).toBeNull();
  });
});

describe('walkMinutes', () => {
  it('uses 80 m per minute and never returns less than 1', () => {
    expect(walkMinutes(10)).toBe(1);
    expect(walkMinutes(400)).toBe(5);
  });
});
