import { useCallback, useEffect, useState } from 'react';

const READY_TIMEOUT_MS = 10000;

/**
 * Tracks `onMapReady`. If the map never becomes ready (bad key, no Play services)
 * `failed` flips so the screen can show the fallback instead of a grey box.
 */
export function useMapReady(enabled: boolean) {
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!enabled || ready) return;
    const t = setTimeout(() => setFailed(true), READY_TIMEOUT_MS);
    return () => clearTimeout(t);
  }, [enabled, ready]);

  const onMapReady = useCallback(() => {
    setReady(true);
    setFailed(false);
  }, []);

  return { ready, failed, onMapReady };
}
