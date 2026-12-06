import { BUILDINGS, SAFE_ZONES } from '@/data/campus';
import type { ReportDraft } from '@/types';
import { nearestSafeZone } from './geo';

type Where = Pick<ReportDraft, 'buildingId' | 'pin' | 'pickedSafeZoneId'>;

/** The desk to offer: the one picked by hand, else the nearest to the building or pin. */
export function suggestedSafeZoneId(d: Where): string | undefined {
  if (d.pickedSafeZoneId) return d.pickedSafeZoneId;
  const building = BUILDINGS.find((b) => b.id === d.buildingId);
  const from = building ?? d.pin;
  return from ? nearestSafeZone(from, SAFE_ZONES)?.id : undefined;
}

/**
 * The only place `draft.safeZoneId` is computed. Set when "Handed to desk" is the custody,
 * cleared for "With me" and "Left where I found it".
 */
export function withSafeZone(draft: ReportDraft): ReportDraft {
  return {
    ...draft,
    safeZoneId: draft.custody === 'safe_zone' ? suggestedSafeZoneId(draft) : undefined,
  };
}
