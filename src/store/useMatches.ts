import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { applyMatchesOverlay, extractMatchesOverlay, type MatchesOverlay } from '@/data/overlay';
import { buildSeedMatches } from '@/data/seed';
import type { Match } from '@/types';
import { DEMO_KEYS, DEMO_STORAGE_VERSION, demoStorage, discardOldVersion } from './persistence';

interface MatchesState {
  matches: Match[];
  update: (id: string, patch: Partial<Match>) => void;
  reset: () => void;
}

export const useMatches = create<MatchesState>()(
  persist(
    (set) => ({
      matches: buildSeedMatches(),
      update: (id, patch) =>
        set((s) => ({ matches: s.matches.map((m) => (m.id === id ? { ...m, ...patch } : m)) })),
      reset: () => set({ matches: buildSeedMatches() }),
    }),
    {
      name: DEMO_KEYS.matches,
      version: DEMO_STORAGE_VERSION,
      storage: demoStorage,
      migrate: discardOldVersion,
      partialize: (s): MatchesOverlay => extractMatchesOverlay(s.matches),
      merge: (saved, current) => ({
        ...current,
        matches: applyMatchesOverlay(buildSeedMatches(), saved),
      }),
    },
  ),
);
