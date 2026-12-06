import type { Strength } from '@/types';

export const STRENGTH_LABEL: Record<Strength, string> = {
  very_strong: 'Very strong',
  strong: 'Strong',
  possible: 'Possible',
};

export const STRENGTH_BARS: Record<Strength, number> = {
  very_strong: 4,
  strong: 3,
  possible: 2,
};

/** Total number of segments in the strength meter. */
export const TOTAL_BARS = 4;

export function strengthLabel(strength: Strength): string {
  return STRENGTH_LABEL[strength];
}

/** Filled bars (out of 4) for a strength. Never a percentage. */
export function strengthBars(strength: Strength): number {
  return STRENGTH_BARS[strength];
}
