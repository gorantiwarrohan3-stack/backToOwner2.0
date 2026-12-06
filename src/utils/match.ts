import type { Item, Match, OwnerCheckOutcome } from '@/types';
import { floorLabel } from './place';

/** A match the user still has to act on (drives the Home banner and the bell dot). */
export function isAlertActive(match: Pick<Match, 'status'> | undefined): boolean {
  return match?.status === 'new' || match?.status === 'verifying';
}

/** Lock-screen body: "3 clues agree, 1 unclear. Tap to see why." */
export function clueSummary(match: Pick<Match, 'clues'>): string {
  const agree = match.clues.filter((c) => c.state === 'agree').length;
  const unclear = match.clues.length - agree;
  const agreePart = `${agree} ${agree === 1 ? 'clue agrees' : 'clues agree'}`;
  return unclear > 0 ? `${agreePart}, ${unclear} unclear` : agreePart;
}

/** "Gordon Library 2nd fl." for the comparison columns. */
function placeSentence(buildingName: string, floor?: string): string {
  return [buildingName, floor ? floorLabel(floor) : ''].filter(Boolean).join(' ') + '.';
}

/**
 * Text under a thumbnail on the Match Card. Found reports show the finder's words in quotes;
 * lost reports show the owner's words as written.
 */
export function reportBlurb(item: Item, buildingName: string): string {
  const place = placeSentence(buildingName, item.floor);
  const words = item.userWords?.trim();
  if (!words) return `${item.title}. ${place}`;
  if (item.status === 'found') return `"${words}" ${place}`;
  return buildingName && words.includes(buildingName) ? words : `${words} ${place}`;
}

/** A flag beats text: "I don't remember" wins, then a typed answer, else blank. */
export function ownerCheckOutcome(answer: string, dontRemember: boolean): OwnerCheckOutcome {
  if (dontRemember) return 'dont_remember';
  return answer.trim() ? 'answered' : 'blank';
}

/** First caption in the chat. Matches that predate the check count as answered. */
export function ownerCheckCaption(outcome: OwnerCheckOutcome | undefined): string {
  switch (outcome) {
    case 'blank':
      return "You didn't answer the owner check";
    case 'dont_remember':
      return "You said you don't remember";
    default:
      return 'You answered the owner check ✓';
  }
}

/** The match whose pickup is set and not yet collected. With several, the earliest time wins. */
export function activePickupMatch(matches: Match[] | undefined): Match | undefined {
  return (matches ?? [])
    .filter((m) => m.status === 'pickup_set' && !!m.pickup)
    .sort(
      (a, b) => new Date(a.pickup!.timeISO).getTime() - new Date(b.pickup!.timeISO).getTime(),
    )[0];
}

/** Statuses where closing a post also ends the match. */
const ENDABLE: Match['status'][] = ['new', 'verifying', 'chatting'];

/** Matches that reference this item as either report. */
function matchesOf(itemId: string, matches: readonly Match[] | undefined): Match[] {
  return (matches ?? []).filter((m) => m.lostItemId === itemId || m.foundItemId === itemId);
}

/** Matches that closing this item dismisses (new, verifying or chatting). */
export function matchesEndedByClose(itemId: string, matches: readonly Match[] | undefined) {
  return matchesOf(itemId, matches).filter((m) => ENDABLE.includes(m.status));
}

/** True while a pickup is set for a match on this item: "Close post" is off until it ends. */
export function pickupBlocksClose(itemId: string, matches: readonly Match[] | undefined): boolean {
  return matchesOf(itemId, matches).some((m) => m.status === 'pickup_set');
}

export const FINISH_PICKUP_HINT = 'Finish your pickup first';
