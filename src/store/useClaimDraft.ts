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
  /** "I don't remember": a flag instead of text. */
  dontRemember: boolean;
  extraPhotoUri?: string;
  /** Switches to a different match and clears everything from the previous one. */
  open: (matchId: string) => void;
  toggleQuickQuestion: (question: string) => void;
  setCustomQuestion: (text: string) => void;
  setAnswer: (text: string) => void;
  toggleDontRemember: () => void;
  setExtraPhoto: (uri: string | undefined) => void;
  reset: () => void;
}

const EMPTY = {
  matchId: undefined,
  quickQuestions: [] as string[],
  customQuestion: '',
  answer: '',
  dontRemember: false,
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
  // Typing replaces the flag; choosing the flag clears the text.
  setAnswer: (answer) => set(answer ? { answer, dontRemember: false } : { answer }),
  toggleDontRemember: () =>
    set((s) => (s.dontRemember ? { dontRemember: false } : { dontRemember: true, answer: '' })),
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
