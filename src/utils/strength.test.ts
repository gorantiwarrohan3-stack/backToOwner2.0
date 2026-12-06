import type { Strength } from '@/types';
import { strengthBars, strengthLabel, TOTAL_BARS } from './strength';

const CASES: [Strength, string, number][] = [
  ['very_strong', 'Very strong', 4],
  ['strong', 'Strong', 3],
  ['possible', 'Possible', 2],
];

describe('strength labeling', () => {
  it.each(CASES)('%s has label "%s" and %i bars', (strength, label, bars) => {
    expect(strengthLabel(strength)).toBe(label);
    expect(strengthBars(strength)).toBe(bars);
  });

  it('never fills more bars than the meter has, and orders very strong > strong > possible', () => {
    expect(strengthBars('very_strong')).toBeLessThanOrEqual(TOTAL_BARS);
    expect(strengthBars('very_strong')).toBeGreaterThan(strengthBars('strong'));
    expect(strengthBars('strong')).toBeGreaterThan(strengthBars('possible'));
  });

  it('never produces a percentage', () => {
    for (const [strength] of CASES) {
      expect(strengthLabel(strength)).not.toMatch(/%|\d/);
    }
  });
});
