import type { ChatMessage, Item, Match } from '@/types';
import { buildThreads } from './threads';

const match = (id: string, foundItemId: string, status: Match['status'] = 'chatting'): Match => ({
  id,
  lostItemId: 'l',
  foundItemId,
  strength: 'strong',
  clues: [],
  status,
});
const item = (id: string, title: string): Item => ({
  id,
  status: 'found',
  category: 'Other',
  title,
  aiTags: [],
  custody: 'with_finder',
  createdAt: 0,
});
const msg = (id: string, matchId: string, at: number, text = id): ChatMessage => ({
  id,
  matchId,
  from: 'finder',
  text,
  at,
});

describe('buildThreads', () => {
  const items = [item('f1', 'Calculator'), item('f2', 'Keys')];

  it('uses the newest message for the last message and time, whatever the array order', () => {
    const threads = buildThreads(
      [match('a', 'f1')],
      items,
      [msg('m2', 'a', 200, 'newest'), msg('m1', 'a', 100, 'older')],
      {},
    );
    expect(threads).toEqual([
      { matchId: 'a', itemTitle: 'Calculator', lastMessage: 'newest', lastAt: 200, unread: false },
    ]);
  });

  it('flags unread per thread', () => {
    const threads = buildThreads(
      [match('a', 'f1'), match('b', 'f2')],
      items,
      [msg('m1', 'a', 100), msg('m2', 'b', 200)],
      { a: true, b: false },
    );
    expect(threads.find((t) => t.matchId === 'a')?.unread).toBe(true);
    expect(threads.find((t) => t.matchId === 'b')?.unread).toBe(false);
  });

  it('sorts newest first and skips matches with no messages or that were dismissed', () => {
    const threads = buildThreads(
      [match('a', 'f1'), match('b', 'f2'), match('empty', 'f1'), match('gone', 'f1', 'dismissed')],
      items,
      [msg('m1', 'a', 100), msg('m2', 'b', 200), msg('m3', 'gone', 300)],
      {},
    );
    expect(threads.map((t) => t.matchId)).toEqual(['b', 'a']);
  });
});
