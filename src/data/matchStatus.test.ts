import { isAlertActive } from '@/utils/match';
import { DEMO_MATCH_ID, repository } from './repository';

const POSSIBLE_ID = 'match-earbuds';
const CHATTING_ID = 'match-calc';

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
});
