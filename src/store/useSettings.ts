import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import type { ThemeMode } from '@/theme/colors';

const THEME_KEY = 'backtoowner.themeMode';
/** Notification and demo preferences. Separate from the theme, so a demo reset keeps the theme. */
export const PREFS_KEY = 'backtoowner.prefs';

export interface Prefs {
  /** "Alert me for Possible or stronger matches". */
  alertMatches: boolean;
  quietHours: boolean;
  /** Demo tool: hide the deliberately wrong "Soap" AI tag. */
  hideAiMistakes: boolean;
}

export const DEFAULT_PREFS: Prefs = {
  alertMatches: true,
  quietHours: false,
  hideAiMistakes: false,
};

/** Reads saved prefs, ignoring anything that is not a boolean. */
export function parsePrefs(raw: string | null): Prefs {
  try {
    const v: unknown = raw ? JSON.parse(raw) : null;
    if (typeof v !== 'object' || v === null) return { ...DEFAULT_PREFS };
    const o = v as Record<string, unknown>;
    const pick = (k: keyof Prefs) =>
      typeof o[k] === 'boolean' ? (o[k] as boolean) : DEFAULT_PREFS[k];
    return {
      alertMatches: pick('alertMatches'),
      quietHours: pick('quietHours'),
      hideAiMistakes: pick('hideAiMistakes'),
    };
  } catch {
    return { ...DEFAULT_PREFS };
  }
}

export function clearPrefsStorage(): Promise<void> {
  return AsyncStorage.removeItem(PREFS_KEY).catch(() => undefined);
}

interface SettingsState extends Prefs {
  themeMode: ThemeMode;
  hydrated: boolean;
  setThemeMode: (mode: ThemeMode) => void;
  setAlertMatches: (on: boolean) => void;
  setQuietHours: (on: boolean) => void;
  setHideAiMistakes: (hide: boolean) => void;
  /** Back to defaults in memory. Storage is cleared by `clearPrefsStorage`. */
  resetPrefs: () => void;
  hydrate: () => Promise<void>;
}

export const useSettings = create<SettingsState>((set, get) => {
  const savePrefs = () => {
    const { alertMatches, quietHours, hideAiMistakes } = get();
    AsyncStorage.setItem(
      PREFS_KEY,
      JSON.stringify({ alertMatches, quietHours, hideAiMistakes }),
    ).catch(() => undefined);
  };
  const setPref = (patch: Partial<Prefs>) => {
    set(patch);
    savePrefs();
  };
  return {
    themeMode: 'system',
    ...DEFAULT_PREFS,
    hydrated: false,
    setThemeMode: (themeMode) => {
      set({ themeMode });
      AsyncStorage.setItem(THEME_KEY, themeMode).catch(() => undefined);
    },
    setAlertMatches: (alertMatches) => setPref({ alertMatches }),
    setQuietHours: (quietHours) => setPref({ quietHours }),
    setHideAiMistakes: (hideAiMistakes) => setPref({ hideAiMistakes }),
    resetPrefs: () => set({ ...DEFAULT_PREFS }),
    hydrate: async () => {
      try {
        const [saved, prefs] = await Promise.all([
          AsyncStorage.getItem(THEME_KEY),
          AsyncStorage.getItem(PREFS_KEY),
        ]);
        if (saved === 'light' || saved === 'dark' || saved === 'system') {
          set({ themeMode: saved });
        }
        set(parsePrefs(prefs));
      } catch {
        // Storage unavailable: keep defaults.
      } finally {
        set({ hydrated: true });
      }
    },
  };
});
