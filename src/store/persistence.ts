import AsyncStorage from '@react-native-async-storage/async-storage';
import { createJSONStorage, type StateStorage } from 'zustand/middleware';

/**
 * Bump when the persisted overlay changes shape. A different stored version is dropped and
 * the app starts from seed data. Theme has its own key and is not affected.
 */
export const DEMO_STORAGE_VERSION = 1;

export const DEMO_KEYS = {
  items: 'backtoowner.demo.items',
  matches: 'backtoowner.demo.matches',
  chat: 'backtoowner.demo.chat',
} as const;

/** AsyncStorage that never throws and never hands back unparseable JSON. */
const safeStorage: StateStorage = {
  getItem: async (name) => {
    try {
      const raw = await AsyncStorage.getItem(name);
      if (raw === null) return null;
      JSON.parse(raw);
      return raw;
    } catch {
      return null;
    }
  },
  setItem: async (name, value) => {
    try {
      await AsyncStorage.setItem(name, value);
    } catch {
      // Storage unavailable: the app keeps working from memory.
    }
  },
  removeItem: async (name) => {
    try {
      await AsyncStorage.removeItem(name);
    } catch {
      // Nothing to clear.
    }
  },
};

export const demoStorage = createJSONStorage(() => safeStorage);

/** Any other stored version is discarded: an empty overlay applies as plain seed data. */
export const discardOldVersion = (): unknown => ({});
