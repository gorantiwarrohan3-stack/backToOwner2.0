import { create } from 'zustand';

/**
 * What the owner has prepared before the chat opens: questions for the finder (T2-4b) and the
 * owner-check answer plus optional proof photo (T2-3). Part B turns the questions into the
 * first chat message.
 */
interface ClaimDraftState {
  matchId?: string;
  quickQuestions: string[];
  customQuestion: string;
  answer: string;
  extraPhotoUri?: string;
  /** Switches to a different match and clears everything from the previous one. */
  open: (matchId: string) => void;
  toggleQuickQuestion: (question: string) => void;
  setCustomQuestion: (text: string) => void;
  setAnswer: (text: string) => void;
  setExtraPhoto: (uri: string | undefined) => void;
  reset: () => void;
}

const EMPTY = {
  matchId: undefined,
  quickQuestions: [] as string[],
  customQuestion: '',
  answer: '',
  extraPhotoUri: undefined,
};

export const useClaimDraft = create<ClaimDraftState>((set, get) => ({
  ...EMPTY,
  open: (matchId) => {
    if (get().matchId !== matchId) set({ ...EMPTY, matchId });
  },
  toggleQuickQuestion: (question) =>
    set((s) => ({
      quickQuestions: s.quickQuestions.includes(question)
        ? s.quickQuestions.filter((q) => q !== question)
        : [...s.quickQuestions, question],
    })),
  setCustomQuestion: (customQuestion) => set({ customQuestion }),
  setAnswer: (answer) => set({ answer }),
  setExtraPhoto: (extraPhotoUri) => set({ extraPhotoUri }),
  reset: () => set({ ...EMPTY }),
}));

/** Selected quick questions plus the typed one, in order. */
export function claimQuestions(
  s: Pick<ClaimDraftState, 'quickQuestions' | 'customQuestion'>,
): string[] {
  const typed = s.customQuestion.trim();
  return typed ? [...s.quickQuestions, typed] : [...s.quickQuestions];
}
