import { SAFE_ZONES } from '@/data/campus';
import {
  PICKUP_CODE_CHARS,
  buildTimeChips,
  defaultChip,
  firstOpenChip,
  formatPickupTime,
  generatePickupCode,
  isClosedAt,
} from './pickup';

const zone = (id: string) => SAFE_ZONES.find((z) => z.id === id)!;
const at = (h: number, m = 0) => new Date(2026, 11, 6, h, m);

describe('generatePickupCode', () => {
  it('is 4 characters from the allowed set, never ambiguous ones', () => {
    for (let i = 0; i < 500; i += 1) {
      const code = generatePickupCode();
      expect(code).toHaveLength(4);
      for (const ch of code) expect(PICKUP_CODE_CHARS).toContain(ch);
      expect(code).not.toMatch(/[ILO01]/);
    }
  });
});

describe('buildTimeChips', () => {
  it('is Now plus the next two rounded hours', () => {
    const chips = buildTimeChips(at(16, 12));
    expect(chips.map((c) => c.label)).toEqual(['Now', '5:00pm', '6:00pm']);
  });
  it('on the hour, the next hour is still upcoming', () => {
    expect(buildTimeChips(at(16, 0)).map((c) => c.label)).toEqual(['Now', '5:00pm', '6:00pm']);
  });
  it('crosses noon with am/pm', () => {
    expect(buildTimeChips(at(10, 30)).map((c) => c.label)).toEqual(['Now', '11:00am', '12:00pm']);
  });
  it('drops hours that fall after midnight', () => {
    expect(buildTimeChips(at(23, 30)).map((c) => c.label)).toEqual(['Now']);
    expect(buildTimeChips(at(22, 30)).map((c) => c.label)).toEqual(['Now', '11:00pm']);
  });
  it('defaults to the first rounded hour', () => {
    expect(defaultChip(buildTimeChips(at(16, 12))).label).toBe('5:00pm');
    expect(defaultChip(buildTimeChips(at(23, 30))).label).toBe('Now');
  });
  it('formats times', () => {
    expect(formatPickupTime(at(0, 5))).toBe('12:05am');
    expect(formatPickupTime(at(16))).toBe('4:00pm');
  });
});

describe('closed-time disabling', () => {
  it('Library is open until midnight', () => {
    expect(isClosedAt(zone('lib-desk'), at(23, 59))).toBe(false);
  });
  it('Campus Center closes at 10pm', () => {
    expect(isClosedAt(zone('cc-info'), at(21, 59))).toBe(false);
    expect(isClosedAt(zone('cc-info'), at(22))).toBe(true);
    expect(isClosedAt(zone('cc-info'), at(23))).toBe(true);
  });
  it('Police is never closed', () => {
    expect(isClosedAt(zone('police'), at(3))).toBe(false);
  });
  it('switching desks changes which chips are closed', () => {
    const chips = buildTimeChips(at(21, 10));
    const closedFor = (id: string) => chips.map((c) => isClosedAt(zone(id), c.at));
    expect(closedFor('lib-desk')).toEqual([false, false, false]);
    expect(closedFor('cc-info')).toEqual([false, true, true]);
    expect(firstOpenChip(chips, zone('cc-info'))?.id).toBe('now');
  });
});
