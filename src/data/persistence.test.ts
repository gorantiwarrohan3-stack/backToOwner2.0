import { DEMO_KEYS, DEMO_STORAGE_VERSION } from '@/store/persistence';
import { activePickupMatch } from '@/utils/match';
import { PICKUP_PASSED_COPY, pickupCardState } from '@/utils/pickup';
import type { Match } from '@/types';

type Repo = typeof import('./repository');
type Stores = {
  items: typeof import('@/store/useItems').useItems;
  matches: typeof import('@/store/useMatches').useMatches;
  chat: typeof import('@/store/useChat').useChat;
};

const store = (): Map<string, string> =>
  ((globalThis as unknown as { __demoAsyncStore?: Map<string, string> }).__demoAsyncStore ??=
    new Map());

/** A fresh app start: new module instances that read whatever is in storage. */
async function restart(): Promise<{ repo: Repo; stores: Stores }> {
  jest.resetModules();
  /* eslint-disable @typescript-eslint/no-require-imports */
  const repo = require('./repository') as Repo;
  const stores: Stores = {
    items: require('@/store/useItems').useItems,
    matches: require('@/store/useMatches').useMatches,
    chat: require('@/store/useChat').useChat,
  };
  /* eslint-enable @typescript-eslint/no-require-imports */
  await Promise.all([
    stores.items.persist.rehydrate(),
    stores.matches.persist.rehydrate(),
    stores.chat.persist.rehydrate(),
  ]);
  return { repo, stores };
}

/** The mock repository has artificial delays; advance fake timers while waiting. */
async function settle<T>(promise: Promise<T>): Promise<T> {
  const [result] = await Promise.all([promise, jest.advanceTimersByTimeAsync(2000)]);
  return result;
}

/** Lets pending storage writes finish. */
const flush = async () => {
  for (let i = 0; i < 5; i += 1) await Promise.resolve();
};

beforeEach(() => {
  store().clear();
  jest.useFakeTimers();
});
afterEach(() => jest.useRealTimers());

const HERO = 'match-airpods';

describe('persisted demo state', () => {
  it('survives a simulated restart', async () => {
    const first = await restart();
    const repo = first.repo.repository;
    const posted = await settle(
      repo.createItem({
        status: 'found',
        category: 'Keys',
        title: 'Brass key',
        aiTags: [],
        custody: 'with_finder',
        buildingId: 'gordon',
      }),
    );
    await settle(repo.submitOwnerCheck(HERO, 'cat sticker', undefined, ['Pro?']));
    const iso = new Date(2026, 11, 6, 16).toISOString();
    const set = await settle(repo.setPickup(HERO, 'lib-desk', iso));
    await repo.sendMessage(HERO, 'On my way');
    await flush();

    const second = await restart();
    const r2 = second.repo.repository;
    const match = await r2.getMatch(HERO);
    expect(match?.status).toBe('pickup_set');
    expect(match?.ownerCheck).toBe('answered');
    expect(match?.pickup).toEqual({ safeZoneId: 'lib-desk', timeISO: iso, code: set.pickup?.code });
    expect((await r2.getItem(posted.id))?.title).toBe('Brass key');
    const texts = (await r2.listMessages(HERO)).map((m) => m.text);
    expect(texts).toContain('On my way');
    expect(texts).toContain('Pro?');
    expect(activePickupMatch(await r2.listMatches())?.id).toBe(HERO);
  });

  it('keeps items closed after reunited, and the pickup card is gone', async () => {
    const first = await restart();
    const repo = first.repo.repository;
    await settle(repo.submitOwnerCheck(HERO, 'a'));
    await settle(repo.setPickup(HERO, 'lib-desk', new Date(2026, 11, 6, 16).toISOString()));
    await repo.closeMatch(HERO);
    await flush();

    const second = await restart();
    const r2 = second.repo.repository;
    const match = await r2.getMatch(HERO);
    expect(match?.status).toBe('reunited');
    expect(activePickupMatch(await r2.listMatches())).toBeUndefined();
    const open = await settle(r2.listItems());
    expect(open.find((i) => i.id === match?.foundItemId)).toBeUndefined();
    const all = await settle(r2.listItems({ includeClosed: true }));
    expect(all.find((i) => i.id === match?.lostItemId)?.closed).toBe(true);
  });

  it('stores an overlay only, never the seed data', async () => {
    const { repo } = await restart();
    await repo.repository.dismissMatch(HERO, ['No sticker']);
    await repo.repository.closeMatch('match-earbuds');
    await flush();
    const matches = JSON.parse(store().get(DEMO_KEYS.matches) ?? 'null');
    expect(matches.version).toBe(DEMO_STORAGE_VERSION);
    expect(Object.keys(matches.state[HERO]).sort()).toEqual(['notMineReasons', 'status'].sort());
    const items = JSON.parse(store().get(DEMO_KEYS.items) ?? 'null');
    expect(items.state.posted).toEqual([]);
    expect(items.state.closed.sort()).toEqual(['found-earbuds', 'lost-earbuds']);
  });

  it('resetDemo clears persisted state, so the next start is pure seed', async () => {
    const first = await restart();
    const repo = first.repo.repository;
    await settle(repo.submitOwnerCheck(HERO, 'a'));
    await settle(repo.setPickup(HERO, 'lib-desk', new Date(2026, 11, 6, 16).toISOString()));
    await flush();
    expect(store().has(DEMO_KEYS.matches)).toBe(true);

    store().set('backtoowner.themeMode', 'dark');
    const { useSettings, PREFS_KEY } = require('@/store/useSettings'); // eslint-disable-line @typescript-eslint/no-require-imports
    useSettings.getState().setQuietHours(true);
    useSettings.getState().setHideAiMistakes(true);
    await flush();
    expect(store().has(PREFS_KEY)).toBe(true);

    await repo.resetDemo();
    await flush();
    for (const key of Object.values(DEMO_KEYS)) expect(store().has(key)).toBe(false);
    expect(store().has(PREFS_KEY)).toBe(false);
    expect(useSettings.getState().quietHours).toBe(false);
    expect(useSettings.getState().hideAiMistakes).toBe(false);
    expect(useSettings.getState().alertMatches).toBe(true);
    expect(store().get('backtoowner.themeMode')).toBe('dark');

    const second = await restart();
    expect((await second.repo.repository.getMatch(HERO))?.status).toBe('new');
    expect((await second.repo.repository.getMatch(HERO))?.pickup).toBeUndefined();
  });

  it('notification toggles persist across a restart', async () => {
    const first = await restart();
    void first;
    const { useSettings } = require('@/store/useSettings'); // eslint-disable-line @typescript-eslint/no-require-imports
    useSettings.getState().setAlertMatches(false);
    useSettings.getState().setQuietHours(true);
    await flush();

    jest.resetModules();
    const again = require('@/store/useSettings'); // eslint-disable-line @typescript-eslint/no-require-imports
    await again.useSettings.getState().hydrate();
    expect(again.useSettings.getState().alertMatches).toBe(false);
    expect(again.useSettings.getState().quietHours).toBe(true);
  });

  it.each([
    ['corrupt JSON', '{not json'],
    ['wrong shape', JSON.stringify({ state: 'oops', version: DEMO_STORAGE_VERSION })],
    [
      'unknown ids and bad values',
      JSON.stringify({
        version: DEMO_STORAGE_VERSION,
        state: { 'match-nope': { status: 'reunited' }, [HERO]: { status: 'banana' } },
      }),
    ],
    [
      'pickup_set without a usable pickup',
      JSON.stringify({
        version: DEMO_STORAGE_VERSION,
        state: { [HERO]: { status: 'pickup_set', pickup: { code: 'ZZ' } } },
      }),
    ],
    [
      'a different version',
      JSON.stringify({
        version: DEMO_STORAGE_VERSION + 1,
        state: { [HERO]: { status: 'reunited' } },
      }),
    ],
  ])('a bad cache (%s) falls back to seed data', async (_name, blob) => {
    store().set(DEMO_KEYS.matches, blob);
    store().set(DEMO_KEYS.items, '{also bad');
    store().set(DEMO_KEYS.chat, JSON.stringify({ version: DEMO_STORAGE_VERSION, state: [] }));
    const { repo } = await restart();
    expect((await repo.repository.getMatch(HERO))?.status).toBe('new');
    expect((await settle(repo.repository.listItems())).length).toBeGreaterThan(5);
    expect((await repo.repository.listMessages('match-calc')).length).toBe(3);
  });
});

describe('Active pickup card helpers', () => {
  const m = (id: string, status: Match['status'], timeISO?: string): Match => ({
    id,
    lostItemId: 'l',
    foundItemId: 'f',
    strength: 'strong',
    clues: [],
    status,
    pickup: timeISO ? { safeZoneId: 'lib-desk', timeISO, code: 'ABCD' } : undefined,
  });

  it('picks only pickup_set matches, earliest first', () => {
    expect(activePickupMatch(undefined)).toBeUndefined();
    expect(
      activePickupMatch([m('a', 'chatting'), m('b', 'reunited', '2026-12-06T16:00:00Z')]),
    ).toBe(undefined);
    const later = m('later', 'pickup_set', '2026-12-06T20:00:00Z');
    const earlier = m('earlier', 'pickup_set', '2026-12-06T16:00:00Z');
    expect(activePickupMatch([later, earlier])?.id).toBe('earlier');
  });

  it('knows when the pickup time has passed', () => {
    const iso = new Date(2026, 11, 6, 16).toISOString();
    expect(pickupCardState(iso, new Date(2026, 11, 6, 15, 59).getTime())).toEqual({
      timeLabel: '4:00pm',
      passed: false,
    });
    expect(pickupCardState(iso, new Date(2026, 11, 6, 16, 1).getTime()).passed).toBe(true);
    expect(PICKUP_PASSED_COPY).toBe(
      'Pickup time passed. Your code is still valid until collected.',
    );
  });
});
