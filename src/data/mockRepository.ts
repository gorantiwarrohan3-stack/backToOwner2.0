import { useChat } from '@/store/useChat';
import { useClaimDraft } from '@/store/useClaimDraft';
import { useItems } from '@/store/useItems';
import { useMatches } from '@/store/useMatches';
import { useReportDraft } from '@/store/useReportDraft';
import type { AiTag, Category, ChatMessage, ChatThread, Item, ItemFilter } from '@/types';
import { BUILDINGS } from './campus';
import { HERO_MATCH_ID } from './seed';
import type { Repository } from './repository';

const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

function delay<T>(value: T, min = 300, max = 900): Promise<T> {
  const ms = min + Math.random() * (max - min);
  return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}

let counter = 0;
function nextId(prefix: string): string {
  counter += 1;
  return `${prefix}-${Date.now().toString(36)}-${counter}`;
}

export function generatePickupCode(): string {
  let code = '';
  for (let i = 0; i < 4; i += 1) {
    code += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
  }
  return code;
}

function buildingName(id: string | undefined): string {
  return BUILDINGS.find((b) => b.id === id)?.name ?? '';
}

function applyFilter(items: Item[], filter: ItemFilter = {}): Item[] {
  const query = filter.query?.trim().toLowerCase() ?? '';
  return items
    .filter((i) => filter.includeClosed || !i.closed)
    .filter((i) => !filter.status || filter.status === 'all' || i.status === filter.status)
    .filter((i) => !filter.categories?.length || filter.categories.includes(i.category))
    .filter(
      (i) =>
        !query ||
        i.title.toLowerCase().includes(query) ||
        buildingName(i.buildingId).toLowerCase().includes(query),
    )
    .sort((a, b) => b.createdAt - a.createdAt);
}

const GENERIC_TAGS: Record<Category, string[]> = {
  Electronics: ['Electronics', 'Device'],
  Keys: ['Keys', 'Metal'],
  'ID cards': ['Card', 'ID'],
  Bottles: ['Bottle', 'Container'],
  Clothing: ['Clothing', 'Fabric'],
  Books: ['Book', 'Paper'],
  Bags: ['Bag', 'Strap'],
  Other: ['Object'],
};

const DEMO_TAGS: AiTag[] = [
  { label: 'Earbuds', kept: true },
  { label: 'White', kept: true },
  { label: 'Charging case', kept: true },
  // Deliberately wrong: tests whether users catch AI errors.
  { label: 'Headphones', kept: false },
  { label: 'Soap', kept: false },
];

const listeners = new Set<() => void>();
function notify(): void {
  listeners.forEach((l) => l());
}
useItems.subscribe(notify);
useMatches.subscribe(notify);
useChat.subscribe(notify);

export const mockRepository: Repository = {
  async listItems(filter) {
    return delay(applyFilter(useItems.getState().items, filter), 150, 300);
  },

  async getItem(id) {
    return useItems.getState().items.find((i) => i.id === id);
  },

  async createItem(draft) {
    const item: Item = { ...draft, id: nextId('item'), createdAt: Date.now(), mine: true };
    await delay(null, 600, 900);
    useItems.getState().add(item);
    return item;
  },

  async closeItem(id) {
    useItems.getState().update(id, { closed: true });
  },

  async listMatches() {
    return useMatches.getState().matches;
  },

  async getMatch(id) {
    return useMatches.getState().matches.find((m) => m.id === id);
  },

  async beginVerification(id) {
    const match = useMatches.getState().matches.find((m) => m.id === id);
    if (match?.status !== 'new') return;
    useMatches.getState().update(id, { status: 'verifying' });
  },

  async dismissMatch(id, reasons) {
    const match = useMatches.getState().matches.find((m) => m.id === id);
    if (match?.status !== 'new' && match?.status !== 'verifying') return;
    useMatches.getState().update(id, { status: 'dismissed', notMineReasons: reasons });
  },

  async submitOwnerCheck(matchId) {
    await delay(null);
    const matches = useMatches.getState();
    const match = matches.matches.find((m) => m.id === matchId);
    if (!match) return;
    matches.update(matchId, { status: 'chatting' });
    const chat = useChat.getState();
    if (!chat.messages.some((m) => m.matchId === matchId)) {
      const at = Date.now();
      chat.add({
        id: nextId('msg'),
        matchId,
        from: 'finder',
        text: "Yes, that's the sticker! I gave them to the Library Service Desk.",
        at,
      });
    }
  },

  async setPickup(matchId, safeZoneId, timeISO) {
    await delay(null, 300, 500);
    const matches = useMatches.getState();
    const existing = matches.matches.find((m) => m.id === matchId);
    const code = existing?.pickup?.code ?? generatePickupCode();
    matches.update(matchId, { status: 'pickup_set', pickup: { safeZoneId, timeISO, code } });
    const updated = useMatches.getState().matches.find((m) => m.id === matchId);
    if (!updated) throw new Error('Match not found');
    return updated;
  },

  async closeMatch(matchId) {
    const matches = useMatches.getState();
    const match = matches.matches.find((m) => m.id === matchId);
    if (!match) return;
    matches.update(matchId, { status: 'reunited' });
    useItems.getState().update(match.lostItemId, { closed: true });
    useItems.getState().update(match.foundItemId, { closed: true });
  },

  async listThreads() {
    const { messages, unread } = useChat.getState();
    const { matches } = useMatches.getState();
    const { items } = useItems.getState();
    const threads: ChatThread[] = [];
    for (const match of matches) {
      const thread = messages.filter((m) => m.matchId === match.id);
      const last = thread[thread.length - 1];
      if (!last) continue;
      const title = items.find((i) => i.id === match.foundItemId)?.title ?? 'Item';
      threads.push({
        matchId: match.id,
        itemTitle: title,
        lastMessage: last.text,
        lastAt: last.at,
        unread: !!unread[match.id],
      });
    }
    return threads.sort((a, b) => b.lastAt - a.lastAt);
  },

  async listMessages(matchId) {
    return useChat.getState().messages.filter((m) => m.matchId === matchId);
  },

  async sendMessage(matchId, text) {
    const message: ChatMessage = {
      id: nextId('msg'),
      matchId,
      from: 'me',
      text,
      at: Date.now(),
    };
    useChat.getState().add(message);
    // Mocked finder auto-reply.
    setTimeout(() => {
      useChat.getState().add({
        id: nextId('msg'),
        matchId,
        from: 'finder',
        text: 'Got it 👍',
        at: Date.now(),
      });
    }, 1500);
    return message;
  },

  async markThreadRead(matchId) {
    useChat.getState().markRead(matchId);
  },

  async suggestTags(photoUri, category) {
    await delay(null, 500, 800);
    if (!photoUri) return [];
    if (category && category !== 'Electronics') {
      return GENERIC_TAGS[category].map((label) => ({ label, kept: true }));
    }
    return DEMO_TAGS.map((t) => ({ ...t }));
  },

  async runMatchCheck() {
    await delay(null, 1000, 1300);
    const matches = useMatches.getState();
    const hero = matches.matches.find((m) => m.id === HERO_MATCH_ID);
    if (hero && hero.status === 'dismissed') matches.update(HERO_MATCH_ID, { status: 'new' });
    return { compared: 14, possibleOwners: 1, matchId: HERO_MATCH_ID };
  },

  async resetDemo() {
    useItems.getState().reset();
    useMatches.getState().reset();
    useChat.getState().reset();
    useReportDraft.getState().reset();
    useClaimDraft.getState().reset();
  },

  subscribe(listener) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};
