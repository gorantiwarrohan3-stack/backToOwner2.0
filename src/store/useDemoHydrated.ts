import { useEffect, useState } from 'react';
import { useChat } from './useChat';
import { useItems } from './useItems';
import { useMatches } from './useMatches';

const HYDRATE_TIMEOUT_MS = 1500;
const stores = [useItems, useMatches, useChat];
const allHydrated = () => stores.every((s) => s.persist.hasHydrated());

/**
 * True once the persisted demo state has been read, so no screen paints seed data and then
 * jumps to saved data. A timeout keeps a stuck storage from holding the splash screen.
 */
export function useDemoHydrated(): boolean {
  const [ready, setReady] = useState(allHydrated);

  useEffect(() => {
    if (ready) return;
    const check = () => {
      if (allHydrated()) setReady(true);
    };
    const unsubs = stores.map((s) => s.persist.onFinishHydration(check));
    const timer = setTimeout(() => setReady(true), HYDRATE_TIMEOUT_MS);
    check();
    return () => {
      unsubs.forEach((u) => u());
      clearTimeout(timer);
    };
  }, [ready]);

  return ready;
}
