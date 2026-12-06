import type { ChatMessage, Item, Match, OwnerCheckOutcome } from '@/types';

/**
 * Persisted demo state is a small overlay on top of the seed data. Seed data is never stored,
 * and every `apply` function validates what it reads, so a stale, corrupt or hand-edited cache
 * can only be ignored, never break the app.
 */

const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);
const isString = (v: unknown): v is string => typeof v === 'string';
const isNumber = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

const ITEM_STATUS = ['lost', 'found'];
const CUSTODY = ['with_finder', 'safe_zone', 'left_in_place'];
const MATCH_STATUS = ['new', 'verifying', 'chatting', 'pickup_set', 'reunited', 'dismissed'];
const OWNER_CHECK = ['answered', 'blank', 'dont_remember'];
const CODE_PATTERN = /^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{4}$/;

// ---------- Items ----------

export interface ItemsOverlay {
  /** Ids of closed items (seed or posted). */
  closed: string[];
  /** Items the user posted, newest first, with their own `closed` flag. */
  posted: Item[];
}

export function extractItemsOverlay(items: Item[], seedIds: ReadonlySet<string>): ItemsOverlay {
  return {
    closed: items.filter((i) => i.closed && seedIds.has(i.id)).map((i) => i.id),
    posted: items.filter((i) => !seedIds.has(i.id)),
  };
}

function isItem(v: unknown): v is Item {
  return (
    isObject(v) &&
    isString(v.id) &&
    ITEM_STATUS.includes(v.status as string) &&
    isString(v.category) &&
    isString(v.title) &&
    Array.isArray(v.aiTags) &&
    CUSTODY.includes(v.custody as string) &&
    isNumber(v.createdAt)
  );
}

export function applyItemsOverlay(seed: Item[], saved: unknown): Item[] {
  try {
    if (!isObject(saved)) return seed;
    const closed = new Set(
      Array.isArray(saved.closed) ? saved.closed.filter((id): id is string => isString(id)) : [],
    );
    const seedIds = new Set(seed.map((i) => i.id));
    const posted = (Array.isArray(saved.posted) ? saved.posted : []).filter(
      (i): i is Item => isItem(i) && !seedIds.has(i.id),
    );
    return [...posted, ...seed.map((i) => (closed.has(i.id) ? { ...i, closed: true } : i))];
  } catch {
    return seed;
  }
}

// ---------- Matches ----------

export interface MatchState {
  status: Match['status'];
  pickup?: Match['pickup'];
  notMineReasons?: string[];
  ownerCheck?: OwnerCheckOutcome;
}
export type MatchesOverlay = Record<string, MatchState>;

export function extractMatchesOverlay(matches: Match[]): MatchesOverlay {
  const out: MatchesOverlay = {};
  for (const m of matches) {
    out[m.id] = {
      status: m.status,
      pickup: m.pickup,
      notMineReasons: m.notMineReasons,
      ownerCheck: m.ownerCheck,
    };
  }
  return out;
}

function validPickup(v: unknown): Match['pickup'] | undefined {
  if (!isObject(v)) return undefined;
  if (!isString(v.safeZoneId) || !isString(v.timeISO) || !isString(v.code)) return undefined;
  if (Number.isNaN(new Date(v.timeISO).getTime()) || !CODE_PATTERN.test(v.code)) return undefined;
  return { safeZoneId: v.safeZoneId, timeISO: v.timeISO, code: v.code };
}

export function applyMatchesOverlay(seed: Match[], saved: unknown): Match[] {
  try {
    if (!isObject(saved)) return seed;
    return seed.map((m) => {
      const s = saved[m.id];
      if (!isObject(s) || !MATCH_STATUS.includes(s.status as string)) return m;
      const status = s.status as Match['status'];
      const pickup = validPickup(s.pickup);
      // A pickup_set match without a usable pickup would strand T2-6, so keep the seed.
      if (status === 'pickup_set' && !pickup) return m;
      const next: Match = { ...m, status };
      if (pickup) next.pickup = pickup;
      if (Array.isArray(s.notMineReasons) && s.notMineReasons.every(isString)) {
        next.notMineReasons = s.notMineReasons as string[];
      }
      if (OWNER_CHECK.includes(s.ownerCheck as string)) {
        next.ownerCheck = s.ownerCheck as OwnerCheckOutcome;
      }
      return next;
    });
  } catch {
    return seed;
  }
}

// ---------- Chat ----------

export interface ChatOverlay {
  messages: ChatMessage[];
  unread: Record<string, boolean>;
}

export function extractChatOverlay(
  messages: ChatMessage[],
  unread: Record<string, boolean>,
  seedIds: ReadonlySet<string>,
): ChatOverlay {
  return { messages: messages.filter((m) => !seedIds.has(m.id)), unread };
}

function isMessage(v: unknown): v is ChatMessage {
  return (
    isObject(v) &&
    isString(v.id) &&
    isString(v.matchId) &&
    (v.from === 'me' || v.from === 'finder') &&
    isString(v.text) &&
    isNumber(v.at)
  );
}

export function applyChatOverlay(
  seedMessages: ChatMessage[],
  seedUnread: Record<string, boolean>,
  saved: unknown,
): { messages: ChatMessage[]; unread: Record<string, boolean> } {
  const fallback = { messages: seedMessages, unread: seedUnread };
  try {
    if (!isObject(saved)) return fallback;
    const seedIds = new Set(seedMessages.map((m) => m.id));
    const extra = (Array.isArray(saved.messages) ? saved.messages : []).filter(
      (m): m is ChatMessage => isMessage(m) && !seedIds.has(m.id),
    );
    const unread = { ...seedUnread };
    if (isObject(saved.unread)) {
      for (const [k, v] of Object.entries(saved.unread)) if (typeof v === 'boolean') unread[k] = v;
    }
    return { messages: [...seedMessages, ...extra], unread };
  } catch {
    return fallback;
  }
}
