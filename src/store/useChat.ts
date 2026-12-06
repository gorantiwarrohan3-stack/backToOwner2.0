import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { applyChatOverlay, extractChatOverlay, type ChatOverlay } from '@/data/overlay';
import { buildSeedMessages, SEED_UNREAD } from '@/data/seed';
import type { ChatMessage } from '@/types';
import { DEMO_KEYS, DEMO_STORAGE_VERSION, demoStorage, discardOldVersion } from './persistence';

interface ChatState {
  messages: ChatMessage[];
  unread: Record<string, boolean>;
  add: (message: ChatMessage) => void;
  markRead: (matchId: string) => void;
  reset: () => void;
}

const seedIds = () => new Set(buildSeedMessages(0).map((m) => m.id));

export const useChat = create<ChatState>()(
  persist(
    (set) => ({
      messages: buildSeedMessages(Date.now()),
      unread: { ...SEED_UNREAD },
      add: (message) => set((s) => ({ messages: [...s.messages, message] })),
      markRead: (matchId) => set((s) => ({ unread: { ...s.unread, [matchId]: false } })),
      reset: () => set({ messages: buildSeedMessages(Date.now()), unread: { ...SEED_UNREAD } }),
    }),
    {
      name: DEMO_KEYS.chat,
      version: DEMO_STORAGE_VERSION,
      storage: demoStorage,
      migrate: discardOldVersion,
      partialize: (s): ChatOverlay => extractChatOverlay(s.messages, s.unread, seedIds()),
      merge: (saved, current) => ({
        ...current,
        ...applyChatOverlay(buildSeedMessages(Date.now()), { ...SEED_UNREAD }, saved),
      }),
    },
  ),
);
