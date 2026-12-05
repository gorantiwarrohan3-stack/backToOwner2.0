import { repository } from './repository';
import type { ItemDraft } from '@/types';

const draft = (title: string): ItemDraft => ({
  status: 'found',
  category: 'Keys',
  title,
  aiTags: [],
  buildingId: 'gordon',
  floor: '2nd',
  placeNote: 'near the big windows',
  custody: 'with_finder',
  mine: true,
});

async function create(title: string) {
  const pending = repository.createItem(draft(title));
  await jest.advanceTimersByTimeAsync(1000);
  return pending;
}

async function list() {
  const pending = repository.listItems();
  await jest.advanceTimersByTimeAsync(400);
  return pending;
}

describe('repository createItem + feed ordering', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(async () => {
    const reset = repository.resetDemo();
    await jest.runOnlyPendingTimersAsync();
    await reset;
    jest.useRealTimers();
  });

  it('stores the new item with its building, floor and place note', async () => {
    const item = await create('Keys A');
    expect(item).toMatchObject({
      title: 'Keys A',
      buildingId: 'gordon',
      floor: '2nd',
      placeNote: 'near the big windows',
      mine: true,
    });
    expect(await repository.getItem(item.id)).toEqual(item);
  });

  it('lists newest first, ahead of the seed items', async () => {
    const before = await list();
    const first = await create('First');
    jest.advanceTimersByTime(5 * 60_000);
    const second = await create('Second');

    const items = await list();
    expect(items).toHaveLength(before.length + 2);
    expect(items[0].id).toBe(second.id);
    expect(items[1].id).toBe(first.id);
    expect(first.id).not.toBe(second.id);
    const times = items.map((i) => i.createdAt);
    expect(times).toEqual([...times].sort((a, b) => b - a));
  });
});
