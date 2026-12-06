import { useChat } from '@/store/useChat';
import { useClaimDraft } from '@/store/useClaimDraft';
import { useItems } from '@/store/useItems';
import { useMatches } from '@/store/useMatches';
import { useReportDraft } from '@/store/useReportDraft';
import { clearPrefsStorage, useSettings } from '@/store/useSettings';
import type { AiTag, Category, ChatMessage, Item, ItemFilter } from '@/types';
import { matchesEndedByClose, ownerCheckOutcome, pickupBlocksClose } from '@/utils/match';
import { buildThreads } from '@/utils/threads';
import { generatePickupCode } from '@/utils/pickup';
import { BUILDINGS, SAFE_ZONES } from './campus';
import { HERO_MATCH_ID } from './seed';
import type { Repository } from './repository';

function delay<T>(value: T, min = 300, max = 900): Promise<T> {
  const ms = min + Math.random() * (max - min);
  return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}

let counter = 0;
function nextId(prefix: string): string {
  counter += 1;
  return `${prefix}-${Date.now().toString(36)}-${counter}`;
}

/** "midnight", "10pm" or null (24/7) for the finder's "Desk is open till ..." line. */
function closingWord(closesAtHour: number | null): string | null {
  if (closesAtHour === null) return null;
  if (closesAtHour === 24) return 'midnight';
  return `${closesAtHour % 12 || 12}${closesAtHour < 12 || closesAtHour === 24 ? 'am' : 'pm'}`;
}

/** The seeded conversation after the owner check: finder, user, finder (PRD T2-4). */
function finderScript(
  matchId: string,
  safeZoneId: string | undefined,
): { from: ChatMessage['from']; text: string }[] {
  if (matchId === HERO_MATCH_ID) {
    return [
      {
        from: 'finder',
        text: "Yes, that's the sticker! I gave them to the Library Service Desk.",
      },
      { from: 'me', text: 'Thank you!! When can I get them?' },
      { from: 'finder', text: 'Desk is open till midnight. Pick any time 🙂' },
    ];
  }
  const zone = SAFE_ZONES.find((z) => z.id === safeZoneId);
  const closes = zone ? closingWord(zone.closesAtHour) : null;
  const hoursLine = !zone
    ? 'Pick a staffed Safe Zone and a time that suits you 🙂'
    : closes
      ? `Desk is open till ${closes}. Pick any time 🙂`
      : 'Desk is staffed 24/7. Pick any time 🙂';
  return [
    {
      from: 'finder',
      text: zone
        ? `Yes, that's it! I gave it to the ${zone.name}.`
        : "Yes, that's it! I have it with me.",
    },
    { from: 'me', text: 'Thank you!! When can I get it?' },
    { from: 'finder', text: hoursLine },
  ];
}

function buildingName(id: string | undefined): string {
  return BUILDINGS.find((b) => b.id === id)?.name ?? '';
}

function applyFilter(items: Item[], filter: ItemFilter = {}): Item[] {
  const query = filter.query?.trim().toLowerCase() ?? '';
  return items
    .filter((i) => filter.includeClosed || !i.closed)
    .filter((i) => !filter.mine || i.mine)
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

const WRONG_TAG = 'Soap';

const DEMO_TAGS: AiTag[] = [
  { label: 'Earbuds', kept: true },
  { label: 'White', kept: true },
  { label: 'Charging case', kept: true },
  // Deliberately wrong: tests whether users catch AI errors.
  { label: 'Headphones', kept: false },
  { label: WRONG_TAG, kept: false },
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
    // Read the store after the delay, so a response never describes older data than the
    // moment it is delivered (a slow call must not resurrect items closed in the meantime).
    await delay(null, 150, 300);
    return applyFilter(useItems.getState().items, filter);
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
    const { matches } = useMatches.getState();
    // A set pickup must finish first: the item stays open and the match untouched.
    if (pickupBlocksClose(id, matches)) return;
    useItems.getState().update(id, { closed: true });
    // Live matches on this item end too, so the banner, bell dot and chat clear.
    for (const m of matchesEndedByClose(id, matches)) {
      useMatches.getState().update(m.id, { status: 'dismissed' });
    }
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

  async submitOwnerCheck(matchId, answer, _extraPhotoUri, questions = [], dontRemember = false) {
    await delay(null);
    const matches = useMatches.getState();
    const match = matches.matches.find((m) => m.id === matchId);
    if (!match) return;
    // Idempotent: only a new or verifying match moves on, and the thread is seeded once.
    if (match.status !== 'new' && match.status !== 'verifying') return;
    matches.update(matchId, {
      status: 'chatting',
      ownerCheck: ownerCheckOutcome(answer, dontRemember),
    });
    const chat = useChat.getState();
    if (chat.messages.some((m) => m.matchId === matchId)) return;
    const found = useItems.getState().items.find((i) => i.id === match.foundItemId);
    const script: { from: ChatMessage['from']; text: string }[] = [];
    const asked = questions.map((q) => q.trim()).filter(Boolean);
    if (asked.length) script.push({ from: 'me', text: asked.join('\n') });
    script.push(...finderScript(matchId, found?.safeZoneId));
    const base = Date.now() - script.length * 1000;
    script.forEach((line, i) => {
      chat.add({ id: nextId('msg'), matchId, ...line, at: base + i * 1000 });
    });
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
    return buildThreads(useMatches.getState().matches, useItems.getState().items, messages, unread);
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
    const hideMistakes = useSettings.getState().hideAiMistakes;
    return DEMO_TAGS.filter((t) => !(hideMistakes && t.label === WRONG_TAG)).map((t) => ({
      ...t,
    }));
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
    useSettings.getState().resetPrefs();
    // After the resets above, so their own writes cannot repopulate the cleared keys.
    // Theme is stored separately and stays.
    await Promise.all([
      useItems.persist.clearStorage(),
      useMatches.persist.clearStorage(),
      useChat.persist.clearStorage(),
      clearPrefsStorage(),
    ]);
  },

  subscribe(listener) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};
