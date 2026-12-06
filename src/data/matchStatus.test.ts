import { isAlertActive } from '@/utils/match';
import { DEMO_MATCH_ID, repository } from './repository';

const POSSIBLE_ID = 'match-earbuds';
const CHATTING_ID = 'match-calc';

/** The mock repository has artificial delays; advance fake timers while waiting. */
async function settle<T>(promise: Promise<T>): Promise<T> {
  const [result] = await Promise.all([promise, jest.advanceTimersByTimeAsync(1000)]);
  return result;
}

async function status(id: string) {
  return (await repository.getMatch(id))?.status;
}

describe('match status transitions', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(async () => {
    await repository.resetDemo();
    jest.useRealTimers();
  });

  it('seeds the hero and Possible matches as new', async () => {
    expect(await status(DEMO_MATCH_ID)).toBe('new');
    expect(await status(POSSIBLE_ID)).toBe('new');
  });

  it('moves new -> verifying, idempotently', async () => {
    await repository.beginVerification(DEMO_MATCH_ID);
    expect(await status(DEMO_MATCH_ID)).toBe('verifying');
    await repository.beginVerification(DEMO_MATCH_ID);
    expect(await status(DEMO_MATCH_ID)).toBe('verifying');
  });

  it('does not verify a match that is already chatting', async () => {
    await repository.beginVerification(CHATTING_ID);
    expect(await status(CHATTING_ID)).toBe('chatting');
  });

  it('dismisses a new match and stores the reasons', async () => {
    await repository.dismissMatch(DEMO_MATCH_ID, ['No sticker', 'Wrong place']);
    const match = await repository.getMatch(DEMO_MATCH_ID);
    expect(match?.status).toBe('dismissed');
    expect(match?.notMineReasons).toEqual(['No sticker', 'Wrong place']);
    expect(isAlertActive(match)).toBe(false);
  });

  it('dismisses with no reasons (none are required)', async () => {
    await repository.dismissMatch(POSSIBLE_ID, []);
    expect(await status(POSSIBLE_ID)).toBe('dismissed');
  });

  it('dismisses a verifying match', async () => {
    await repository.beginVerification(DEMO_MATCH_ID);
    await repository.dismissMatch(DEMO_MATCH_ID, []);
    expect(await status(DEMO_MATCH_ID)).toBe('dismissed');
  });

  it('cannot dismiss a chatting match or re-verify a dismissed one', async () => {
    await repository.dismissMatch(CHATTING_ID, ['No sticker']);
    expect(await status(CHATTING_ID)).toBe('chatting');
    await repository.dismissMatch(POSSIBLE_ID, []);
    await repository.beginVerification(POSSIBLE_ID);
    expect(await status(POSSIBLE_ID)).toBe('dismissed');
  });

  it('only touches the match it was called for', async () => {
    await repository.dismissMatch(DEMO_MATCH_ID, []);
    expect(await status(POSSIBLE_ID)).toBe('new');
  });

  it('resetDemo restores new', async () => {
    await repository.dismissMatch(DEMO_MATCH_ID, []);
    await repository.resetDemo();
    expect(await status(DEMO_MATCH_ID)).toBe('new');
  });

  describe('chat, pickup and reunited', () => {
    it('submitOwnerCheck moves to chatting and seeds the PRD thread, questions first', async () => {
      await settle(
        repository.submitOwnerCheck(DEMO_MATCH_ID, 'cat', undefined, ['Pro or regular?']),
      );
      expect(await status(DEMO_MATCH_ID)).toBe('chatting');
      const msgs = await repository.listMessages(DEMO_MATCH_ID);
      expect(msgs.map((m) => [m.from, m.text])).toEqual([
        ['me', 'Pro or regular?'],
        ['finder', "Yes, that's the sticker! I gave them to the Library Service Desk."],
        ['me', 'Thank you!! When can I get them?'],
        ['finder', 'Desk is open till midnight. Pick any time 🙂'],
      ]);
    });

    it.each([
      ['a cat sticker', false, 'answered'],
      ['', false, 'blank'],
      ['', true, 'dont_remember'],
    ] as const)(
      'owner check %j (dontRemember %s) is stored as %s and still opens the chat',
      async (answer, dontRemember, expected) => {
        await settle(
          repository.submitOwnerCheck(DEMO_MATCH_ID, answer, undefined, [], dontRemember),
        );
        const match = await repository.getMatch(DEMO_MATCH_ID);
        expect(match?.status).toBe('chatting');
        expect(match?.ownerCheck).toBe(expected);
      },
    );

    it('submitOwnerCheck twice does not duplicate the thread', async () => {
      await settle(repository.submitOwnerCheck(DEMO_MATCH_ID, 'a'));
      await settle(repository.submitOwnerCheck(DEMO_MATCH_ID, 'b'));
      expect(await repository.listMessages(DEMO_MATCH_ID)).toHaveLength(3);
    });

    it('sendMessage adds a bubble and the finder replies after about 1.5 s', async () => {
      await settle(repository.submitOwnerCheck(DEMO_MATCH_ID, 'a'));
      await repository.sendMessage(DEMO_MATCH_ID, 'On my way');
      expect(await repository.listMessages(DEMO_MATCH_ID)).toHaveLength(4);
      await jest.advanceTimersByTimeAsync(1600);
      const msgs = await repository.listMessages(DEMO_MATCH_ID);
      expect(msgs).toHaveLength(5);
      expect(msgs[4].from).toBe('finder');
    });

    it('chatting -> pickup_set -> reunited, closing both items', async () => {
      await settle(repository.submitOwnerCheck(DEMO_MATCH_ID, 'a'));
      expect(await status(DEMO_MATCH_ID)).toBe('chatting');

      const iso = new Date(2026, 11, 6, 16).toISOString();
      const set = await settle(repository.setPickup(DEMO_MATCH_ID, 'lib-desk', iso));
      expect(set.status).toBe('pickup_set');
      expect(set.pickup).toMatchObject({ safeZoneId: 'lib-desk', timeISO: iso });
      expect(set.pickup?.code).toMatch(/^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{4}$/);

      // Change time keeps the same code and updates the one source of truth.
      const iso2 = new Date(2026, 11, 6, 18).toISOString();
      const changed = await settle(repository.setPickup(DEMO_MATCH_ID, 'police', iso2));
      expect(changed.pickup).toMatchObject({ safeZoneId: 'police', timeISO: iso2 });
      expect(changed.pickup?.code).toBe(set.pickup?.code);

      await repository.closeMatch(DEMO_MATCH_ID);
      const match = await repository.getMatch(DEMO_MATCH_ID);
      expect(match?.status).toBe('reunited');
      expect(isAlertActive(match)).toBe(false);
      const open = await settle(repository.listItems());
      expect(open.find((i) => i.id === match?.lostItemId)).toBeUndefined();
      expect(open.find((i) => i.id === match?.foundItemId)).toBeUndefined();
      const all = await settle(repository.listItems({ includeClosed: true }));
      expect(all.find((i) => i.id === match?.foundItemId)?.closed).toBe(true);
      expect(all.find((i) => i.id === match?.lostItemId)?.closed).toBe(true);
    });
  });
});
