import type { Item, Match } from '@/types';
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
