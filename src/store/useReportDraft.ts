import { create } from 'zustand';
import { BUILDINGS, SAFE_ZONES } from '@/data/campus';
import { nearestSafeZone } from '@/utils/geo';
import type { Category, ItemStatus, ReportDraft } from '@/types';

// The store imports campus data directly (not the repository) to avoid an import cycle.
const getBuilding = (id?: string) => BUILDINGS.find((b) => b.id === id);
function safeZoneForBuilding(id?: string) {
  const b = getBuilding(id);
  return b ? nearestSafeZone(b, SAFE_ZONES) : undefined;
}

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
  setCustody: (custody: ReportDraft['custody']) => void;
}

export const useReportDraft = create<ReportDraftState>((set) => ({
  draft: emptyDraft('found'),
  start: (status) => set({ draft: emptyDraft(status) }),
  patch: (patch) => set((s) => ({ draft: { ...s.draft, ...patch } })),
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
    set((s) => {
      const zone = safeZoneForBuilding(buildingId);
      const custodyIsDesk = s.draft.custody === 'safe_zone';
      return {
        draft: {
          ...s.draft,
          buildingId,
          locationFromGps: fromGps,
          floor: getBuilding(buildingId)?.floors[0],
          safeZoneId: custodyIsDesk ? zone?.id : s.draft.safeZoneId,
        },
      };
    }),
  setCustody: (custody) =>
    set((s) => ({
      draft: {
        ...s.draft,
        custody,
        safeZoneId:
          custody === 'safe_zone' ? safeZoneForBuilding(s.draft.buildingId)?.id : undefined,
      },
    })),
}));
