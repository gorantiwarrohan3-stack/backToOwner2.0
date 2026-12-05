import type { ReportDraft } from '@/types';
import { deriveTitle, draftToItem, isDraftDirty } from './draft';

const base: ReportDraft = {
  status: 'found',
  aiTags: [],
  categoryFromAi: false,
  userWords: '',
  locationFromGps: false,
  placeNote: '',
  custody: 'with_finder',
  blurPhoto: true,
  ownerCheckQuestion: '',
  knownDetail: '',
};

const complete: ReportDraft = {
  ...base,
  category: 'Electronics',
  buildingId: 'gordon',
  floor: '2nd',
};

describe('deriveTitle', () => {
  it('prefers the first clause of the user words', () => {
    const d = { ...complete, userWords: 'AirPods case, small scratch on lid' };
    expect(deriveTitle(d, 'Electronics')).toBe('AirPods case');
  });

  it('falls back to category plus kept tags, then category', () => {
    const tags = [
      { label: 'Earbuds', kept: true },
      { label: 'Soap', kept: false },
    ];
    expect(deriveTitle({ ...complete, aiTags: tags }, 'Electronics')).toBe('Electronics: Earbuds');
    expect(deriveTitle(complete, 'Electronics')).toBe('Electronics');
  });
});

describe('draftToItem', () => {
  it('returns undefined while required fields are missing', () => {
    expect(draftToItem(base)).toBeUndefined();
    expect(draftToItem({ ...complete, floor: undefined })).toBeUndefined();
  });

  it('keeps found-only fields for found', () => {
    const item = draftToItem({
      ...complete,
      custody: 'safe_zone',
      safeZoneId: 'lib-desk',
      ownerCheckQuestion: ' sticker? ',
      knownDetail: 'ignored',
      lostWhen: 'Today',
    });
    expect(item).toMatchObject({
      custody: 'safe_zone',
      safeZoneId: 'lib-desk',
      ownerCheckQuestion: 'sticker?',
      mine: true,
    });
    expect(item?.knownDetail).toBeUndefined();
    expect(item?.lostWhen).toBeUndefined();
  });

  it('keeps lost-only fields for lost and drops custody', () => {
    const item = draftToItem({
      ...complete,
      status: 'lost',
      custody: 'safe_zone',
      safeZoneId: 'lib-desk',
      ownerCheckQuestion: 'ignored',
      knownDetail: 'cat sticker',
      lostWhen: 'Yesterday',
    });
    expect(item).toMatchObject({
      status: 'lost',
      custody: 'with_finder',
      knownDetail: 'cat sticker',
      lostWhen: 'Yesterday',
    });
    expect(item?.safeZoneId).toBeUndefined();
    expect(item?.ownerCheckQuestion).toBeUndefined();
  });
});

describe('isDraftDirty', () => {
  it('is false for an untouched draft and true after any entry', () => {
    expect(isDraftDirty(base)).toBe(false);
    expect(isDraftDirty({ ...base, userWords: '  ' })).toBe(false);
    expect(isDraftDirty({ ...base, photoUri: 'file://a.jpg' })).toBe(true);
    expect(isDraftDirty({ ...base, placeNote: 'near windows' })).toBe(true);
    expect(isDraftDirty({ ...base, custody: 'safe_zone' })).toBe(true);
  });
});
