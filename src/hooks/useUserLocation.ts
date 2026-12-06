import * as Location from 'expo-location';
import { useCallback, useEffect, useState } from 'react';
import type { Coords } from '@/utils/geo';

export type LocationPermission = 'unknown' | 'granted' | 'denied';

/**
 * Foreground location permission for the Map tab. It never prompts by itself:
 * call `request` after showing the rationale. Nothing here throws.
 */
export function useUserLocation() {
  const [status, setStatus] = useState<LocationPermission>('unknown');

  useEffect(() => {
    let alive = true;
    Location.getForegroundPermissionsAsync()
      .then((p) => {
        if (!alive) return;
        if (p.granted) setStatus('granted');
        else if (!p.canAskAgain) setStatus('denied');
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, []);

  const request = useCallback(async (): Promise<boolean> => {
    try {
      const p = await Location.requestForegroundPermissionsAsync();
      setStatus(p.granted ? 'granted' : 'denied');
      return p.granted;
    } catch {
      setStatus('denied');
      return false;
    }
  }, []);

  const getPosition = useCallback(async (): Promise<Coords | null> => {
    try {
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      return pos.coords;
    } catch {
      return null;
    }
  }, []);

  return { status, request, getPosition };
}
