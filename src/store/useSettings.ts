import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import type { ThemeMode } from '@/theme/colors';

const THEME_KEY = 'backtoowner.themeMode';

interface SettingsState {
  themeMode: ThemeMode;
  /** Demo tool (Phase 5): hide the deliberately wrong "Soap" AI tag. */
  hideAiMistakes: boolean;
  hydrated: boolean;
  setThemeMode: (mode: ThemeMode) => void;
  setHideAiMistakes: (hide: boolean) => void;
  hydrate: () => Promise<void>;
}

export const useSettings = create<SettingsState>((set) => ({
  themeMode: 'system',
  hideAiMistakes: false,
  hydrated: false,
  setThemeMode: (themeMode) => {
    set({ themeMode });
    AsyncStorage.setItem(THEME_KEY, themeMode).catch(() => undefined);
  },
  setHideAiMistakes: (hideAiMistakes) => set({ hideAiMistakes }),
  hydrate: async () => {
    try {
      const saved = await AsyncStorage.getItem(THEME_KEY);
      if (saved === 'light' || saved === 'dark' || saved === 'system') {
        set({ themeMode: saved });
      }
    } catch {
      // Storage unavailable: keep default.
    } finally {
      set({ hydrated: true });
    }
  },
}));
