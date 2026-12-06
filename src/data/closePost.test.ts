import { repository } from './repository';
import { useSettings } from '@/store/useSettings';
import { FINISH_PICKUP_HINT, matchesEndedByClose, pickupBlocksClose } from '@/utils/match';
import { hrefFor } from '@/hooks/useAppNavigation';

const HERO = 'match-airpods'; // lost-airpods (mine) <-> found-airpods
const CALC = 'match-calc'; // chatting, lost-calc (mine)

/** The mock repository has artificial delays; advance fake timers while waiting. */
async function settle<T>(promise: Promise<T>): Promise<T> {
  const [result] = await Promise.all([promise, jest.advanceTimersByTimeAsync(2000)]);
  return result;
}
const ids = async () => (await settle(repository.listItems())).map((i) => i.id);

beforeEach(() => jest.useFakeTimers());
afterEach(async () => {
  await repository.resetDemo();
  jest.useRealTimers();
});

describe('Close post', () => {
  it('removes an item from listItems but keeps it for My posts', async () => {
    expect(await ids()).toContain('lost-bottle');
    await repository.closeItem('lost-bottle');
    expect(await ids()).not.toContain('lost-bottle');
    const all = await settle(repository.listItems({ includeClosed: true }));
    expect(all.find((i) => i.id === 'lost-bottle')?.closed).toBe(true);
  });

  it('mine filter returns the signed-in user posts, closed ones only when asked', async () => {
    const open = await settle(repository.listItems({ mine: true }));
    expect(open.length).toBeGreaterThan(0);
    expect(open.every((i) => i.mine)).toBe(true);
    await repository.closeItem('lost-calc');
    const withClosed = await settle(repository.listItems({ mine: true, includeClosed: true }));
    expect(withClosed.find((i) => i.id === 'lost-calc')?.closed).toBe(true);
    expect((await settle(repository.listItems({ mine: true }))).map((i) => i.id)).not.toContain(
      'lost-calc',
    );
  });

  it('dismisses a new match, so the Home banner and bell clear', async () => {
    await repository.closeItem('lost-airpods');
    expect((await repository.getMatch(HERO))?.status).toBe('dismissed');
  });

  it('dismisses a verifying match', async () => {
    await repository.beginVerification(HERO);
    expect((await repository.getMatch(HERO))?.status).toBe('verifying');
    await repository.closeItem('lost-airpods');
    expect((await repository.getMatch(HERO))?.status).toBe('dismissed');
  });

  it('dismisses a chatting match and drops its thread', async () => {
    expect((await repository.listThreads()).map((t) => t.matchId)).toContain(CALC);
    await repository.closeItem('lost-calc');
    expect((await repository.getMatch(CALC))?.status).toBe('dismissed');
    expect((await repository.listThreads()).map((t) => t.matchId)).not.toContain(CALC);
  });

  it('leaves unrelated matches alone', async () => {
    await repository.closeItem('lost-airpods');
    expect((await repository.getMatch(CALC))?.status).toBe('chatting');
  });

  it('does nothing while a pickup is set, and Item detail disables the button', async () => {
    await settle(repository.submitOwnerCheck(HERO, 'cat sticker'));
    await settle(repository.setPickup(HERO, 'lib-desk', new Date(2026, 11, 6, 16).toISOString()));
    const matches = await repository.listMatches();
    expect(pickupBlocksClose('lost-airpods', matches)).toBe(true);
    expect(pickupBlocksClose('found-airpods', matches)).toBe(true);
    expect(pickupBlocksClose('lost-bottle', matches)).toBe(false);
    expect(FINISH_PICKUP_HINT).toBe('Finish your pickup first');

    await repository.closeItem('lost-airpods');
    expect((await repository.getMatch(HERO))?.status).toBe('pickup_set');
    expect(await ids()).toContain('lost-airpods');
  });

  it('only new, verifying and chatting matches end on close', async () => {
    const matches = await repository.listMatches();
    expect(matchesEndedByClose('lost-airpods', matches).map((m) => m.id)).toEqual([HERO]);
    await repository.closeMatch(HERO);
    expect(matchesEndedByClose('lost-airpods', await repository.listMatches())).toEqual([]);
  });
});

describe('Show AI mistakes toggle', () => {
  const tags = async () =>
    (await settle(repository.suggestTags('file://photo.jpg'))).map((t) => t.label);

  it('shows the wrong "Soap" tag by default and hides it when switched off', async () => {
    expect(await tags()).toContain('Soap');
    useSettings.getState().setHideAiMistakes(true);
    const hidden = await tags();
    expect(hidden).not.toContain('Soap');
    expect(hidden).toEqual(['Earbuds', 'White', 'Charging case', 'Headphones']);
    useSettings.getState().setHideAiMistakes(false);
    expect(await tags()).toContain('Soap');
  });
});

describe('navigation targets', () => {
  it('item, menu and demo are routable', () => {
    expect(hrefFor('item', 'abc')).toBe('/item/abc');
    expect(hrefFor('menu')).toBe('/menu');
    expect(hrefFor('demo')).toBe('/demo');
  });
});
