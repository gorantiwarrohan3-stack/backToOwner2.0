import { floorLabel, placeLabel } from './place';

describe('floorLabel', () => {
  it('adds "fl" to numbered floors', () => {
    expect(floorLabel('1st')).toBe('1st fl');
    expect(floorLabel('2nd')).toBe('2nd fl');
    expect(floorLabel('3rd')).toBe('3rd fl');
  });

  it('never adds "fl" to named areas', () => {
    expect(floorLabel('Café')).toBe('Café');
  });
});

describe('placeLabel', () => {
  it('joins building and floor', () => {
    expect(placeLabel('Gordon Library', '2nd')).toBe('Gordon Library · 2nd fl');
    expect(placeLabel('Gordon Library', 'Café')).toBe('Gordon Library · Café');
    expect(placeLabel('Fuller Labs')).toBe('Fuller Labs');
  });
});
