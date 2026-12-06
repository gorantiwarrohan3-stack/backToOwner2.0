import type { ChatMessage, Item, Match } from '@/types';

/** Seed data for the mock repository. Screens must never import this file. */

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

export const HERO_MATCH_ID = 'match-airpods';
export const POSSIBLE_MATCH_ID = 'match-earbuds';
export const CHAT_MATCH_ID = 'match-calc';

export function buildSeedItems(now: number): Item[] {
  return [
    {
      id: 'found-airpods',
      status: 'found',
      category: 'Electronics',
      title: 'White earbud case',
      aiTags: [
        { label: 'Earbuds', kept: true },
        { label: 'White', kept: true },
        { label: 'Charging case', kept: true },
      ],
      userWords: 'AirPods case, small scratch on lid.',
      buildingId: 'gordon',
      floor: '2nd',
      custody: 'safe_zone',
      safeZoneId: 'lib-desk',
      ownerCheckQuestion: 'What sticker is on the case?',
      createdAt: now - 3 * HOUR,
    },
    {
      id: 'lost-bottle',
      status: 'lost',
      category: 'Bottles',
      title: 'Black water bottle',
      aiTags: [],
      buildingId: 'fuller',
      floor: '2nd',
      custody: 'with_finder',
      createdAt: now - DAY,
    },
    {
      id: 'found-calc',
      status: 'found',
      category: 'Electronics',
      title: 'TI-84 calculator',
      aiTags: [{ label: 'Calculator', kept: true }],
      buildingId: 'campus',
      floor: '1st',
      custody: 'safe_zone',
      safeZoneId: 'cc-info',
      createdAt: now - DAY,
    },
    {
      id: 'found-keys',
      status: 'found',
      category: 'Keys',
      title: 'Keys on a red lanyard',
      aiTags: [{ label: 'Keys', kept: true }],
      buildingId: 'ak',
      floor: '1st',
      custody: 'with_finder',
      createdAt: now - 5 * HOUR,
    },
    {
      id: 'lost-id',
      status: 'lost',
      category: 'ID cards',
      title: 'WPI ID card',
      aiTags: [],
      buildingId: 'higgins',
      floor: '1st',
      custody: 'with_finder',
      createdAt: now - 2 * DAY,
    },
    {
      id: 'found-umbrella',
      status: 'found',
      category: 'Other',
      title: 'Black umbrella',
      aiTags: [],
      buildingId: 'fuller',
      floor: '1st',
      custody: 'left_in_place',
      createdAt: now - 2 * DAY,
    },
    {
      id: 'lost-hoodie',
      status: 'lost',
      category: 'Clothing',
      title: 'Green WPI hoodie',
      aiTags: [],
      buildingId: 'campus',
      floor: '2nd',
      custody: 'with_finder',
      createdAt: now - 3 * DAY,
    },
    {
      id: 'found-book',
      status: 'found',
      category: 'Books',
      title: 'Physics textbook',
      aiTags: [{ label: 'Book', kept: true }],
      buildingId: 'gordon',
      floor: '3rd',
      custody: 'safe_zone',
      safeZoneId: 'lib-desk',
      createdAt: now - 4 * DAY,
    },
    {
      id: 'found-earbuds',
      status: 'found',
      category: 'Electronics',
      title: 'Wireless earbuds',
      aiTags: [{ label: 'Earbuds', kept: true }],
      buildingId: 'gordon',
      floor: '1st',
      custody: 'with_finder',
      ownerCheckQuestion: 'What marks are on the earbuds?',
      createdAt: now - 2 * HOUR,
    },
    // The signed-in user's own lost reports.
    {
      id: 'lost-airpods',
      status: 'lost',
      category: 'Electronics',
      title: 'White AirPods Pro',
      aiTags: [],
      userWords: 'White AirPods Pro, cat sticker on case. Gordon Library, ~11am.',
      buildingId: 'gordon',
      floor: '2nd',
      custody: 'with_finder',
      createdAt: now - 6 * HOUR,
      mine: true,
    },
    {
      id: 'lost-earbuds',
      status: 'lost',
      category: 'Electronics',
      title: 'White earbuds',
      aiTags: [],
      buildingId: 'gordon',
      floor: '1st',
      custody: 'with_finder',
      createdAt: now - 8 * HOUR,
      mine: true,
    },
    {
      id: 'lost-calc',
      status: 'lost',
      category: 'Electronics',
      title: 'TI-84 calculator',
      aiTags: [],
      buildingId: 'campus',
      floor: '1st',
      custody: 'with_finder',
      createdAt: now - 26 * HOUR,
      mine: true,
    },
  ];
}

export function buildSeedMatches(): Match[] {
  return [
    {
      id: HERO_MATCH_ID,
      lostItemId: 'lost-airpods',
      foundItemId: 'found-airpods',
      strength: 'strong',
      status: 'new',
      clues: [
        {
          kind: 'item',
          state: 'agree',
          title: 'Same kind of item.',
          detail: 'Photo shows a white earbud case',
          aiRead: true,
        },
        {
          kind: 'place',
          state: 'agree',
          title: 'Same place.',
          detail: 'Found in Gordon Library — where you said you lost it.',
        },
        {
          kind: 'time',
          state: 'agree',
          title: 'Right time.',
          detail: 'Found 3h after you lost it.',
        },
        {
          kind: 'detail',
          state: 'unclear',
          title: "Can't confirm sticker.",
          detail: 'Not visible in the photo (case is face-down).',
        },
      ],
    },
    {
      id: POSSIBLE_MATCH_ID,
      lostItemId: 'lost-earbuds',
      foundItemId: 'found-earbuds',
      strength: 'possible',
      status: 'new',
      clues: [
        {
          kind: 'item',
          state: 'agree',
          title: 'Same kind of item.',
          detail: 'Photo shows white wireless earbuds',
          aiRead: true,
        },
        {
          kind: 'place',
          state: 'agree',
          title: 'Same place.',
          detail: 'Found in Gordon Library — where you said you lost it.',
        },
        {
          kind: 'time',
          state: 'unclear',
          title: "Can't confirm time.",
          detail: "Your report doesn't say when you lost it.",
        },
        {
          kind: 'detail',
          state: 'unclear',
          title: "Can't confirm marks.",
          detail: 'Neither post mentions a mark, sticker or case.',
        },
      ],
    },
    {
      id: CHAT_MATCH_ID,
      lostItemId: 'lost-calc',
      foundItemId: 'found-calc',
      strength: 'very_strong',
      status: 'chatting',
      clues: [
        {
          kind: 'item',
          state: 'agree',
          title: 'Same kind of item.',
          detail: 'Photo shows a graphing calculator',
          aiRead: true,
        },
        {
          kind: 'place',
          state: 'agree',
          title: 'Same place.',
          detail: 'Found in Campus Center — where you said you lost it.',
        },
        {
          kind: 'time',
          state: 'agree',
          title: 'Right time.',
          detail: 'Found a few hours after you lost it.',
        },
        {
          kind: 'detail',
          state: 'agree',
          title: 'Same detail.',
          detail: 'Your words and the finder’s words agree.',
        },
      ],
    },
  ];
}

export function buildSeedMessages(now: number): ChatMessage[] {
  return [
    {
      id: 'm1',
      matchId: CHAT_MATCH_ID,
      from: 'finder',
      text: 'Hi! I left the calculator at the Campus Center Info Desk.',
      at: now - 2 * HOUR,
    },
    {
      id: 'm2',
      matchId: CHAT_MATCH_ID,
      from: 'me',
      text: 'Amazing, thank you!',
      at: now - 2 * HOUR + 60_000,
    },
    {
      id: 'm3',
      matchId: CHAT_MATCH_ID,
      from: 'finder',
      text: 'Desk is open till 10pm.',
      at: now - HOUR,
    },
  ];
}

/** Chat thread ids that start with an unread dot. */
export const SEED_UNREAD: Record<string, boolean> = { [CHAT_MATCH_ID]: true };
