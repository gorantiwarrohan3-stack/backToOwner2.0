import type { Clue, Item } from '@/types';
import {
  clueSummary,
  isAlertActive,
  ownerCheckCaption,
  ownerCheckOutcome,
  reportBlurb,
} from './match';

const clue = (state: Clue['state']): Clue => ({ kind: 'item', state, title: 't', detail: 'd' });

describe('clueSummary', () => {
  it('counts agreeing and unclear clues', () => {
    const clues = [clue('agree'), clue('agree'), clue('agree'), clue('unclear')];
    expect(clueSummary({ clues })).toBe('3 clues agree, 1 unclear');
  });

  it('handles the Possible match (2 agree, 2 unclear)', () => {
    const clues = [clue('agree'), clue('agree'), clue('unclear'), clue('unclear')];
    expect(clueSummary({ clues })).toBe('2 clues agree, 2 unclear');
  });

  it('omits the unclear part when every clue agrees', () => {
    expect(clueSummary({ clues: [clue('agree'), clue('agree')] })).toBe('2 clues agree');
  });
});

describe('isAlertActive', () => {
  it.each([
    ['new', true],
    ['verifying', true],
    ['dismissed', false],
    ['chatting', false],
    ['reunited', false],
  ] as const)('%s -> %s', (status, expected) => {
    expect(isAlertActive({ status })).toBe(expected);
  });

  it('is false when there is no match', () => {
    expect(isAlertActive(undefined)).toBe(false);
  });
});

const item = (over: Partial<Item>): Item => ({
  id: 'i',
  status: 'found',
  category: 'Electronics',
  title: 'White earbud case',
  aiTags: [],
  floor: '2nd',
  custody: 'with_finder',
  createdAt: 0,
  ...over,
});

describe('reportBlurb', () => {
  it('quotes the finder words and appends the place', () => {
    const found = item({ userWords: 'AirPods case, small scratch on lid.' });
    expect(reportBlurb(found, 'Gordon Library')).toBe(
      '"AirPods case, small scratch on lid." Gordon Library 2nd fl.',
    );
  });

  it('shows lost words as written when they already name the place', () => {
    const lost = item({
      status: 'lost',
      userWords: 'White AirPods Pro, cat sticker on case. Gordon Library, ~11am.',
    });
    expect(reportBlurb(lost, 'Gordon Library')).toBe(lost.userWords);
  });

  it('falls back to title and place without words', () => {
    expect(reportBlurb(item({ floor: '1st' }), 'Gordon Library')).toBe(
      'White earbud case. Gordon Library 1st fl.',
    );
  });
});

describe('owner check outcome and caption', () => {
  it('classifies what was sent', () => {
    expect(ownerCheckOutcome('a cat sticker', false)).toBe('answered');
    expect(ownerCheckOutcome('   ', false)).toBe('blank');
    expect(ownerCheckOutcome('', false)).toBe('blank');
    expect(ownerCheckOutcome('', true)).toBe('dont_remember');
    expect(ownerCheckOutcome('typed', true)).toBe('dont_remember');
  });
  it('has one caption per state', () => {
    expect(ownerCheckCaption('answered')).toBe('You answered the owner check ✓');
    expect(ownerCheckCaption('blank')).toBe("You didn't answer the owner check");
    expect(ownerCheckCaption('dont_remember')).toBe("You said you don't remember");
    expect(ownerCheckCaption(undefined)).toBe('You answered the owner check ✓');
  });
});
