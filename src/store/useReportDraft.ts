import { create } from 'zustand';
import { BUILDINGS } from '@/data/campus';
import { withSafeZone } from '@/utils/safeZone';
import type { Category, ItemStatus, ReportDraft } from '@/types';

// The store imports campus data directly (not the repository) to avoid an import cycle.
const getBuilding = (id?: string) => BUILDINGS.find((b) => b.id === id);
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
    knownDetail: '',
  };
}

interface ReportDraftState {
  draft: ReportDraft;
  start: (status: ItemStatus) => void;
  patch: (patch: Partial<ReportDraft>) => void;
  reset: () => void;
  /** New photo: clears AI output so the mock AI runs again. */
  setPhoto: (uri: string) => void;
  skipPhoto: () => void;
  /** Replaces tags and the AI-suggested category (only if the user has not chosen one). */
  applyAiSuggestion: (tags: ReportDraft['aiTags'], category: Category) => void;
  toggleAiTag: (label: string) => void;
  /** Choosing by hand removes the "AI" label. */
  setCategory: (category: Category) => void;
  setBuilding: (buildingId: string, fromGps: boolean) => void;
  /** Drops a custom pin. A pin has no building and no floor. */
  setPin: (pin: { latitude: number; longitude: number }) => void;
  setCustody: (custody: ReportDraft['custody']) => void;
  /** Picks a specific desk and selects the Safe Zone option. */
  setSafeZone: (safeZoneId: string) => void;
}

export const useReportDraft = create<ReportDraftState>((set) => ({
  draft: emptyDraft('found'),
  start: (status) => set({ draft: emptyDraft(status) }),
  patch: (patch) => set((s) => ({ draft: withSafeZone({ ...s.draft, ...patch }) })),
  reset: () => set({ draft: emptyDraft('found') }),

  setPhoto: (uri) =>
    set((s) => ({
      draft: {
        ...s.draft,
        photoUri: uri,
        aiTags: [],
        category: undefined,
        categoryFromAi: false,
      },
    })),
  skipPhoto: () =>
    set((s) => ({
      draft: {
        ...s.draft,
        photoUri: undefined,
        aiTags: [],
        category: undefined,
        categoryFromAi: false,
      },
    })),
  applyAiSuggestion: (tags, category) =>
    set((s) => ({
      draft: {
        ...s.draft,
        aiTags: tags,
        category: s.draft.category ?? category,
        categoryFromAi: s.draft.category ? s.draft.categoryFromAi : true,
      },
    })),
  toggleAiTag: (label) =>
    set((s) => ({
      draft: {
        ...s.draft,
        aiTags: s.draft.aiTags.map((t) => (t.label === label ? { ...t, kept: !t.kept } : t)),
      },
    })),
  setCategory: (category) =>
    set((s) => ({
      draft: {
        ...s.draft,
        category,
        categoryFromAi: s.draft.category === category ? s.draft.categoryFromAi : false,
      },
    })),
  setBuilding: (buildingId, fromGps) =>
    set((s) => ({
      draft: withSafeZone({
        ...s.draft,
        buildingId,
        pin: undefined,
        locationFromGps: fromGps,
        floor: getBuilding(buildingId)?.floors[0],
      }),
    })),
  setPin: (pin) =>
    set((s) => ({
      draft: withSafeZone({
        ...s.draft,
        pin,
        buildingId: undefined,
        floor: undefined,
        locationFromGps: false,
      }),
    })),
  setSafeZone: (safeZoneId) =>
    set((s) => ({
      draft: withSafeZone({ ...s.draft, custody: 'safe_zone', pickedSafeZoneId: safeZoneId }),
    })),
  setCustody: (custody) => set((s) => ({ draft: withSafeZone({ ...s.draft, custody }) })),
}));
