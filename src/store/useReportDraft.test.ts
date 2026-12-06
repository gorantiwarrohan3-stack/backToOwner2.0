import { draftToItem } from '@/utils/draft';
import { useReportDraft } from './useReportDraft';

const s = () => useReportDraft.getState();
const withCategory = () => s().patch({ category: 'Keys' });

beforeEach(() => {
  s().start('found');
  withCategory();
});

describe('Safe Zone desk (draft.safeZoneId)', () => {
  it('changing building after selecting Safe Zone updates the desk', () => {
    s().setBuilding('gordon', false);
    s().setCustody('safe_zone');
    expect(s().draft.safeZoneId).toBe('lib-desk');
    s().setBuilding('campus', false);
    expect(s().draft.safeZoneId).toBe('cc-info');
  });

  it('selecting Safe Zone after changing building gives the right desk', () => {
    s().setBuilding('gordon', false);
    s().setBuilding('campus', false);
    s().setCustody('safe_zone');
    expect(s().draft.safeZoneId).toBe('cc-info');
  });

  it('With me or Left in place clears the desk, so Review and the item show none', () => {
    s().setBuilding('gordon', false);
    s().setCustody('safe_zone');
    s().setCustody('with_finder');
    expect(s().draft.safeZoneId).toBeUndefined();
    expect(draftToItem(s().draft)?.safeZoneId).toBeUndefined();
    s().setCustody('safe_zone');
    s().setCustody('left_in_place');
    expect(s().draft.safeZoneId).toBeUndefined();
  });

  it('a hand-picked desk survives a building change', () => {
    s().setBuilding('gordon', false);
    s().setSafeZone('police');
    expect(s().draft.custody).toBe('safe_zone');
    expect(s().draft.safeZoneId).toBe('police');
    s().setBuilding('campus', false);
    expect(s().draft.safeZoneId).toBe('police');
    expect(draftToItem(s().draft)?.safeZoneId).toBe('police');
  });

  it('building change: hand-picked desk stays, otherwise the nearest desk follows', () => {
    s().setBuilding('gordon', false);
    s().setSafeZone('police');
    s().setBuilding('campus', false);
    expect(s().draft.safeZoneId).toBe('police');

    s().start('found');
    withCategory();
    s().setBuilding('gordon', false);
    s().setCustody('safe_zone');
    s().setBuilding('campus', false);
    expect(s().draft.safeZoneId).toBe('cc-info');
  });

  it('picking a desk selects Safe Zone even from another custody', () => {
    s().setBuilding('gordon', false);
    s().setCustody('left_in_place');
    s().setSafeZone('cc-info');
    expect(s().draft.custody).toBe('safe_zone');
    expect(s().draft.safeZoneId).toBe('cc-info');
  });

  it('a hand-picked desk is remembered after switching to With me and back', () => {
    s().setBuilding('gordon', false);
    s().setSafeZone('police');
    s().setCustody('with_finder');
    s().setCustody('safe_zone');
    expect(s().draft.safeZoneId).toBe('police');
  });

  it('starting a new report forgets the picked desk', () => {
    s().setSafeZone('police');
    s().start('found');
    expect(s().draft.pickedSafeZoneId).toBeUndefined();
  });

  it('a custom pin uses the nearest desk', () => {
    s().setCustody('safe_zone');
    s().setPin({ latitude: 42.2736, longitude: -71.8047 });
    expect(s().draft.safeZoneId).toBe('police');
  });
});
