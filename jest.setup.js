/* global jest */
// In-memory AsyncStorage shared across module resets, so tests can simulate an app restart.
jest.mock('@react-native-async-storage/async-storage', () => {
  const store = (globalThis.__demoAsyncStore ??= new Map());
  const api = {
    getItem: async (k) => (store.has(k) ? store.get(k) : null),
    setItem: async (k, v) => {
      store.set(k, v);
    },
    removeItem: async (k) => {
      store.delete(k);
    },
    clear: async () => {
      store.clear();
    },
    getAllKeys: async () => [...store.keys()],
  };
  return { __esModule: true, default: api, ...api };
});
