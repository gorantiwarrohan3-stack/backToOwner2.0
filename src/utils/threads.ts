import type { ChatMessage, ChatThread, Item, Match } from '@/types';

/**
 * Chat threads derived from messages: one per match that has at least one message and was
 * not dismissed. The last message and time come from the newest message. Newest first.
 */
export function buildThreads(
  matches: readonly Match[],
  items: readonly Item[],
  messages: readonly ChatMessage[],
  unread: Readonly<Record<string, boolean>>,
): ChatThread[] {
  const threads: ChatThread[] = [];
  for (const match of matches) {
    if (match.status === 'dismissed') continue;
    const mine = messages.filter((m) => m.matchId === match.id);
    if (mine.length === 0) continue;
    const last = mine.reduce((a, b) => (b.at >= a.at ? b : a));
    threads.push({
      matchId: match.id,
      itemTitle: items.find((i) => i.id === match.foundItemId)?.title ?? 'Item',
      lastMessage: last.text,
      lastAt: last.at,
      unread: !!unread[match.id],
    });
  }
  return threads.sort((a, b) => b.lastAt - a.lastAt);
}
