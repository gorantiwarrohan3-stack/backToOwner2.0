import { create } from 'zustand';
import { buildSeedMessages, SEED_UNREAD } from '@/data/seed';
import type { ChatMessage } from '@/types';

interface ChatState {
  messages: ChatMessage[];
  unread: Record<string, boolean>;
  add: (message: ChatMessage) => void;
  markRead: (matchId: string) => void;
  reset: () => void;
}

export const useChat = create<ChatState>((set) => ({
  messages: buildSeedMessages(Date.now()),
  unread: { ...SEED_UNREAD },
  add: (message) => set((s) => ({ messages: [...s.messages, message] })),
  markRead: (matchId) => set((s) => ({ unread: { ...s.unread, [matchId]: false } })),
  reset: () => set({ messages: buildSeedMessages(Date.now()), unread: { ...SEED_UNREAD } }),
}));
