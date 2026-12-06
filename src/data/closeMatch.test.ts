import { createLatestGate } from './hooks';
import { DEMO_MATCH_ID, repository } from './repository';

/** The mock repository has artificial delays; advance fake timers while waiting. */
async function settle<T>(promise: Promise<T>): Promise<T> {
  const [result] = await Promise.all([promise, jest.advanceTimersByTimeAsync(1000)]);
  return result;
}

describe('completing a match removes both posts from the feed', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(async () => {
    await repository.resetDemo();
    jest.useRealTimers();
  });

  it('closeMatch closes exactly the match items; listItems omits them but the store keeps them', async () => {
    const match = (await repository.getMatch(DEMO_MATCH_ID))!;
    const before = await settle(repository.listItems());
    expect(before.map((i) => i.id)).toEqual(
      expect.arrayContaining([match.lostItemId, match.foundItemId]),
    );

    await repository.closeMatch(DEMO_MATCH_ID);

    for (const filter of [undefined, { status: 'all' as const }, { query: 'airpods' }]) {
      const ids = (await settle(repository.listItems(filter))).map((i) => i.id);
      expect(ids).not.toContain(match.lostItemId);
      expect(ids).not.toContain(match.foundItemId);
    }
    const all = await settle(repository.listItems({ includeClosed: true }));
    expect(all.find((i) => i.id === match.lostItemId)?.closed).toBe(true);
    expect(all.find((i) => i.id === match.foundItemId)?.closed).toBe(true);
    // Unrelated posts stay open.
    expect(all.filter((i) => i.closed)).toHaveLength(2);
  });

  it('a list request started before closeMatch does not bring the closed posts back', async () => {
    const match = (await repository.getMatch(DEMO_MATCH_ID))!;
    const slow = repository.listItems(); // in flight while the match closes
    await repository.closeMatch(DEMO_MATCH_ID);
    const ids = (await settle(slow)).map((i) => i.id);
    expect(ids).not.toContain(match.lostItemId);
    expect(ids).not.toContain(match.foundItemId);
  });
});

describe('createLatestGate', () => {
  it('only the newest request is current', () => {
    const gate = createLatestGate();
    const first = gate.next();
    const second = gate.next();
    expect(first()).toBe(false);
    expect(second()).toBe(true);
  });
});
