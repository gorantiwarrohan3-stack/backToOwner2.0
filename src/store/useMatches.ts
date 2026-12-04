import { create } from 'zustand';
import { buildSeedMatches } from '@/data/seed';
import type { Match } from '@/types';

interface MatchesState {
  matches: Match[];
  update: (id: string, patch: Partial<Match>) => void;
  reset: () => void;
}

export const useMatches = create<MatchesState>((set) => ({
  matches: buildSeedMatches(),
  update: (id, patch) =>
    set((s) => ({ matches: s.matches.map((m) => (m.id === id ? { ...m, ...patch } : m)) })),
  reset: () => set({ matches: buildSeedMatches() }),
}));
