import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { applyItemsOverlay, extractItemsOverlay, type ItemsOverlay } from '@/data/overlay';
import { buildSeedItems } from '@/data/seed';
import type { Item } from '@/types';
import { DEMO_KEYS, DEMO_STORAGE_VERSION, demoStorage, discardOldVersion } from './persistence';

interface ItemsState {
  items: Item[];
  add: (item: Item) => void;
  update: (id: string, patch: Partial<Item>) => void;
  reset: () => void;
}

const seedIds = () => new Set(buildSeedItems(0).map((i) => i.id));

export const useItems = create<ItemsState>()(
  persist(
    (set) => ({
      items: buildSeedItems(Date.now()),
      add: (item) => set((s) => ({ items: [item, ...s.items] })),
      update: (id, patch) =>
        set((s) => ({ items: s.items.map((i) => (i.id === id ? { ...i, ...patch } : i)) })),
      reset: () => set({ items: buildSeedItems(Date.now()) }),
    }),
    {
      name: DEMO_KEYS.items,
      version: DEMO_STORAGE_VERSION,
      storage: demoStorage,
      migrate: discardOldVersion,
      partialize: (s): ItemsOverlay => extractItemsOverlay(s.items, seedIds()),
      merge: (saved, current) => ({
        ...current,
        items: applyItemsOverlay(buildSeedItems(Date.now()), saved),
      }),
    },
  ),
);
