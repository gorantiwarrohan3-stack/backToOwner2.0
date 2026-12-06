/** Pure helpers for the pickup flow (T2-5 / T2-6): the code, the time chips and closing hours. */

/** No I, L, O, 0 or 1: nothing that can be misread at the desk. */
export const PICKUP_CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const PICKUP_CODE_LENGTH = 4;

export function generatePickupCode(random: () => number = Math.random): string {
  let code = '';
  for (let i = 0; i < PICKUP_CODE_LENGTH; i += 1) {
    code += PICKUP_CODE_CHARS[Math.floor(random() * PICKUP_CODE_CHARS.length)];
  }
  return code;
}

/** "4:00pm". */
export function formatPickupTime(at: Date | number | string): string {
  const d = new Date(at);
  const h = d.getHours() % 12 || 12;
  const m = String(d.getMinutes()).padStart(2, '0');
  return `${h}:${m}${d.getHours() < 12 ? 'am' : 'pm'}`;
}

export interface TimeChipSpec {
  id: 'now' | 'hour-1' | 'hour-2';
  label: string;
  at: Date;
}

/**
 * "Now" plus the next two upcoming rounded hours. Hours that fall after midnight are dropped,
 * because T2-6 always says "Today".
 */
export function buildTimeChips(now: Date = new Date()): TimeChipSpec[] {
  const chips: TimeChipSpec[] = [{ id: 'now', label: 'Now', at: new Date(now) }];
  const ids = ['hour-1', 'hour-2'] as const;
  ids.forEach((id, i) => {
    const at = new Date(now);
    at.setHours(now.getHours() + 1 + i, 0, 0, 0);
    if (at.getDate() === now.getDate()) chips.push({ id, label: formatPickupTime(at), at });
  });
  return chips;
}

/** True when the desk is already closed at that time. `closesAtHour: null` means 24/7. */
export function isClosedAt(zone: { closesAtHour: number | null }, at: Date | number): boolean {
  if (zone.closesAtHour === null) return false;
  const d = new Date(at);
  return d.getHours() * 60 + d.getMinutes() >= zone.closesAtHour * 60;
}

/** The first chip that is open at the desk, or undefined when all are closed. */
export function firstOpenChip(
  chips: readonly TimeChipSpec[],
  zone: { closesAtHour: number | null },
): TimeChipSpec | undefined {
  return chips.find((c) => !isClosedAt(zone, c.at));
}

/** The default selection: first rounded-hour chip, else "Now". */
export function defaultChip(chips: readonly TimeChipSpec[]): TimeChipSpec {
  return chips.find((c) => c.id !== 'now') ?? chips[0];
}

export const PICKUP_PASSED_COPY = 'Pickup time passed. Your code is still valid until collected.';

/** What the Home card shows for a pickup: its time label and whether that time has passed. */
export function pickupCardState(
  timeISO: string,
  now: number = Date.now(),
): { timeLabel: string; passed: boolean } {
  return { timeLabel: formatPickupTime(timeISO), passed: now > new Date(timeISO).getTime() };
}
