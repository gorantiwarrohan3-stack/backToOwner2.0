export type ItemStatus = 'lost' | 'found';
export type Category =
  'Electronics' | 'Keys' | 'ID cards' | 'Bottles' | 'Clothing' | 'Books' | 'Bags' | 'Other';
export type Strength = 'very_strong' | 'strong' | 'possible';

export interface AiTag {
  label: string;
  kept: boolean;
}

export interface Item {
  id: string;
  status: ItemStatus;
  category: Category;
  title: string;
  photoUri?: string;
  aiTags: AiTag[];
  userWords?: string;
  /** Set for campus buildings. A custom pin has no building. */
  buildingId?: string;
  /** Exact spot dropped on the map (internal only, never shown). */
  pin?: { latitude: number; longitude: number };
  floor?: string;
  placeNote?: string;
  custody: 'with_finder' | 'safe_zone' | 'left_in_place';
  safeZoneId?: string;
  ownerCheckQuestion?: string;
  /** Lost reports: a detail only the owner would know. */
  knownDetail?: string;
  /** Lost reports: "Just now", "Today", ... */
  lostWhen?: string;
  createdAt: number;
  closed?: boolean;
  mine?: boolean;
}

export type ItemDraft = Omit<Item, 'id' | 'createdAt' | 'closed'>;

export interface Clue {
  kind: 'item' | 'place' | 'time' | 'detail';
  state: 'agree' | 'unclear';
  title: string;
  detail: string;
  aiRead?: boolean;
}

/** What the owner sent for the owner check. Decides the chat's first caption. */
export type OwnerCheckOutcome = 'answered' | 'blank' | 'dont_remember';

export interface Match {
  id: string;
  lostItemId: string;
  foundItemId: string;
  strength: Strength;
  clues: Clue[];
  status: 'new' | 'verifying' | 'chatting' | 'pickup_set' | 'reunited' | 'dismissed';
  notMineReasons?: string[];
  ownerCheck?: OwnerCheckOutcome;
  pickup?: { safeZoneId: string; timeISO: string; code: string };
}

export interface ChatMessage {
  id: string;
  matchId: string;
  from: 'me' | 'finder';
  text: string;
  at: number;
}

/** One row of the Chats tab. */
export interface ChatThread {
  matchId: string;
  itemTitle: string;
  lastMessage: string;
  lastAt: number;
  unread: boolean;
}

export interface ItemFilter {
  status?: ItemStatus | 'all';
  categories?: Category[];
  query?: string;
  includeClosed?: boolean;
  /** Only the signed-in user's own posts. */
  mine?: boolean;
}

export interface MatchCheckResult {
  compared: number;
  possibleOwners: number;
  matchId?: string;
}

/** In-progress Report Found / Report Lost form (not yet an Item). */
export interface ReportDraft {
  status: ItemStatus;
  photoUri?: string;
  aiTags: AiTag[];
  category?: Category;
  categoryFromAi: boolean;
  userWords: string;
  buildingId?: string;
  locationFromGps: boolean;
  /** Spot dropped on the map (internal only, never shown). */
  pin?: { latitude: number; longitude: number };
  floor?: string;
  placeNote: string;
  custody: Item['custody'];
  /** The desk to hand over to. Derived (see `withSafeZone`); only set when custody is 'safe_zone'. */
  safeZoneId?: string;
  /** A desk the user chose by hand via "Change desk"; survives building changes. */
  pickedSafeZoneId?: string;
  blurPhoto: boolean;
  ownerCheckQuestion: string;
  knownDetail: string;
  lostWhen?: string;
}
