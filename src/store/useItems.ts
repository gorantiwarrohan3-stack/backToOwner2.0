import { create } from 'zustand';
import { buildSeedItems } from '@/data/seed';
import type { Item } from '@/types';

interface ItemsState {
  items: Item[];
  add: (item: Item) => void;
  update: (id: string, patch: Partial<Item>) => void;
  reset: () => void;
}

export const useItems = create<ItemsState>((set) => ({
  items: buildSeedItems(Date.now()),
  add: (item) => set((s) => ({ items: [item, ...s.items] })),
  update: (id, patch) =>
    set((s) => ({ items: s.items.map((i) => (i.id === id ? { ...i, ...patch } : i)) })),
  reset: () => set({ items: buildSeedItems(Date.now()) }),
}));
