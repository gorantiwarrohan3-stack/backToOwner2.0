import { create } from 'zustand';
import type { ItemStatus, ReportDraft } from '@/types';

function emptyDraft(status: ItemStatus): ReportDraft {
  return {
    status,
    aiTags: [],
    categoryFromAi: false,
    userWords: '',
    locationFromGps: false,
    placeNote: '',
    custody: 'with_finder',
    blurPhoto: true,
    ownerCheckQuestion: '',
  };
}

interface ReportDraftState {
  draft: ReportDraft;
  start: (status: ItemStatus) => void;
  patch: (patch: Partial<ReportDraft>) => void;
  reset: () => void;
}

export const useReportDraft = create<ReportDraftState>((set) => ({
  draft: emptyDraft('found'),
  start: (status) => set({ draft: emptyDraft(status) }),
  patch: (patch) => set((s) => ({ draft: { ...s.draft, ...patch } })),
  reset: () => set({ draft: emptyDraft('found') }),
}));
